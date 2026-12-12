import { z } from 'zod';
import { sessionSchema } from './dioli';

export const beginStudySchema = sessionSchema.extend({ requestId: z.string().uuid(), subject: z.string().trim().min(1).max(80), material: z.string().max(255) });
export const sessionIdSchema = z.object({ sessionId: z.string().uuid() });
export const timerActionSchema = sessionIdSchema.extend({ action: z.enum(['pause', 'resume', 'reset']) });
export const finishStudySchema = sessionIdSchema.extend({ answers: z.string().trim().max(4000), evidence: z.string().max(255) }).refine(data => data.answers.length >= 20 || !!data.evidence, 'Explica lo que aprendiste o selecciona evidencia.');
export const verificationSchema = z.object({ sessionId: z.string().uuid(), cumplimiento: z.boolean(), recomendacion: z.string().trim().min(1).max(10000), modoRescate: z.boolean() });
export const DEMO_REWARD_POINTS = 10;
export const DEMO_REWARD_EXPERIENCE = 10;

export function validateVerification(input: unknown, sessionId: string) {
  const result = verificationSchema.parse(input);
  if (result.sessionId !== sessionId) throw new Error('n8n devolvió un resultado para otra sesión.');
  return result;
}
export type PersistedSession = {
  id: string; method: 'Pomodoro' | 'Feynman' | 'Mapas mentales'; topic: string; subject: string; objective: string;
  duration: number; material: string; evidence: string; answers: string;
  status: 'active' | 'pending_verification' | 'verifying' | 'fulfilled' | 'unfulfilled';
  startedAt: string; finishedAt: string | null; elapsedSeconds: number; runningSince: string | null;
  actualMinutes: number | null; fulfillment: boolean | null; recommendation: string | null; rescueMode: boolean | null; verificationError: string | null;
  /** Puntos registrados en session_rewards para esta sesión (0 si no hay recompensa). */
  points: number;
};
export type StudyProgress = { completed: number; points: number; experience: number; streak: number };
export type StudySnapshot = { sessions: PersistedSession[]; session: PersistedSession | null; progress: StudyProgress; serverNow: number };
export function elapsedSeconds(session: Pick<PersistedSession, 'elapsedSeconds' | 'runningSince' | 'duration'>, now: number) {
  return session.elapsedSeconds + (session.runningSince ? Math.max(0, Math.min(session.duration * 60 - session.elapsedSeconds, Math.floor((now - Date.parse(session.runningSince)) / 1000))) : 0);
}
export function remainingSeconds(session: Pick<PersistedSession, 'elapsedSeconds' | 'runningSince' | 'duration'>, now: number) {
  return Math.max(0, session.duration * 60 - elapsedSeconds(session, now));
}
export function computeStreak(days: string[], today: string) {
  const completed = new Set(days);
  let date = new Date(`${today}T12:00:00Z`);
  if (!completed.has(today)) date.setUTCDate(date.getUTCDate() - 1);
  let streak = 0;
  while (completed.has(date.toISOString().slice(0, 10))) { streak++; date.setUTCDate(date.getUTCDate() - 1); }
  return streak;
}