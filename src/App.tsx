import styles from './App.module.css'
import { Board } from '@/components/Board/Board'
import { useNotes } from '@/hooks/useNotes'

function App() {
  const { notes, addNote } = useNotes()

  return (
    <div className={styles.app}>
      <Board notes={notes} onCreateNote={addNote} />
    </div>
  )
}

export default App
