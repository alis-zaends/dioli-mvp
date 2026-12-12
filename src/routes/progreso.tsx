import { createFileRoute } from '@tanstack/react-router';
import { Flame, CheckCircle2, Clock, Star, ChartNoAxesCombined, Trophy } from 'lucide-react';
import { dioliHead } from '@/lib/dioli-head';
import { useDioli } from '@/components/dioli-provider';
import { PageHeading, PreviewNotice } from '@/components/dioli-shell';

export const Route = createFileRoute('/progreso')({
  head: () => dioliHead('Mi progreso', 'Consulta tus hábitos, sesiones, puntos y logros de estudio en Dioli.'),
  component: Progress,
});

const statusLabel: Record<string, string> = {
  active: 'En curso',
  pending_verification: 'Pendiente',
  verifying: 'Verificando',
  fulfilled: 'Cumplida',
  unfulfilled: 'Revisada',
};

function Progress(){
  const { tasks, sessions, progress } = useDioli();
  const complete = tasks.filter(task => task.completed).length;
  return <>
    <PageHeading title="Cada pequeño paso cuenta" description="Tu esfuerzo merece verse. Este es el camino que estás construyendo." />
    <div className="stats-grid">{[
      {icon:CheckCircle2,value:complete,label:'Tareas completadas',tone:'tone-mint'},
      {icon:Clock,value:progress.completed,label:'Sesiones completadas',tone:'tone-lilac'},
      {icon:Star,value:progress.points,label:'Puntos verificados',tone:'tone-peach'},
      {icon:Flame,value:progress.streak,label:'Días de constancia',tone:'tone-rose'},
    ].map(item=><div className="stat-card" key={item.label}><span className={`stat-icon ${item.tone}`}><item.icon /></span><div><div className="stat-value">{item.value}</div><div className="stat-label">{item.label}</div></div></div>)}</div>

    <div className="session-layout">
      <section className="panel"><div className="panel-heading"><h2><ChartNoAxesCombined />Tu semana de estudio</h2></div><div className="chart-empty">{['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(day=><div className="chart-column" key={day}><div className="chart-bar" />{day}</div>)}</div><p className="text-xs text-muted-foreground mt-5 text-center">Tu racha se calcula con las sesiones verificadas como cumplidas.</p></section>
      <section className="panel"><div className="panel-heading"><h2><Trophy />El comienzo de algo grande</h2></div><div className="empty-tasks"><Star /><h3>Nivel 1 · Primeros pasos</h3><p>{progress.experience} XP · Cada sesión cumplida suma experiencia.</p></div><div className="notice">Los puntos y la experiencia se asignan una sola vez y únicamente cuando n8n confirma el cumplimiento.</div></section>
    </div>

    <section className="panel session-history">
      <div className="panel-heading"><h2><Clock />Historial de sesiones</h2></div>
      {sessions.length ? sessions.map(s => <div className="history-row" key={s.id}><div><strong>{s.topic}</strong><p className="text-muted-foreground text-[10px] mt-1">{s.subject} · {s.method} · {s.actualMinutes ?? s.duration} min · {s.points} pts</p>{s.recommendation && <p className="text-muted-foreground text-[10px] mt-1">{s.recommendation}</p>}</div><span className="priority tone-lilac">{statusLabel[s.status] ?? s.status}</span></div>) : <div className="empty-tasks"><Clock /><h3>Tu historia de estudio está por comenzar</h3><p>Inicia tu primera sesión cuando estés listo.</p></div>}
    </section>
    <PreviewNotice />
  </>;
}
