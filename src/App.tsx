import styles from './App.module.css'
import { Board } from '@/components/Board/Board'
import { useNotes } from '@/hooks/useNotes'

function App() {
  const { notes, addNote, updateNote } = useNotes()

  return (
    <div className={styles.app}>
      <Board
        notes={notes}
        onCreateNote={addNote}
        onMoveNote={(id, position) => updateNote(id, position)}
        onResizeNote={(id, size) => updateNote(id, size)}
      />
    </div>
  )
}

export default App
