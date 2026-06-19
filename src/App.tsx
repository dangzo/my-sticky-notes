import { useCallback } from 'react'
import styles from './App.module.css'
import { Board } from '@/components/Board/Board'
import { useNotes } from '@/hooks/useNotes'
import type { Note as NoteModel } from '@/types/note'

function App() {
  const { notes, addNote, updateNote, bringNoteToFront, removeNote } = useNotes()
  const handleMoveNote = useCallback(
    (id: string, position: Pick<NoteModel, 'x' | 'y'>) => {
      updateNote(id, position)
    },
    [updateNote],
  )
  const handleResizeNote = useCallback(
    (id: string, size: Pick<NoteModel, 'width' | 'height'>) => {
      updateNote(id, size)
    },
    [updateNote],
  )
  const handleUpdateNoteText = useCallback(
    (id: string, text: string) => {
      updateNote(id, { text })
    },
    [updateNote],
  )
  const handleUpdateNoteColor = useCallback(
    (id: string, color: string) => {
      updateNote(id, { color })
    },
    [updateNote],
  )

  return (
    <div className={styles.app}>
      <Board
        notes={notes}
        onCreateNote={addNote}
        onMoveNote={handleMoveNote}
        onResizeNote={handleResizeNote}
        onUpdateNoteText={handleUpdateNoteText}
        onUpdateNoteColor={handleUpdateNoteColor}
        onBringNoteToFront={bringNoteToFront}
        onDeleteNote={removeNote}
      />
    </div>
  )
}

export default App
