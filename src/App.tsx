import styles from './App.module.css'
import { Board } from '@/components/Board/Board'
import { useNotes } from '@/hooks/useNotes'

function App() {
  const { notes } = useNotes()

  return (
    <div className={styles.app}>
      <Board notes={notes} />
    </div>
  )
}

export default App
