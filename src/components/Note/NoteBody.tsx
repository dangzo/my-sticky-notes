import styles from './Note.module.css'
import type { NoteBodyProps } from './Note.types'

export function NoteBody({ text, onTextChange, onInteract }: NoteBodyProps) {
  return (
    <textarea
      className={styles.textarea}
      value={text}
      placeholder="Write your note..."
      onPointerDown={(event) => {
        event.stopPropagation()
        onInteract()
      }}
      onFocus={onInteract}
      onChange={(event) => onTextChange(event.target.value)}
    />
  )
}
