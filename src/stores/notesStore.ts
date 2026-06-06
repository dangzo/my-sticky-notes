import { create } from 'zustand'
import type { NotesState } from './notesStore.types'
import type { Note } from '@/types/note'

export const useNotesStore = create<NotesState>((set) => ({
  // data
  notes: [],

  // actions
  addNote: (note: Omit<Note, 'id'>) =>
    set((state) => ({
      notes: [...state.notes, { ...note, id: crypto.randomUUID() }],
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
}))
