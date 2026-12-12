import { createFileRoute } from '@tanstack/react-router';
import { ListTodo } from 'lucide-react';
import { dioliHead } from '@/lib/dioli-head';
import { PageHeading, PreviewNotice } from '@/components/dioli-shell';
import { TaskCreator, TaskList } from '@/components/dioli-tools';
export const Route = createFileRoute('/tareas')({ head: () => dioliHead('Mis tareas', 'Organiza tus pendientes, establece prioridades y celebra cada tarea completada con Dioli.'), component: Tasks });
function Tasks() { return <><PageHeading title="Mis tareas" description="Haz espacio para lo importante, un pendiente a la vez." action={<TaskCreator />} /><section className="panel"><div className="panel-heading"><h2><ListTodo />Tu lista de pendientes</h2></div><TaskList canDelete /></section><PreviewNotice /></>; }
