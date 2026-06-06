import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { NotesState } from './notesStore.types'
import { DEFAULT_NOTE_COLOR, type Note } from '@/types/note'

export const useNotesStore = create<NotesState>()(
  // Using Zustand "persist" to store the notes state in localStorage
  // to maintain data across page reloads
  persist(
    (set) => ({
      notes: [],

      addNote: (note: Omit<Note, 'id'>) =>
        set((state) => ({
          notes: [
            ...state.notes,
            {
              ...note,
              color: note.color || DEFAULT_NOTE_COLOR,
              id: crypto.randomUUID(),
            },
          ],
        })),

      updateNote: (id: string, patch: Partial<Omit<Note, 'id'>>) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, ...patch } : note,
          ),
        })),

      removeNote: (id: string) =>
        set((state) => ({
          notes: state.notes.filter((note) => note.id !== id),
        })),
    }),
    {
      name: 'my-sticky-notes',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ notes: state.notes }),
    },
  ),
)
