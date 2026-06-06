import type { Note as NoteModel } from '@/types/note'
import { DEFAULT_NOTE_COLOR } from '@/types/note'
import styles from './Note.module.css'

const NOTE_COLORS = [
  '#fef08a',
  '#fecaca',
  '#bfdbfe',
  '#bbf7d0',
  '#fbcfe8',
  '#ddd6fe',
]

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
  onColorChange: (value: string) => void
  onInteract: () => void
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
  onColorChange,
  onInteract,
  onPointerDown,
  pointerHandlers,
  onResizePointerDown,
  resizePointerHandlers,
}: NoteProps) {
  const noteColor = note.color || DEFAULT_NOTE_COLOR
  const noteZIndex = note.zIndex ?? 1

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
        zIndex: noteZIndex,
        backgroundColor: noteColor,
        borderColor: noteColor,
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
        <div className={styles.colorPicker}>
          {NOTE_COLORS.map((color) => {
            const isSelected = noteColor === color

            return (
              <button
                key={color}
                type="button"
                className={styles.colorButton}
                aria-label={`Set note color ${color}`}
                aria-pressed={isSelected}
                data-selected={isSelected}
                style={{ backgroundColor: color }}
                onPointerDown={(event) => {
                  event.stopPropagation()
                  onInteract()
                }}
                onClick={() => {
                  onInteract()
                  onColorChange(color)
                }}
              />
            )
          })}
        </div>
      </div>
      <textarea
        className={styles.textarea}
        value={note.text}
        placeholder="Write your note..."
        onPointerDown={(event) => {
          event.stopPropagation()
          onInteract()
        }}
        onFocus={onInteract}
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
