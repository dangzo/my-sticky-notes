import { useRef } from 'react'
import type { Note as NoteModel } from '@/types/note'
import { Note } from '@/components/Note/Note'
import { useNoteCreation } from '@/hooks/useNoteCreation'
import styles from './Board.module.css'

type BoardProps = {
  notes: NoteModel[]
  onCreateNote: (rect: Omit<NoteModel, 'id'>) => void
}

export function Board({ notes, onCreateNote }: BoardProps) {
  const boardRef = useRef<HTMLDivElement>(null)
  
  const { preview, boardHandlers } = useNoteCreation({
    boardRef,
    onCreate: onCreateNote,
  })

  return (
    <div ref={boardRef} className={styles.board} {...boardHandlers}>
      {notes.map((note) => (
        <Note key={note.id} note={note} />
      ))}
      {preview && (
        <div
          className={styles.preview}
          style={{
            left: preview.x,
            top: preview.y,
            width: preview.width,
            height: preview.height,
          }}
        />
      )}
    </div>
  )
}
