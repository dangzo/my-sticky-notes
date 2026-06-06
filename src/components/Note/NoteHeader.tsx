import styles from './Note.module.css'
import type { NoteHeaderProps } from './Note.types'

const NOTE_COLORS = [
  '#dac848',
  '#fecaca',
  '#bfdbfe',
  '#bbf7d0',
  '#fbcfe8',
  '#ddd6fe',
]

export function NoteHeader({
  noteColor,
  onInteract,
  onColorChange,
  onPointerDown,
  pointerHandlers,
}: NoteHeaderProps) {
  return (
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
  )
}
