import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { NotesState } from './notesStore.types'
import { DEFAULT_NOTE_COLOR, MIN_NOTE_Z_INDEX } from '@/data/note'
import type { Note } from '@/types/note'

function getNextZIndex(notes: Note[]): number {
  const maxZIndex = notes.reduce((max, note) => {
    const currentZIndex = note.zIndex ?? MIN_NOTE_Z_INDEX
    return Math.max(max, currentZIndex)
  }, MIN_NOTE_Z_INDEX - 1)

  return maxZIndex + 1
}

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
              zIndex: getNextZIndex(state.notes),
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

      bringNoteToFront: (id: string) =>
        set((state) => {
          const nextZIndex = getNextZIndex(state.notes)

          return {
            notes: state.notes.map((note) =>
              note.id === id ? { ...note, zIndex: nextZIndex } : note,
            ),
          }
        }),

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
