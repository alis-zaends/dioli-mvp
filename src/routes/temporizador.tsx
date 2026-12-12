import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Play, CheckCircle2, FileText, Send, ShieldCheck, CircleHelp, RefreshCw, Sparkles, TriangleAlert } from 'lucide-react';
import { dioliHead } from '@/lib/dioli-head';
import { sessionSchema } from '@/lib/dioli';
import { useDioli } from '@/components/dioli-provider';
import { TimerWidget } from '@/components/dioli-tools';
import { PageHeading, PreviewNotice } from '@/components/dioli-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import mascot from '@/assets/dioli.asset.json';

export const Route = createFileRoute('/temporizador')({
  validateSearch: z.object({ metodo: z.enum(['Pomodoro','Feynman','Mapas mentales']).optional() }),
  head: () => dioliHead('Temporizador', 'Establece tu objetivo, inicia una sesión de concentración y comparte lo que aprendiste con Dioli.'),
  component: StudyTimer,
});

function StudyTimer(){
  const { metodo } = Route.useSearch();
  const {
    session,
    beginSession,
    finishSession,
    retryVerification,
    prepareNewSession,
    remaining,
    studyLoading,
    studyBusy,
    studyError,
    clearStudyError,
  } = useDioli();
  const [method,setMethod] = useState(metodo ?? 'Pomodoro');
  const [duration,setDuration] = useState(25);
  const [error,setError] = useState('');
  const [material,setMaterial] = useState('');
  const [verify,setVerify] = useState(false);
  const [evidence,setEvidence] = useState('');
  const [verifyError,setVerifyError] = useState('');

  useEffect(() => {
    if (metodo) {
      setMethod(metodo);
      setDuration(metodo === 'Pomodoro' ? 25 : 30);
    }
  }, [metodo]);

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearStudyError();
    const data = new FormData(event.currentTarget);
    const result = sessionSchema.safeParse({ ...Object.fromEntries(data), method, duration });
    const subject = String(data.get('subject') ?? '').trim();
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Revisa tu objetivo.');
      return;
    }
    if (!subject) {
      setError('Escribe la materia de esta sesión.');
      return;
    }
    if (session?.status === 'active') {
      setError('Finaliza tu sesión actual antes de iniciar otra.');
      return;
    }
    setError('');
    try {
      await beginSession({ ...result.data, subject, material });
    } catch {
      // El proveedor muestra el mensaje recuperable en studyError.
    }
  }

  async function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearStudyError();
    const data = new FormData(event.currentTarget);
    const answers = String(data.get('answers') ?? '').trim();
    if (answers.length < 20 && !evidence) {
      setVerifyError('Cuéntanos lo que aprendiste en al menos 20 caracteres o añade una evidencia.');
      return;
    }
    setVerifyError('');
    try {
      await finishSession(answers, evidence);
      setVerify(false);
    } catch {
      setVerifyError('No se pudo finalizar la sesión. Revisa el mensaje e inténtalo de nuevo.');
    }
  }

  const verified = session?.status === 'fulfilled' || session?.status === 'unfulfilled';
  const pending = session?.status === 'pending_verification' || session?.status === 'verifying';

  return <>
    <PageHeading title="Este momento es para ti" description="Una tarea, un objetivo y un poquito de concentración." />
    {studyError && <div className="notice mb-5 flex items-start gap-2" role="alert"><TriangleAlert className="size-4 shrink-0 mt-0.5" /><span>{studyError}</span></div>}
    <div className="session-layout">
      <div>
        <TimerWidget large />
        <div className="flex items-center gap-4 mt-5 px-4">
          <img src={mascot.url} alt="Dioli" className="w-16 h-16 object-contain" />
          <p className="text-xs text-muted-foreground leading-relaxed">{session?.status === 'active' ? 'Ya diste el paso más importante: empezar. Estoy contigo.' : 'Tú pones el objetivo. Yo te acompaño en el camino.'}</p>
        </div>
      </div>
      <section className="panel">
        <div className="panel-heading"><h2><FileText />{session?.status === 'active' ? 'Tu compromiso de estudio' : pending ? 'Verificando tu sesión' : verified ? 'Resultado de tu sesión' : 'Prepara tu sesión'}</h2></div>

        {studyLoading ? <div className="empty-tasks"><RefreshCw className="animate-spin" /><h3>Recuperando tu sesión</h3><p>Dioli está cargando tu avance guardado.</p></div>
        : session?.status === 'active' ? <>
          <span className="eyebrow">{session.method} · {session.duration} MINUTOS</span>
          <h2 className="text-xl font-bold mb-1">{session.topic}</h2>
          <p className="text-xs text-primary mb-4">{session.subject}</p>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">{session.objective}</p>
          {session.material && <p className="flex gap-2 items-center text-xs text-primary mb-5"><FileText className="size-4" />{session.material} · material seleccionado</p>}
          <div className="notice mb-6">{remaining === 0 ? 'Tu bloque ha terminado. Comparte lo que aprendiste.' : 'La sesión queda guardada. Si recargas, Dioli recuperará el temporizador.'}</div>
          <Button onClick={() => setVerify(true)} disabled={studyBusy}><CheckCircle2 />Finalizar y compartir evidencia</Button>
        </>
        : pending ? <>
          <div className="empty-tasks"><ShieldCheck /><h3>{session?.status === 'verifying' ? 'Analizando con Dioli' : 'Pendiente de verificación'}</h3><p>Tu sesión de «{session?.topic}» está guardada.</p></div>
          <div className="notice">n8n debe devolver el cumplimiento, la recomendación y el Modo Rescate. Dioli no inventará ese resultado.</div>
          {session?.verificationError && <div className="notice mt-4"><strong>No se pudo verificar todavía:</strong><br />{session.verificationError}</div>}
          <p className="text-xs text-muted-foreground my-4"><strong>Lo que aprendiste:</strong><br />{session?.answers || 'Evidencia seleccionada.'}</p>
          {session?.evidence && <p className="text-xs text-primary mb-4">Evidencia registrada: {session.evidence}</p>}
          {session?.status === 'pending_verification' && <Button onClick={() => void retryVerification()} disabled={studyBusy}><RefreshCw className={studyBusy ? 'animate-spin' : ''} />{studyBusy ? 'Verificando...' : 'Reintentar verificación'}</Button>}
        </>
        : verified ? <>
          <span className="eyebrow">{session?.method} · {session?.subject}</span>
          <div className="empty-tasks"><Sparkles /><h3>{session?.fulfillment ? '¡Sesión cumplida!' : 'Sesión revisada'}</h3><p>{session?.topic}</p></div>
          <div className="notice mb-4"><strong>Recomendación de Dioli:</strong><br />{session?.recommendation}</div>
          {session?.rescueMode && <div className="notice mb-4"><strong>Modo Rescate activado.</strong><br />Dioli detectó que necesitas un paso más pequeño para retomar el objetivo.</div>}
          <p className="text-sm font-semibold text-primary mb-2">Puntos obtenidos: {session?.points ?? 0} pts</p>
          <p className="text-xs text-muted-foreground mb-5">Duración real: {session?.actualMinutes ?? 0} min · Objetivo: {session?.objective}</p>
          <Button onClick={() => { setMaterial(''); setEvidence(''); prepareNewSession(); }}><Play />Preparar otra sesión</Button>
        </>
        : <form className="form-grid" onSubmit={start}>
          <label>Método de estudio<select value={method} onChange={event => { const next = sessionSchema.shape.method.parse(event.target.value); setMethod(next); setDuration(next === 'Pomodoro' ? 25 : 30); }}><option>Pomodoro</option><option>Feynman</option><option>Mapas mentales</option></select></label>
          <label>Materia<input name="subject" placeholder="Por ejemplo, Física" maxLength={80} required /></label>
          <label>¿Qué vas a estudiar?<input name="topic" placeholder="Por ejemplo, las leyes de Newton" maxLength={150} required /></label>
          <label>Tu objetivo para esta sesión<textarea name="objective" placeholder="Al terminar, quiero poder explicar..." maxLength={500} required /></label>
          <label>Duración (minutos)<input type="number" min={1} max={180} value={duration} onChange={event => setDuration(Number(event.target.value))} required /></label>
          <label>Material de estudio (opcional)<input type="file" accept="application/pdf" onChange={event => { const file = event.target.files?.[0]; if (file && (file.type !== 'application/pdf' || file.size > 20 * 1024 * 1024)) { setError('Selecciona un PDF de hasta 20 MB.'); event.target.value = ''; setMaterial(''); return; } setMaterial(file?.name ?? ''); setError(''); }} /><span className="font-normal text-[10px] text-muted-foreground">PDF de hasta 20 MB · En este MVP se conserva el nombre del material.</span></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <Button type="submit" disabled={studyBusy}>{studyBusy ? <RefreshCw className="animate-spin" /> : <Play />}{studyBusy ? 'Guardando...' : 'Comenzar mi sesión'}</Button>
        </form>}
      </section>
    </div>
    <PreviewNotice />
    <Dialog open={verify} onOpenChange={setVerify}>
      <DialogContent>
        <DialogTitle>¿Qué aprendiste hoy?</DialogTitle>
        <DialogDescription>Un momento para reconocer tu esfuerzo y compartir tu avance.</DialogDescription>
        <form className="form-grid" onSubmit={finish}>
          <div className="notice">Objetivo: {session?.objective}</div>
          <label>Explícalo con tus palabras<textarea name="answers" placeholder="Hoy aprendí que..." maxLength={4000} /></label>
          <label>Evidencia de tu actividad (opcional)<input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={event => { const file = event.target.files?.[0]; if (file && (!['image/png','image/jpeg','image/webp','application/pdf'].includes(file.type) || file.size > 20 * 1024 * 1024)) { setVerifyError('Añade una imagen o PDF de hasta 20 MB.'); event.target.value = ''; setEvidence(''); return; } setEvidence(file?.name ?? ''); setVerifyError(''); }} /><span className="font-normal text-[10px] text-muted-foreground">En este MVP se conserva el nombre del archivo; la verificación real la decide n8n.</span></label>
          {verifyError && <p className="form-error" role="alert">{verifyError}</p>}
          <div className="notice flex gap-2"><CircleHelp className="size-4 shrink-0" />Al finalizar, Dioli guardará la sesión y consultará el webhook de n8n para obtener el resultado real.</div>
          <Button type="submit" disabled={studyBusy}>{studyBusy ? <RefreshCw className="animate-spin" /> : <Send />}{studyBusy ? 'Verificando...' : 'Finalizar y verificar'}</Button>
        </form>
      </DialogContent>
    </Dialog>
  </>;
}
