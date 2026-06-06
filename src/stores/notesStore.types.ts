import type { Note } from '@/types/note'

export type NotesState = {
  // data
  notes: Note[]

  // actions
  addNote: (note: Omit<Note, 'id'>) => void

  updateNote: (
    id: string,
    patch: Partial<Omit<Note, 'id'>>,
  ) => void

  bringNoteToFront: (id: string) => void
  
  removeNote: (id: string) => void
}