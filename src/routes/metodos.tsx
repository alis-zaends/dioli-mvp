import { createFileRoute, Link } from '@tanstack/react-router';
import { Timer, Lightbulb, Network, ArrowRight } from 'lucide-react';
import { dioliHead } from '@/lib/dioli-head';
import { methods } from '@/lib/dioli';
import { PageHeading } from '@/components/dioli-shell';
import { Button } from '@/components/ui/button';
export const Route = createFileRoute('/metodos')({ head: () => dioliHead('Métodos de estudio', 'Descubre Pomodoro, Feynman y mapas mentales. Encuentra tu manera de aprender con Dioli.'), component: Methods });
const icons=[Timer,Lightbulb,Network];
function Methods() { return <><PageHeading title="Encuentra tu forma de aprender" description="No todos estudiamos igual. Elige el método que va contigo." /><div className="library-grid">{methods.map((method,i)=>{const Icon=icons[i]??Timer; return <article className="panel library-card" key={method.name}><div className={`stat-icon ${method.tone}`}><Icon /></div><h2>{method.name}</h2><p>{method.description}</p><ol>{method.steps.map(step=><li key={step}>{step}</li>)}</ol><Button asChild><Link to="/temporizador" search={{metodo:method.name}}><ArrowRight />Iniciar sesión</Link></Button></article>})}</div></>; }
