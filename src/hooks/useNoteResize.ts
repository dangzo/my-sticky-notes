import { useCallback, useMemo, useRef, useState, type RefObject } from 'react'
import type { Note, Rect } from '@/types/note'
import { getBoardBounds, getBoardPoint } from '@/utils/boardCoordinates'
import { resizeRectFromBottomRight } from '@/utils/geometry'

type ResizingState = {
  id: string
  origin: Rect
  current: Rect
  element: HTMLDivElement
}

type UseNoteResizeOptions = {
  boardRef: RefObject<HTMLDivElement | null>
  onResize: (id: string, size: Pick<Note, 'width' | 'height'>) => void
}

export function useNoteResize({ boardRef, onResize }: UseNoteResizeOptions) {
  const [resizingId, setResizingId] = useState<string | null>(null)
  const resizingRef = useRef<ResizingState | null>(null)

  // Sync state and ref to ensure we have the latest resizing state in event handlers
  const syncResizing = useCallback((state: ResizingState | null) => {
    resizingRef.current = state
    setResizingId(state?.id ?? null)
  }, [])

  // Get the current rect of a note, using the resizing state if it's the active note being resized
  const getNoteRect = useCallback(
    (note: Note): Note => {
      const active = resizingRef.current

      if (active?.id === note.id) {
        return {
          ...note,
          ...active.current,
        }
      }

      return note
    },
    [],
  )

  // Commit the resize by calling onResize with the final size and clearing the resizing state
  const commitResize = useCallback(
    (event?: React.PointerEvent<HTMLDivElement>) => {
      const active = resizingRef.current
      if (!active) return

      let size = {
        width: active.current.width,
        height: active.current.height,
      }

      if (event) {
        const point = getBoardPoint(
          boardRef.current,
          event.clientX,
          event.clientY,
        )

        const bounds = getBoardBounds(boardRef.current)

        if (point && bounds) {
          size = resizeRectFromBottomRight(active.origin, point, bounds)
        }
      }

      onResize(active.id, size)
      syncResizing(null)
    },
    [boardRef, onResize, syncResizing],
  )

  // Handle pointer down on a note's resize handle to start resizing
  const handleResizePointerDown = useCallback(
    (note: Note, event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return
      }

      event.stopPropagation()

      const origin: Rect = {
        x: note.x,
        y: note.y,
        width: note.width,
        height: note.height,
      }

      const element =
        event.currentTarget.parentElement instanceof HTMLDivElement
          ? event.currentTarget.parentElement
          : event.currentTarget

      syncResizing({
        id: note.id,
        origin,
        current: origin,
        element,
      })
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [syncResizing],
  )

  // Handle pointer move to update the size of the resizing note
  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const active = resizingRef.current
      if (!active) {
        return
      }

      const point = getBoardPoint(
        boardRef.current,
        event.clientX,
        event.clientY,
      )

      const bounds = getBoardBounds(boardRef.current)

      if (!point || !bounds) {
        return
      }

      const current = resizeRectFromBottomRight(active.origin, point, bounds)

      resizingRef.current = {
        ...active,
        current,
      }

      active.element.style.width = `${current.width}px`
      active.element.style.height = `${current.height}px`
    },
    [boardRef],
  )

  // Handle pointer up to commit the resize and release pointer capture
  const handlePointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      commitResize(event)

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    },
    [commitResize],
  )

  // Handle lost pointer capture to ensure we commit the resize if the pointer capture is lost unexpectedly
  const handleLostPointerCapture = useCallback(() => {
    commitResize()
  }, [commitResize])

  const resizeHandlers = useMemo(
    () => ({
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onLostPointerCapture: handleLostPointerCapture,
    }),
    [handleLostPointerCapture, handlePointerMove, handlePointerUp],
  )

  return {
    resizingId,
    getNoteRect,
    handleResizePointerDown,
    resizeHandlers,
  }
}
