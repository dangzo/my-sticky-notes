import styles from './Note.module.css'
import type { NoteResizeHandlerProps } from './Note.types'

export function NoteResizeHandler({
  onResizePointerDown,
  resizePointerHandlers,
}: NoteResizeHandlerProps) {
  return (
    <div
      className={styles.resizeHandle}
      onPointerDown={onResizePointerDown}
      {...resizePointerHandlers}
    />
  )
}
