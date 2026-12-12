import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Task } from '@/lib/dioli';
import {
  beginStudy,
  changeStudyTimer,
  finishStudy,
  loadStudy,
  retryStudy,
} from '@/lib/study.functions';
import {
  remainingSeconds,
  type PersistedSession,
  type StudyProgress,
  type StudySnapshot,
} from '@/lib/study-contract';

type StartSessionInput = {
  method: 'Pomodoro' | 'Feynman' | 'Mapas mentales';
  topic: string;
  subject: string;
  objective: string;
  duration: number;
  material: string;
};

type DioliState = {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  sessions: PersistedSession[];
  session: PersistedSession | null;
  progress: StudyProgress;
  beginSession: (session: StartSessionInput) => Promise<void>;
  remaining: number;
  running: boolean;
  setRunning: (value: boolean) => void;
  resetTimer: () => void;
  finishSession: (answers: string, evidence: string) => Promise<void>;
  retryVerification: () => Promise<void>;
  prepareNewSession: () => void;
  studyLoading: boolean;
  studyBusy: boolean;
  studyError: string;
  clearStudyError: () => void;
  name: string;
  setName: (value: string) => void;
  goal: string;
  setGoal: (value: string) => void;
};

const DioliContext = createContext<DioliState | null>(null);
const EMPTY_PROGRESS: StudyProgress = { completed: 0, points: 0, experience: 0, streak: 0 };

function messageOf(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function DioliProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<PersistedSession[]>([]);
  const [session, setSession] = useState<PersistedSession | null>(null);
  const [progress, setProgress] = useState<StudyProgress>(EMPTY_PROGRESS);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunningState] = useState(false);
  const [studyLoading, setStudyLoading] = useState(true);
  const [studyBusy, setStudyBusy] = useState(false);
  const [studyError, setStudyError] = useState('');
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');

  const applySnapshot = useCallback((snapshot: StudySnapshot) => {
    setSessions(snapshot.sessions);
    setSession(snapshot.session);
    setProgress(snapshot.progress);
    if (snapshot.session?.status === 'active') {
      const seconds = remainingSeconds(snapshot.session, snapshot.serverNow);
      setRemaining(seconds);
      setRunningState(Boolean(snapshot.session.runningSince) && seconds > 0);
    } else {
      setRemaining((snapshot.session?.duration ?? 25) * 60);
      setRunningState(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStudyLoading(true);
    loadStudy()
      .then(snapshot => {
        if (!cancelled) {
          applySnapshot(snapshot);
          setStudyError('');
        }
      })
      .catch(error => {
        if (!cancelled) setStudyError(messageOf(error, 'No se pudo recuperar tu sesión de estudio.'));
      })
      .finally(() => {
        if (!cancelled) setStudyLoading(false);
      });
    return () => { cancelled = true; };
  }, [applySnapshot]);

  useEffect(() => {
    if (!session || session.status !== 'active' || !running) return;
    const tick = () => {
      const seconds = remainingSeconds(session, Date.now());
      setRemaining(seconds);
      if (seconds <= 0) setRunningState(false);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [session, running]);

  async function beginSession(input: StartSessionInput) {
    setStudyBusy(true);
    setStudyError('');
    try {
      const snapshot = await beginStudy({
        data: { ...input, requestId: crypto.randomUUID() },
      });
      applySnapshot(snapshot);
    } catch (error) {
      setStudyError(messageOf(error, 'No se pudo iniciar la sesión.'));
      throw error;
    } finally {
      setStudyBusy(false);
    }
  }

  function setRunning(value: boolean) {
    if (!session || session.status !== 'active' || remaining <= 0 || studyBusy) return;
    const previous = running;
    setRunningState(value);
    setStudyError('');
    void (async () => {
      setStudyBusy(true);
      try {
        const snapshot = await changeStudyTimer({
          data: { sessionId: session.id, action: value ? 'resume' : 'pause' },
        });
        applySnapshot(snapshot);
      } catch (error) {
        setRunningState(previous);
        setStudyError(messageOf(error, 'No se pudo guardar el cambio del temporizador.'));
      } finally {
        setStudyBusy(false);
      }
    })();
  }

  function resetTimer() {
    if (!session || session.status !== 'active' || studyBusy) return;
    setRunningState(false);
    setRemaining(session.duration * 60);
    setStudyError('');
    void (async () => {
      setStudyBusy(true);
      try {
        const snapshot = await changeStudyTimer({
          data: { sessionId: session.id, action: 'reset' },
        });
        applySnapshot(snapshot);
      } catch (error) {
        setStudyError(messageOf(error, 'No se pudo reiniciar el temporizador.'));
      } finally {
        setStudyBusy(false);
      }
    })();
  }

  async function finishSession(answers: string, evidence: string) {
    if (!session || session.status !== 'active') return;
    setStudyBusy(true);
    setStudyError('');
    try {
      const snapshot = await finishStudy({ data: { sessionId: session.id, answers, evidence } });
      applySnapshot(snapshot);
    } catch (error) {
      setStudyError(messageOf(error, 'No se pudo finalizar la sesión.'));
      throw error;
    } finally {
      setStudyBusy(false);
    }
  }

  async function retryVerification() {
    if (!session || !['pending_verification', 'verifying'].includes(session.status)) return;
    setStudyBusy(true);
    setStudyError('');
    try {
      const snapshot = await retryStudy({ data: { sessionId: session.id } });
      applySnapshot(snapshot);
    } catch (error) {
      setStudyError(messageOf(error, 'No se pudo reintentar la verificación.'));
      throw error;
    } finally {
      setStudyBusy(false);
    }
  }

  return <DioliContext.Provider value={{
    tasks,
    addTask: input => setTasks(previous => [...previous, { ...input, id: crypto.randomUUID(), completed: false }]),
    toggleTask: id => setTasks(previous => previous.map(task => task.id === id ? { ...task, completed: !task.completed } : task)),
    removeTask: id => setTasks(previous => previous.filter(task => task.id !== id)),
    sessions,
    session,
    progress,
    beginSession,
    remaining,
    running,
    setRunning,
    resetTimer,
    finishSession,
    retryVerification,
    prepareNewSession: () => { setSession(null); setRemaining(25 * 60); setRunningState(false); setStudyError(''); },
    studyLoading,
    studyBusy,
    studyError,
    clearStudyError: () => setStudyError(''),
    name,
    setName,
    goal,
    setGoal,
  }}>{children}</DioliContext.Provider>;
}

export function useDioli() {
  const value = useContext(DioliContext);
  if (!value) throw new Error('Dioli provider is missing');
  return value;
}
