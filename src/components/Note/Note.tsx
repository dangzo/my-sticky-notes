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
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  pointerHandlers?: NotePointerHandlers
}

export function Note({
  note,
  isDragging = false,
  onPointerDown,
  pointerHandlers,
}: NoteProps) {
  return (
    <div
      className={`${styles.note}${isDragging ? ` ${styles.dragging}` : ''}`}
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
    </div>
  )
}
