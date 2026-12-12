import { createFileRoute, Link } from '@tanstack/react-router';
import { Star, Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { dioliHead } from '@/lib/dioli-head';
import mascot from '@/assets/dioli.asset.json';
import { PageHeading } from '@/components/dioli-shell';
import { useDioli } from '@/components/dioli-provider';
import { Button } from '@/components/ui/button';
export const Route = createFileRoute('/mascota')({ head: () => dioliHead('Mi mascota', 'Conoce a Dioli, tu compañero de estudio, constancia y pequeños grandes logros.'), component: Pet });
function Pet(){const { tasks, running }=useDioli(); const completed=tasks.filter(t=>t.completed).length; return <><PageHeading title="Tu compañero de aventuras" description="Dioli está aquí para celebrar contigo y animarte a seguir." /><section className="pet-page"><span className="eyebrow"><Heart className="size-3" />SIEMPRE EN TU EQUIPO</span><img className="pet-large" src={mascot.url} alt="Dioli, mascota naranja con antena y lápiz lila" /><h2>Hola, soy Dioli.</h2><p className="pet-message">{running?'Estoy contigo. Una idea a la vez, ¡vamos!':completed?'¡Mira todo lo que has avanzado! Estoy orgulloso de ti.':'No necesitas tener todo resuelto. Empecemos juntos.'}</p><div className="flex justify-center gap-4 text-xs text-muted-foreground mb-6"><span className="flex gap-2 items-center"><Star className="size-4 text-amber" />Nivel 1</span><span className="flex gap-2 items-center"><Sparkles className="size-4 text-primary" />Skin original</span></div><Button asChild variant="outline"><Link to="/tienda"><ShoppingBag />Explorar mis skins</Link></Button></section></>;}
