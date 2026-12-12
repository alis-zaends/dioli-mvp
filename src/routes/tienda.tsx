import { createFileRoute } from '@tanstack/react-router';
import { LockKeyhole, Check, Star, Coins } from 'lucide-react';
import { dioliHead } from '@/lib/dioli-head';
import { PageHeading } from '@/components/dioli-shell';
import { Button } from '@/components/ui/button';
import mascot from '@/assets/dioli.asset.json';
import graduate from '@/assets/graduate.asset.json';
import gamer from '@/assets/gamer.asset.json';
import wizard from '@/assets/wizard.asset.json';
import astronaut from '@/assets/astronaut.asset.json';
import kitty from '@/assets/kitty.asset.json';
export const Route = createFileRoute('/tienda')({ head: () => dioliHead('Tienda de skins', 'Descubre los looks de Dioli y desbloquea nuevas skins con tu progreso de estudio.'), component: Shop });
const skins=[{name:'Dioli original',asset:mascot,points:0},{name:'Dioli estudiante',asset:graduate,points:150},{name:'Dioli gamer',asset:gamer,points:200},{name:'Dioli astronauta',asset:astronaut,points:300},{name:'Dioli gatito',asset:kitty,points:250},{name:'Dioli mágico',asset:wizard,points:350}];
function Shop(){return <><PageHeading title="Un nuevo look, un nuevo logro" description="Tu esfuerzo se convierte en nuevas aventuras para Dioli." action={<span className="flex gap-2 items-center text-sm font-bold text-primary bg-secondary px-4 py-2 rounded-lg"><Coins className="size-4" />0 puntos</span>} /><div className="notice mb-6">Los costos mostrados son una propuesta inicial. Gana puntos con sesiones verificadas para desbloquear tus favoritos.</div><div className="skins-grid">{skins.map(skin=><article className={`panel skin-card ${skin.points?'skin-locked':''}`} key={skin.name}><img src={skin.asset.url} alt={skin.name} /><h3>{skin.name}</h3><p className="flex justify-center gap-1 items-center"><Star className="size-3 text-amber" />{skin.points?`${skin.points} puntos`:'Tu primer compañero'}</p><Button variant={skin.points?'outline':'secondary'} disabled={Boolean(skin.points)}>{skin.points?<LockKeyhole />:<Check />}{skin.points?'Bloqueada':'Seleccionada'}</Button></article>)}</div></>;}
