import type { Note, Rect } from '@/types/note'

export type NotesState = {
  // data
  notes: Note[]

  // actions
  addNote: (note: Omit<Note, 'id'>) => void

  updateNote: (
    id: string,
    patch: Partial<Rect>,
  ) => void
  
  removeNote: (id: string) => void
}