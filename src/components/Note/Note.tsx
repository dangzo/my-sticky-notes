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
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  pointerHandlers?: NotePointerHandlers
  onResizePointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  resizePointerHandlers?: NotePointerHandlers
}

export function Note({
  note,
  isDragging = false,
  isResizing = false,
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
      onPointerDown={onPointerDown}
      {...pointerHandlers}
    >
      Note
      <div
        className={styles.resizeHandle}
        onPointerDown={onResizePointerDown}
        {...resizePointerHandlers}
      />
    </div>
  )
}
