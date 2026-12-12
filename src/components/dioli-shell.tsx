import { Link, useRouterState } from '@tanstack/react-router';
import { Home, ListTodo, CalendarDays, BookOpen, Timer, ChartNoAxesCombined, ShoppingBag, PawPrint, Settings, Bell, ChevronRight, Menu, Heart, Sparkles, X, CircleHelp } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import mascot from '@/assets/dioli.asset.json';
import { useDioli } from './dioli-provider';
const navigation = [
  { to: '/' as const, label: 'Inicio', icon: Home },
  { to: '/tareas' as const, label: 'Mis tareas', icon: ListTodo },
  { to: '/calendario' as const, label: 'Calendario', icon: CalendarDays },
  { to: '/metodos' as const, label: 'Métodos de estudio', icon: BookOpen },
  { to: '/temporizador' as const, label: 'Temporizador', icon: Timer },
  { to: '/progreso' as const, label: 'Mi progreso', icon: ChartNoAxesCombined },
  { to: '/tienda' as const, label: 'Tienda de skins', icon: ShoppingBag },
  { to: '/mascota' as const, label: 'Mi mascota', icon: PawPrint },
];
export function DioliShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const pathname = useRouterState({ select: state => state.location.pathname });
  const title = navigation.find(item => item.to === pathname)?.label ?? 'Configuración';
  const { name } = useDioli();
  return <div className="app-shell">
    <aside className={`sidebar ${menu ? 'mobile-open' : ''}`}>
      <Link to="/" className="brand" onClick={() => setMenu(false)}><img src={mascot.url} alt="" />dioli<span className="brand-dot">.</span></Link>
      <p className="sidebar-caption">Pequeños pasos, grandes logros.</p>
      <div className="nav-label">MI ESPACIO</div>
      <nav aria-label="Navegación principal">{navigation.map(item => <Link key={item.to} to={item.to} className="nav-link" activeOptions={{ exact: true }} onClick={() => setMenu(false)}><item.icon />{item.label}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-coach"><img src={mascot.url} alt="Dioli" /><p>¡No tienes que hacerlo perfecto,<br />solo tienes que empezar!</p><Sparkles className="size-3 mx-auto text-primary mt-2" /></div><Link to="/configuracion" className="nav-link" onClick={() => setMenu(false)}><Settings />Configuración</Link><div className="text-[9px] text-muted-foreground text-center mt-4">Hecho con cariño para tu futuro</div></div>
      {menu && <Button className="absolute right-2 top-3 mobile-menu" variant="ghost" size="icon" aria-label="Cerrar menú" onClick={() => setMenu(false)}><X /></Button>}
    </aside>
    <div className="workspace"><header className="topbar"><div className="flex items-center gap-3"><Button className="mobile-menu" variant="ghost" size="icon" aria-label="Abrir menú" onClick={() => setMenu(true)}><Menu /></Button><div className="breadcrumb">Mi espacio <ChevronRight className="size-3" /><span className="text-foreground font-semibold">{title}</span></div></div><div className="topbar-actions"><span className="preview-badge">Vista previa</span><Button variant="ghost" size="icon" aria-label="Notificaciones" onClick={() => setNotifications(true)}><Bell className="text-muted-foreground" /></Button><div className="h-6 border-l border-border" /><Link to="/configuracion" className="flex items-center gap-2" aria-label="Mi perfil"><span className="avatar">{name ? name.slice(0, 2).toUpperCase() : 'TÚ'}</span><ChevronRight className="size-3 text-muted-foreground" /></Link></div></header><main className="main-content">{children}<footer className="app-footer">Un poquito de esfuerzo hoy, un gran logro mañana.<Heart /></footer></main></div>
    <Dialog open={notifications} onOpenChange={setNotifications}><DialogContent><DialogTitle>Tus notificaciones</DialogTitle><DialogDescription>Tu espacio para recordatorios y mensajes de Dioli.</DialogDescription><div className="empty-tasks"><Bell /><h3>Todo tranquilo por aquí</h3><p>No tienes notificaciones nuevas.</p></div><div className="notice">Los recordatorios personalizados estarán disponibles cuando conectes n8n.</div></DialogContent></Dialog>
  </div>;
}
export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) { return <div className="page-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>; }
export function PreviewNotice() { return <div className="notice mt-4 flex items-start gap-2"><CircleHelp className="size-4 shrink-0 mt-0.5" /><span>MVP demo: las sesiones de estudio y su progreso se guardan en la base de datos. Las tareas y preferencias generales todavía permanecen solo en esta vista previa.</span></div>; }
