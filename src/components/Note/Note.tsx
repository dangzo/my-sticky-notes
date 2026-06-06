import type { Note as NoteModel } from '@/types/note'
import styles from './Note.module.css'

type NotePointerHandlers = {
  onPointerMove?: (event: React.PointerEvent<HTMLDivElement>) => void
  onPointerUp?: (event: React.PointerEvent<HTMLDivElement>) => void
  onLostPointerCapture?: (event: React.PointerEvent<HTMLDivElement>) => void
}

type NoteProps = {
  note: NoteModel
  isDragging?: boolean
  isResizing?: boolean
  onTextChange: (value: string) => void
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  pointerHandlers?: NotePointerHandlers
  onResizePointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  resizePointerHandlers?: NotePointerHandlers
}

export function Note({
  note,
  isDragging = false,
  isResizing = false,
  onTextChange,
  onPointerDown,
  pointerHandlers,
  onResizePointerDown,
  resizePointerHandlers,
}: NoteProps) {
  const noteClassName = [
    styles.note,
    isDragging ? styles.dragging : '',
    isResizing ? styles.resizing : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={noteClassName}
      style={{
        left: note.x,
        top: note.y,
        width: note.width,
        height: note.height,
      }}
    >
      <div
        className={styles.moveHandle}
        onPointerDown={onPointerDown}
        {...pointerHandlers}
        aria-label="Move note"
      >
        <span className={styles.moveGrip} aria-hidden="true">
          ::::::
        </span>
      </div>
      <textarea
        className={styles.textarea}
        value={note.text}
        placeholder="Write your note..."
        onPointerDown={(event) => event.stopPropagation()}
        onChange={(event) => onTextChange(event.target.value)}
      />
      <div
        className={styles.resizeHandle}
        onPointerDown={onResizePointerDown}
        {...resizePointerHandlers}
      />
    </div>
  )
}
