import { getCookie, setCookie, getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { computeStreak, validateVerification, DEMO_REWARD_POINTS, DEMO_REWARD_EXPERIENCE, type PersistedSession, type StudySnapshot } from './study-contract';

const COOKIE = 'dioli_demo_access';
type SessionRow = Database['public']['Tables']['study_sessions']['Row'];
async function hashToken(token: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}
export async function demoStudent(create = false) {
  setResponseHeader('Cache-Control', 'no-store');
  const token = getCookie(COOKIE);
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const { data, error } = await supabaseAdmin.from('demo_study_access').select('student_id').eq('token_hash', await hashToken(token)).gt('expires_at', new Date().toISOString()).maybeSingle();
    if (error) throw new Error('No se pudo recuperar el perfil demo.');
    if (data) return data.student_id;
  }
  if (!create) throw new Error('Recarga la página para recuperar tu perfil demo.');
  const newToken = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
  const studentId = crypto.randomUUID();
  const { error: profileError } = await supabaseAdmin.from('student_profiles').insert({ id: studentId, clerk_user_id: `demo:${studentId}`, display_name: 'Demo' });
  if (profileError) throw new Error('No se pudo preparar el perfil demo.');
  const { error } = await supabaseAdmin.from('demo_study_access').insert({ token_hash: await hashToken(newToken), student_id: studentId });
  if (error) throw new Error('No se pudo preparar el acceso demo.');
  const secure = new URL(getRequest().url).protocol === 'https:';
  setCookie(COOKIE, newToken, { httpOnly: true, secure, sameSite: secure ? 'none' : 'lax', path: '/', maxAge: 30 * 24 * 60 * 60 });
  return studentId;
}
function dto(s: SessionRow, points = 0): PersistedSession {
  return { id: s.id, method: z.enum(['Pomodoro','Feynman','Mapas mentales']).parse(s.method), topic: s.topic, subject: s.subject, objective: s.objective, duration: s.duration_minutes,
    material: s.material_path ?? '', evidence: s.evidence_path ?? '', answers: s.answers ?? '', status: z.enum(['active','pending_verification','verifying','fulfilled','unfulfilled']).parse(s.status),
    startedAt: s.started_at, finishedAt: s.finished_at, elapsedSeconds: s.elapsed_seconds, runningSince: s.running_since, actualMinutes: s.actual_minutes, fulfillment: s.fulfillment,
    recommendation: s.recommendation, rescueMode: s.rescue_mode, verificationError: s.verification_error, points };
}
export async function studySnapshot(studentId: string): Promise<StudySnapshot> {
  const [rows, active, progress, fulfilled] = await Promise.all([
    supabaseAdmin.from('study_sessions').select('*').eq('student_id', studentId).order('created_at', { ascending: false }).limit(100),
    supabaseAdmin.from('study_sessions').select('*').eq('student_id', studentId).eq('status', 'active').maybeSingle(),
    supabaseAdmin.rpc('dioli_study_progress', { p_student: studentId }),
    // Solo cuentan como completadas las sesiones con cumplimiento confirmado por n8n.
    supabaseAdmin.from('study_sessions').select('id', { count: 'exact', head: true }).eq('student_id', studentId).eq('status', 'fulfilled').eq('fulfillment', true),
  ]);
  if (rows.error || active.error || progress.error || fulfilled.error) throw new Error('No se pudieron recuperar las sesiones. Intenta de nuevo.');
  const stats = z.object({ completed: z.number(), points: z.number(), experience: z.number(), days: z.array(z.string()) }).parse(progress.data);
  const sessionIds = [...new Set([...(rows.data ?? []).map(s => s.id), ...(active.data ? [active.data.id] : [])])];
  const rewards = sessionIds.length ? await supabaseAdmin.from('session_rewards').select('session_id, points').in('session_id', sessionIds) : { data: [], error: null };
  if (rewards.error) throw new Error('No se pudieron recuperar los puntos de tus sesiones. Intenta de nuevo.');
  const pointsBySession = new Map((rewards.data ?? []).map(r => [r.session_id, r.points]));
  const toDto = (s: SessionRow) => dto(s, pointsBySession.get(s.id) ?? 0);
  const sessions = (rows.data ?? []).map(toDto);
  return { sessions, session: active.data ? toDto(active.data) : sessions[0] ?? null,
    progress: { completed: fulfilled.count ?? 0, points: stats.points, experience: stats.experience, streak: computeStreak(stats.days, new Date().toISOString().slice(0, 10)) }, serverNow: Date.now() };
}
export async function verifyStudy(studentId: string, sessionId: string) {
  const attempt = crypto.randomUUID();
  const { data: claimed, error: claimError } = await supabaseAdmin.rpc('dioli_claim_verification', { p_student: studentId, p_session: sessionId, p_attempt: attempt });
  if (claimError) throw new Error('La sesión está guardada, pero no se pudo iniciar la verificación.');
  if (!claimed) return;
  try {
    const { data: s, error } = await supabaseAdmin.from('study_sessions').select('*').eq('id', sessionId).eq('student_id', studentId).single();
    if (error || !s?.finished_at) throw new Error('La sesión aún no está finalizada.');
    // The user supplied a production webhook, not API credentials for an n8n instance.
    const response = await fetch('https://estudiante11.vps1.webservihosting.com/webhook/dioli-sesion', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': s.id }, redirect: 'manual', signal: AbortSignal.timeout(25000),
      body: JSON.stringify({ sessionId: s.id, materia: s.subject, objetivo: s.objective, inicio: s.started_at, fin: s.finished_at,
        duracionPlanificadaMinutos: s.duration_minutes, duracionRealMinutos: s.actual_minutes,
        respuestas: { explicacion: s.answers ?? '' }, evidencia: [], tema: s.topic, metodo: s.method }),
    });
    if (!response.ok) {
      const body = (await response.text()).slice(0, 500);
      console.error(`Dioli n8n HTTP ${response.status}: ${body}`);
      throw new Error(`n8n no pudo verificar la sesión (HTTP ${response.status}). Puedes reintentar.`);
    }
    const raw: unknown = await response.json();
    const result = validateVerification(raw, sessionId);
    const saved = await supabaseAdmin.rpc('dioli_complete_verification', { p_student: studentId, p_session: sessionId, p_attempt: attempt,
      p_fulfillment: result.cumplimiento, p_recommendation: result.recomendacion, p_rescue: result.modoRescate, p_points: DEMO_REWARD_POINTS, p_experience: DEMO_REWARD_EXPERIENCE });
    if (saved.error) throw new Error('n8n respondió, pero no se pudo guardar la verificación. Puedes reintentar.');
  } catch (error) {
    const message = error instanceof Error && error.message.startsWith('n8n') ? error.message : 'n8n no devolvió un resultado válido a tiempo. Tu sesión está guardada; puedes reintentar.';
    console.error('Dioli verification failed:', error instanceof Error ? error.message : 'Unknown error');
    const failed = await supabaseAdmin.from('study_sessions').update({ status: 'pending_verification', verification_error: message })
      .eq('id', sessionId).eq('student_id', studentId).eq('status', 'verifying').eq('verification_attempt', attempt);
    if (failed.error) throw new Error('La sesión está guardada. Recarga y reintenta la verificación después de un minuto.');
  }
}