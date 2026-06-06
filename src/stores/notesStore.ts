import { create } from 'zustand'
import type { Note } from '@/types/note'

type NotesState = {
  notes: Note[]
  addNote: (note: Omit<Note, 'id'>) => void
  updateNote: (
    id: string,
    patch: Partial<Pick<Note, 'x' | 'y' | 'width' | 'height'>>,
  ) => void
  removeNote: (id: string) => void
}

const seedNotes: Note[] = [
  {
    id: 'seed-1',
    x: 120,
    y: 80,
    width: 160,
    height: 160,
  },
]

export const useNotesStore = create<NotesState>((set) => ({
  notes: seedNotes,
  addNote: (note) =>
    set((state) => ({
      notes: [...state.notes, { ...note, id: crypto.randomUUID() }],
    })),
  updateNote: (id, patch) =>
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id ? { ...note, ...patch } : note,
      ),
    })),
  removeNote: (id) =>
    set((state) => ({
      notes: state.notes.filter((note) => note.id !== id),
    })),
}))
