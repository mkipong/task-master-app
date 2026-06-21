import { create } from 'zustand';
import { Task } from '@/app/lib/supabase';

interface TaskStore {
  tasks: Task[];
  loading: boolean;
  view: 'dashboard' | 'kanban' | 'calendar' | 'list';
  filter: {
    context?: string;
    priority?: string;
    status?: string;
  };
  setTasks: (tasks: Task[]) => void;
  setLoading: (loading: boolean) => void;
  setView: (view: 'dashboard' | 'kanban' | 'calendar' | 'list') => void;
  setFilter: (filter: TaskStore['filter']) => void;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  removeTask: (taskId: string) => void;
  getOverdueTasks: () => Task[];
  getTasksByContext: (context: string) => Task[];
  getCriticalTasks: () => Task[];
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  loading: false,
  view: 'dashboard',
  filter: {},

  setTasks: (tasks) => set({ tasks }),
  setLoading: (loading) => set({ loading }),
  setView: (view) => set({ view }),
  setFilter: (filter) => set({ filter }),

  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),

  updateTask: (taskId, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
    })),

  removeTask: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== taskId),
    })),

  getOverdueTasks: () => {
    const today = new Date();
    return get().tasks.filter(
      (t) => new Date(t.due_date) < today && t.status !== 'done'
    );
  },

  getTasksByContext: (context) =>
    get().tasks.filter((t) => t.context === context),

  getCriticalTasks: () =>
    get().tasks.filter((t) => t.priority === 'critical' && t.status !== 'done'),
}));
