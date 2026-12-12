import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { Plus, ListTodo, Trash2, Play, Pause, RotateCcw, Check, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useDioli } from './dioli-provider';
import { taskSchema } from '@/lib/dioli';
export function TaskCreator({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false); const [error, setError] = useState(''); const { addTask } = useDioli();
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); const result = taskSchema.safeParse(Object.fromEntries(form)); if (!result.success) { setError(result.error.issues[0]?.message ?? 'Revisa los datos.'); return; } addTask(result.data); setError(''); setOpen(false); }
  return <><Button size={compact ? 'sm' : 'default'} onClick={() => setOpen(true)}><Plus />{compact ? 'Añadir tarea' : 'Nueva tarea'}</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>Un pequeño paso para hoy</DialogTitle><DialogDescription>¿Qué quieres sacar de tu lista?</DialogDescription><form className="form-grid" onSubmit={submit}><label>Tarea<input name="title" maxLength={150} placeholder="Por ejemplo, repasar el capítulo 2" autoFocus required /></label><label>Asignatura<input name="subject" maxLength={80} placeholder="¿A qué materia pertenece?" /></label><div className="form-columns"><label>Fecha límite<input name="dueDate" type="date" required /></label><label>Prioridad<select name="priority" defaultValue="media"><option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja</option></select></label></div>{error && <p className="form-error" role="alert">{error}</p>}<Button type="submit"><Plus />Añadir tarea</Button><p className="text-[10px] text-muted-foreground">Esta tarea se guardará solo en la vista previa actual.</p></form></DialogContent></Dialog></>;
}
export function TaskList({ limit, canDelete = false }: { limit?: number; canDelete?: boolean }) {
  const { tasks, toggleTask, removeTask } = useDioli(); const [filter, setFilter] = useState('Todas');
  const selected = tasks.filter(task => filter === 'Todas' || (filter === 'Pendientes' ? !task.completed : task.completed));
  return <><div className="filter-row">{['Todas', 'Pendientes', 'Completadas'].map(item => <Button key={item} size="sm" variant="ghost" className={`text-[10px] h-7 px-3 ${filter === item ? 'selected' : 'text-muted-foreground'}`} onClick={() => setFilter(item)}>{item}{item === 'Todas' && <span className="ml-1">{tasks.length}</span>}</Button>)}</div>{!selected.length ? <div className="empty-tasks"><ListTodo /><h3>{tasks.length ? 'Nada pendiente por aquí' : 'Tu próximo logro empieza aquí'}</h3><p>{tasks.length ? 'Prueba otra vista para ver tus tareas.' : 'Añade tu primera tarea y da ese pequeño paso.'}</p>{!tasks.length && <TaskCreator compact />}</div> : selected.slice(0, limit).map(task => <div key={task.id} className={`task-row ${task.completed ? 'task-done' : ''}`}><input className="task-check" type="checkbox" checked={task.completed} aria-label={`Completar ${task.title}`} onChange={() => toggleTask(task.id)} /><div className="task-text"><h3>{task.title}</h3><p>{task.subject || 'Personal'} · {task.dueDate.split('-').reverse().join('/')}</p></div><span className={`priority ${task.priority === 'baja' ? 'tone-mint' : task.priority === 'media' ? 'tone-lilac' : ''}`}>{task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>{canDelete && <Button variant="ghost" size="icon" aria-label={`Eliminar ${task.title}`} onClick={() => removeTask(task.id)}><Trash2 className="size-3 text-muted-foreground" /></Button>}</div>)}</>;
}
export function TimerWidget({ large = false }: { large?: boolean }) {
  const { remaining, running, setRunning, resetTimer, session, studyBusy } = useDioli();
  const digits = `${Math.floor(remaining / 60).toString().padStart(2, '0')}:${(remaining % 60).toString().padStart(2, '0')}`;
  const caption = session?.status === 'active'
    ? (running ? '¡Tú puedes!' : remaining === 0 ? 'Bloque completado' : 'Sesión pausada')
    : session?.status === 'verifying'
      ? 'Verificando sesión'
      : session?.status === 'pending_verification'
        ? 'Pendiente de verificación'
        : session?.status === 'fulfilled'
          ? 'Sesión cumplida'
          : session?.status === 'unfulfilled'
            ? 'Modo de recuperación'
            : 'Sin prisa, pero sin pausa';

  return <div className={`panel timer-card ${large ? 'large-timer' : ''}`}>
    <div className="panel-heading">
      <h2><Timer />Tu momento de enfoque</h2>
      <span className="text-[10px] text-primary bg-secondary px-2 py-1 rounded-md">{session?.method ?? 'Pomodoro'}</span>
    </div>
    <div className="timer-ring">
      <span className="timer-digits" role="timer">{digits}</span>
      <span className="timer-caption">{caption}</span>
    </div>
    <div className="timer-controls">
      {session?.status === 'active'
        ? <Button onClick={() => setRunning(!running)} disabled={remaining === 0 || studyBusy}>{running ? <Pause /> : <Play />}{running ? 'Pausar' : 'Continuar'}</Button>
        : <Button asChild><Link to="/temporizador"><Play />{large ? 'Preparar una sesión' : 'Comenzar sesión'}</Link></Button>}
      <Button variant="outline" size="icon" title="Reiniciar temporizador" aria-label="Reiniciar temporizador" onClick={resetTimer} disabled={session?.status !== 'active' || studyBusy}><RotateCcw /></Button>
    </div>
    <p className="timer-note">{session?.topic || 'Un bloque de concentración. Un paso más cerca.'}</p>
    {large && session?.status === 'active' && remaining === 0 && <p className="text-primary text-sm mt-5 flex items-center justify-center gap-2"><Check className="size-4" />¡Es hora de compartir lo que aprendiste!</p>}
  </div>;
}
