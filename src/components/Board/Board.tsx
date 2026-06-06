import type { Note as NoteModel } from '@/types/note'
import { Note } from '@/components/Note/Note'
import styles from './Board.module.css'

type BoardProps = {
  notes: NoteModel[]
}

export function Board({ notes }: BoardProps) {
  return (
    <div className={styles.board}>
      {notes.map((note) => (
        <Note key={note.id} note={note} />
      ))}
    </div>
  )
}
