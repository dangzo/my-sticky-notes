import { useRef } from 'react'
import type { Note as NoteModel } from '@/types/note'
import { Note } from '@/components/Note/Note'
import { useNoteCreate } from '@/hooks/useNoteCreate'
import { useNoteMove } from '@/hooks/useNoteMove'
import { useNoteResize } from '@/hooks/useNoteResize'
import styles from './Board.module.css'

type BoardProps = {
  notes: NoteModel[]
  onCreateNote: (rect: Omit<NoteModel, 'id'>) => void
  onMoveNote: (id: string, position: Pick<NoteModel, 'x' | 'y'>) => void
  onResizeNote: (id: string, size: Pick<NoteModel, 'width' | 'height'>) => void
}

export function Board({
  notes,
  onCreateNote,
  onMoveNote,
  onResizeNote,
}: BoardProps) {
  const boardRef = useRef<HTMLDivElement>(null)

  const { preview, boardHandlers } = useNoteCreate({
    boardRef,
    onCreate: onCreateNote,
  })

  const { draggingId, getNoteRect: getMovedNoteRect, handleNotePointerDown, moveHandlers } =
    useNoteMove({
      boardRef,
      onMove: onMoveNote,
    })

  const {
    resizingId,
    getNoteRect: getResizedNoteRect,
    handleResizePointerDown,
    resizeHandlers,
  } = useNoteResize({
    boardRef,
    onResize: onResizeNote,
  })

  return (
    <div ref={boardRef} className={styles.board} {...boardHandlers}>
      {notes.map((note) => {
        const displayNote = getResizedNoteRect(getMovedNoteRect(note))
        const isDragging = draggingId === note.id
        const isResizing = resizingId === note.id

        return (
          <Note
            key={note.id}
            note={displayNote}
            isDragging={isDragging}
            isResizing={isResizing}
            onPointerDown={(event) => handleNotePointerDown(note, event)}
            pointerHandlers={moveHandlers}
            onResizePointerDown={(event) =>
              handleResizePointerDown(note, event)
            }
            resizePointerHandlers={resizeHandlers}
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
