import { useNotesStore } from '@/stores/notesStore'

export function useNotes() {
  const notes = useNotesStore((state) => state.notes)
  const addNote = useNotesStore((state) => state.addNote)
  const updateNote = useNotesStore((state) => state.updateNote)
  const bringNoteToFront = useNotesStore((state) => state.bringNoteToFront)
  const removeNote = useNotesStore((state) => state.removeNote)

  return { notes, addNote, updateNote, bringNoteToFront, removeNote }
}
