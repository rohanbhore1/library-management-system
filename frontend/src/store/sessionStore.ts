import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Guest session — stores the email the user typed when they first tried to
// check out a book. Persisted to localStorage so they don't have to re-enter
// it on every page refresh. Not authentication — just convenience.
interface SessionState {
  email: string | null;
  setEmail: (email: string) => void;
  clearEmail: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      email: null,

      setEmail: (email) => set({ email }),

      clearEmail: () => set({ email: null }),
    }),
    {
      name: 'library-session', // localStorage key
    },
  ),
);
