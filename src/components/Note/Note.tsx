import { memo } from 'react'
import { DEFAULT_NOTE_COLOR, MIN_NOTE_Z_INDEX } from '../../data/note'
import { NoteBody } from './NoteBody'
import { NoteHeader } from './NoteHeader'
import { NoteResizeHandler } from './NoteResizeHandler'
import type { NoteProps } from './Note.types'
import styles from './Note.module.css'

export const Note = memo(function Note({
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
  const noteZIndex = isDragging || isResizing ? 100 : (note.zIndex ?? MIN_NOTE_Z_INDEX)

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
      <NoteHeader
        noteColor={noteColor}
        onInteract={onInteract}
        onColorChange={onColorChange}
        onPointerDown={onPointerDown}
        pointerHandlers={pointerHandlers}
      />
      <NoteBody text={note.text} onInteract={onInteract} onTextChange={onTextChange} />
      <NoteResizeHandler
        onResizePointerDown={onResizePointerDown}
        resizePointerHandlers={resizePointerHandlers}
      />
    </div>
  )
})
