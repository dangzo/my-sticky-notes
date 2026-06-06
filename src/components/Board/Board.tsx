import { useRef } from 'react'
import type { Note as NoteModel } from '@/types/note'
import { Note } from '@/components/Note/Note'
import { useNoteCreation } from '@/hooks/useNoteCreation'
import { useNoteMove } from '@/hooks/useNoteMove'
import styles from './Board.module.css'

type BoardProps = {
  notes: NoteModel[]
  onCreateNote: (rect: Omit<NoteModel, 'id'>) => void
  onMoveNote: (id: string, position: Pick<NoteModel, 'x' | 'y'>) => void
}

export function Board({ notes, onCreateNote, onMoveNote }: BoardProps) {
  const boardRef = useRef<HTMLDivElement>(null)

  const { preview, boardHandlers } = useNoteCreation({
    boardRef,
    onCreate: onCreateNote,
  })

  const { draggingId, getNoteRect, handleNotePointerDown, moveHandlers } =
    useNoteMove({
      boardRef,
      onMove: onMoveNote,
    })

  return (
    <div ref={boardRef} className={styles.board} {...boardHandlers}>
      {notes.map((note) => {
        const rect = getNoteRect(note)
        const isDragging = draggingId === note.id

        return (
          <Note
            key={note.id}
            note={rect}
            isDragging={isDragging}
            onPointerDown={(event) => handleNotePointerDown(note, event)}
            pointerHandlers={isDragging ? moveHandlers : undefined}
          />
        )
      })}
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
