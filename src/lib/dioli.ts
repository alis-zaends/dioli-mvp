import { z } from 'zod';

export const taskSchema = z.object({ title: z.string().trim().min(1, 'Escribe el nombre de la tarea.').max(150), subject: z.string().trim().max(80), priority: z.enum(['alta', 'media', 'baja']), dueDate: z.string().min(1, 'Elige una fecha.') });
export const sessionSchema = z.object({ method: z.enum(['Pomodoro', 'Feynman', 'Mapas mentales']), topic: z.string().trim().min(1, 'Escribe el tema que estudiarás.').max(150), objective: z.string().trim().min(5, 'Escribe un objetivo concreto de al menos 5 caracteres.').max(500), duration: z.coerce.number().int().min(1).max(180) });
export type Task = z.infer<typeof taskSchema> & { id: string; completed: boolean };
export type StudySession = z.infer<typeof sessionSchema> & { id: string; status: 'active' | 'pending_verification'; material: string; answers: string; evidence: string };
export function canAwardPoints(status: string, rewarded: boolean) { return status === 'fulfilled' && !rewarded; }
export function canAccessDuringFocusLock(feature: string) { return ['materials', 'tasks', 'methods', 'timer', 'evidence'].includes(feature); }
export const methods = [
  { name: 'Pomodoro' as const, short: 'Un paso a la vez', description: 'Divide tu estudio en bloques de concentración y descansos cortos. Un pequeño comienzo puede convertirse en un gran avance.', steps: ['Define una sola tarea para este bloque.', 'Concéntrate durante 25 minutos.', 'Descansa 5 minutos y vuelve con energía.'], tone: 'tone-lilac', duration: 25 },
  { name: 'Feynman' as const, short: 'Aprende explicando', description: 'Comprende un tema de verdad al explicarlo con tus propias palabras, como si se lo enseñaras a alguien que lo descubre por primera vez.', steps: ['Elige el concepto que quieres comprender.', 'Explícalo con palabras sencillas.', 'Revisa tus dudas y simplifica la explicación.'], tone: 'tone-rose', duration: 30 },
  { name: 'Mapas mentales' as const, short: 'Conecta tus ideas', description: 'Organiza tus ideas de forma visual. Une conceptos, encuentra relaciones y construye una visión más clara de lo que estás aprendiendo.', steps: ['Escribe el tema en el centro.', 'Crea ramas con las ideas principales.', 'Conecta ejemplos y conceptos relacionados.'], tone: 'tone-mint', duration: 30 },
];
