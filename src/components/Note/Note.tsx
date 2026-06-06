import type { Note as NoteModel } from '@/types/note'
import styles from './Note.module.css'

type NoteProps = {
  note: NoteModel
}

export function Note({ note }: NoteProps) {
  return (
    <div
      className={styles.note}
      style={{
        left: note.x,
        top: note.y,
        width: note.width,
        height: note.height,
      }}
    >
      Note
    </div>
  )
}
