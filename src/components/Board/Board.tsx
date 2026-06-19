import { memo, useCallback, useMemo, useRef, useState } from 'react'
import type { Note as NoteModel } from '@/types/note'
import { Note } from '@/components/Note/Note'
import type { NotePointerHandlers } from '@/components/Note/Note.types'
import { TrashZone } from '@/components/TrashZone/TrashZone'
import { Guidelines } from '@/components/Guidelines/Guidelines'
import { useNoteCreate } from '@/hooks/useNoteCreate'
import { useNoteMove } from '@/hooks/useNoteMove'
import { useNoteResize } from '@/hooks/useNoteResize'
import { DEFAULT_NOTE_COLOR, MIN_NOTE_Z_INDEX } from '@/data/note'
import styles from './Board.module.css'

type BoardProps = {
  notes: NoteModel[]
  onCreateNote: (rect: Omit<NoteModel, 'id'>) => void
  onMoveNote: (id: string, position: Pick<NoteModel, 'x' | 'y'>) => void
  onResizeNote: (id: string, size: Pick<NoteModel, 'width' | 'height'>) => void
  onUpdateNoteText: (id: string, text: string) => void
  onUpdateNoteColor: (id: string, color: string) => void
  onBringNoteToFront: (id: string) => void
  onDeleteNote: (id: string) => void
}

type BoardNoteProps = {
  note: NoteModel
  displayNote: NoteModel
  isDragging: boolean
  isResizing: boolean
  movePointerHandlers: NotePointerHandlers
  resizeHandlers: NotePointerHandlers
  onUpdateNoteText: (id: string, text: string) => void
  onUpdateNoteColor: (id: string, color: string) => void
  onBringNoteToFront: (id: string) => void
  handleNotePointerDown: (
    note: NoteModel,
    event: React.PointerEvent<HTMLDivElement>,
  ) => void
  handleResizePointerDown: (
    note: NoteModel,
    event: React.PointerEvent<HTMLDivElement>,
  ) => void
}

const BoardNote = memo(function BoardNote({
  note,
  displayNote,
  isDragging,
  isResizing,
  movePointerHandlers,
  resizeHandlers,
  onUpdateNoteText,
  onUpdateNoteColor,
  onBringNoteToFront,
  handleNotePointerDown,
  handleResizePointerDown,
}: BoardNoteProps) {
  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      onBringNoteToFront(note.id)
      handleNotePointerDown(note, event)
    },
    [handleNotePointerDown, note, onBringNoteToFront],
  )

  const handleResizePointerDownCallback = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      onBringNoteToFront(note.id)
      handleResizePointerDown(note, event)
    },
    [handleResizePointerDown, note, onBringNoteToFront],
  )

  const handleTextChange = useCallback(
    (text: string) => {
      onUpdateNoteText(note.id, text)
    },
    [note.id, onUpdateNoteText],
  )

  const handleColorChange = useCallback(
    (color: string) => {
      onUpdateNoteColor(note.id, color)
    },
    [note.id, onUpdateNoteColor],
  )

  const handleInteract = useCallback(() => {
    onBringNoteToFront(note.id)
  }, [note.id, onBringNoteToFront])

  return (
    <Note
      note={displayNote}
      isDragging={isDragging}
      isResizing={isResizing}
      onPointerDown={handlePointerDown}
      pointerHandlers={movePointerHandlers}
      onResizePointerDown={handleResizePointerDownCallback}
      resizePointerHandlers={resizeHandlers}
      onTextChange={handleTextChange}
      onColorChange={handleColorChange}
      onInteract={handleInteract}
    />
  )
})

export function Board({
  notes,
  onCreateNote,
  onMoveNote,
  onResizeNote,
  onUpdateNoteText,
  onUpdateNoteColor,
  onBringNoteToFront,
  onDeleteNote,
}: BoardProps) {
  const boardRef = useRef<HTMLDivElement>(null)
  const trashZoneRef = useRef<HTMLDivElement>(null)
  const draggingIdRef = useRef<string | null>(null)
  const [isDraggingOverTrash, setIsDraggingOverTrash] = useState(false)

  // self-explanatory:
  // - checks if the given clientX and clientY coordinates are inside the trash zone
  const isPointInsideTrashZone = useCallback((clientX: number, clientY: number) => {
    const trashZone = trashZoneRef.current
    if (!trashZone) {
      return false
    }

    const trashBounds = trashZone.getBoundingClientRect()
    return (
      clientX >= trashBounds.left &&
      clientX <= trashBounds.right &&
      clientY >= trashBounds.top &&
      clientY <= trashBounds.bottom
    )
  }, [])

  /**
   * preview: Note in creation phase (while dragging to create a new note)
   * boardHandlers: event handlers for the board to handle note creation
   *  - onPointerDown: start creating a new note
   *  - onPointerMove: update the preview rectangle while dragging
   *  - onPointerUp / onLostPointerCapture: finalize the note creation and call onCreateNote with the final rect
   */
  const { preview, boardHandlers } = useNoteCreate({
    boardRef,
    onCreate: (rect) =>
      onCreateNote({
        ...rect,
        text: '',
        color: DEFAULT_NOTE_COLOR,
        zIndex: MIN_NOTE_Z_INDEX,
      }),
  })

  const {
    draggingId,
    getNoteRect: getMovedNoteRect,
    handleNotePointerDown,
    moveHandlers,
    cancelMove,
  } =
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

  draggingIdRef.current = draggingId

  const movePointerHandlers = useMemo(
    () => ({
      onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
        moveHandlers.onPointerMove?.(event)

        if (!draggingIdRef.current) {
          return
        }

        setIsDraggingOverTrash(isPointInsideTrashZone(event.clientX, event.clientY))
      },
      onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => {
        const activeDraggingId = draggingIdRef.current
        const isOverTrash = isPointInsideTrashZone(event.clientX, event.clientY)

        if (isOverTrash && activeDraggingId) {
          onDeleteNote(activeDraggingId)
          cancelMove()

          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
          }
        } else {
          moveHandlers.onPointerUp?.(event)
        }

        setIsDraggingOverTrash(false)
      },
      onLostPointerCapture: () => {
        moveHandlers.onLostPointerCapture?.()
        setIsDraggingOverTrash(false)
      },
    }),
    [cancelMove, isPointInsideTrashZone, moveHandlers, onDeleteNote],
  )

  return (
    <div ref={boardRef} className={styles.board} {...boardHandlers}>
      <Guidelines />

      {notes.map((note) => {
        const displayNote = getResizedNoteRect(getMovedNoteRect(note))
        const isDragging = draggingId === note.id
        const isResizing = resizingId === note.id

        return (
          <BoardNote
            key={note.id}
            note={note}
            displayNote={displayNote}
            isDragging={isDragging}
            isResizing={isResizing}
            movePointerHandlers={movePointerHandlers}
            resizeHandlers={resizeHandlers}
            onUpdateNoteText={onUpdateNoteText}
            onUpdateNoteColor={onUpdateNoteColor}
            onBringNoteToFront={onBringNoteToFront}
            handleNotePointerDown={handleNotePointerDown}
            handleResizePointerDown={handleResizePointerDown}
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

      <TrashZone
        zoneRef={trashZoneRef}
        className={styles.trashZone}
        isActive={isDraggingOverTrash}
      />
    </div>
  )
}
