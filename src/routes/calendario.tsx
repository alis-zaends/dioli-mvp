import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { dioliHead } from '@/lib/dioli-head';
import { PageHeading, PreviewNotice } from '@/components/dioli-shell';
import { TaskCreator } from '@/components/dioli-tools';
import { Button } from '@/components/ui/button';
import { useDioli } from '@/components/dioli-provider';
export const Route = createFileRoute('/calendario')({ head: () => dioliHead('Calendario', 'Planifica tus tareas y fechas de estudio en el calendario personal de Dioli.'), component: Calendar });
function Calendar() {
 const [month, setMonth] = useState(new Date(2026,10,1)); const [today,setToday] = useState(''); const { tasks } = useDioli();
 useEffect(() => { const now=new Date(); setMonth(new Date(now.getFullYear(),now.getMonth(),1)); setToday(`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`); },[]);
 const offset=(month.getDay()+6)%7; const count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(); const cells=Math.ceil((offset+count)/7)*7;
 return <><PageHeading title="Tu calendario" description="Un poco de organización, mucho espacio para avanzar." action={<TaskCreator />} /><section className="panel"><div className="panel-heading"><h2><CalendarDays /><span className="capitalize">{month.toLocaleDateString('es',{month:'long',year:'numeric'})}</span></h2><div className="flex gap-1"><Button variant="ghost" size="icon" aria-label="Mes anterior" onClick={() => setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}><ChevronLeft /></Button><Button variant="ghost" size="icon" aria-label="Mes siguiente" onClick={() => setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}><ChevronRight /></Button></div></div><div className="calendar-grid">{['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(day=><div className="calendar-weekday" key={day}>{day}</div>)}{Array.from({length:cells},(_,i)=>{const date=new Date(month.getFullYear(),month.getMonth(),i-offset+1); const key=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; return <div className={`calendar-cell ${date.getMonth()!==month.getMonth()?'outside':''} ${key===today?'today':''}`} key={key}>{date.getDate()}{tasks.filter(task=>task.dueDate===key).map(task=><span className="calendar-task" key={task.id}>{task.completed?'✓ ':''}{task.title}</span>)}</div>})}</div></section><PreviewNotice /></>;
}
