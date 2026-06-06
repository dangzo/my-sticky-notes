import styles from './App.module.css'
import { Board } from '@/components/Board/Board'
import { useNotes } from '@/hooks/useNotes'

function App() {
  const { notes, addNote, updateNote, bringNoteToFront, removeNote } = useNotes()

  return (
    <div className={styles.app}>
      <Board
        notes={notes}
        onCreateNote={addNote}
        onMoveNote={(id, position) => updateNote(id, position)}
        onResizeNote={(id, size) => updateNote(id, size)}
        onUpdateNoteText={(id, text) => updateNote(id, { text })}
        onUpdateNoteColor={(id, color) => updateNote(id, { color })}
        onBringNoteToFront={bringNoteToFront}
        onDeleteNote={removeNote}
      />
    </div>
  )
}

export default App
