import { createServerFn } from '@tanstack/react-start';
import { beginStudySchema, finishStudySchema, sessionIdSchema, timerActionSchema } from './study-contract';

export const loadStudy = createServerFn({ method: 'POST' }).handler(async () => {
  const { demoStudent, studySnapshot } = await import('./study.server');
  return studySnapshot(await demoStudent(true));
});
export const beginStudy = createServerFn({ method: 'POST' }).inputValidator((input: unknown) => beginStudySchema.parse(input)).handler(async ({ data }) => {
  const { demoStudent, studySnapshot } = await import('./study.server');
  const studentId = await demoStudent();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const existing = await supabaseAdmin.from('study_sessions').select('id').eq('id', data.requestId).eq('student_id', studentId).maybeSingle();
  if (existing.error) throw new Error('No se pudo consultar la sesión.');
  if (!existing.data) {
    const now = new Date().toISOString();
    const { error } = await supabaseAdmin.from('study_sessions').insert({ id: data.requestId, student_id: studentId, method: data.method, topic: data.topic,
      subject: data.subject, objective: data.objective, duration_minutes: data.duration, material_path: data.material || null, status: 'active', started_at: now, running_since: now });
    if (error && error.code !== '23505') throw new Error('No se pudo guardar tu sesión. Intenta de nuevo.');
  }
  return studySnapshot(studentId);
});
export const changeStudyTimer = createServerFn({ method: 'POST' }).inputValidator((input: unknown) => timerActionSchema.parse(input)).handler(async ({ data }) => {
  const { demoStudent, studySnapshot } = await import('./study.server');
  const studentId = await demoStudent();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.rpc('dioli_timer_action', { p_student: studentId, p_session: data.sessionId, p_action: data.action });
  if (error) throw new Error('No se pudo guardar el cambio del temporizador. Recarga e intenta de nuevo.');
  return studySnapshot(studentId);
});
export const finishStudy = createServerFn({ method: 'POST' }).inputValidator((input: unknown) => finishStudySchema.parse(input)).handler(async ({ data }) => {
  const { demoStudent, studySnapshot, verifyStudy } = await import('./study.server');
  const studentId = await demoStudent();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.rpc('dioli_finish_session', { p_student: studentId, p_session: data.sessionId, p_answers: data.answers, p_evidence: data.evidence });
  if (error) throw new Error('No se pudo finalizar la sesión. Intenta de nuevo.');
  await verifyStudy(studentId, data.sessionId);
  return studySnapshot(studentId);
});
export const retryStudy = createServerFn({ method: 'POST' }).inputValidator((input: unknown) => sessionIdSchema.parse(input)).handler(async ({ data }) => {
  const { demoStudent, studySnapshot, verifyStudy } = await import('./study.server');
  const studentId = await demoStudent();
  await verifyStudy(studentId, data.sessionId);
  return studySnapshot(studentId);
});