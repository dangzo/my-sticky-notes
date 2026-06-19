import { useCallback, useMemo, useRef, useState, type RefObject } from 'react'
import type { Note, Point, Rect } from '@/types/note'
import { getBoardBounds, getBoardPoint } from '@/utils/boardCoordinates'
import { clampRectToBounds } from '@/utils/geometry'

type MovingState = {
  id: string
  startPointer: Point
  origin: Rect
  current: Rect
  element: HTMLDivElement
}

type UseNoteMoveOptions = {
  boardRef: RefObject<HTMLDivElement | null>
  onMove: (id: string, position: Pick<Note, 'x' | 'y'>) => void
}

export function useNoteMove({ boardRef, onMove }: UseNoteMoveOptions) {
  const [movingId, setMovingId] = useState<string | null>(null)
  const movingRef = useRef<MovingState | null>(null)

  // Sync state and ref to ensure we have the latest moving state in event handlers
  const syncMoving = useCallback((state: MovingState | null) => {
    movingRef.current = state
    setMovingId(state?.id ?? null)
  }, [])

  // Get the current rect of a note, using the moving state if it's the active note being moved
  const getNoteRect = useCallback(
    (note: Note): Note => {
      const active = movingRef.current

      if (active?.id === note.id) {
        return { ...note, ...active.current }
      }

      return note
    },
    [],
  )

  // Commit the move by calling onMove with the final position and clearing the moving state
  const commitMove = useCallback(
    (event?: React.PointerEvent<HTMLDivElement>) => {
      const active = movingRef.current

      if (!active) {
        return
      }

      let position = {
        x: active.current.x,
        y: active.current.y,
      }

      if (event) {
        const point = getBoardPoint(
          boardRef.current,
          event.clientX,
          event.clientY,
        )

        const bounds = getBoardBounds(boardRef.current)

        if (point && bounds) {
          const dx = point.x - active.startPointer.x
          const dy = point.y - active.startPointer.y

          position = clampRectToBounds(
            {
              ...active.origin,
              x: active.origin.x + dx,
              y: active.origin.y + dy,
            },
            bounds,
          )
        }
      }

      onMove(active.id, position)
      syncMoving(null)
    },
    [boardRef, onMove, syncMoving],
  )

  // Handle pointer down on a note to start moving
  const handleNotePointerDown = useCallback(
    (note: Note, event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return
      }

      event.stopPropagation()

      const point = getBoardPoint(boardRef.current, event.clientX, event.clientY)

      if (!point) {
        return
      }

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

      syncMoving({
        id: note.id,
        startPointer: point,
        origin,
        current: origin,
        element,
      })

      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [boardRef, syncMoving],
  )

  // Handle pointer move to update the position of the moving note
  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const active = movingRef.current

      if (!active) {
        return
      }

      const point = getBoardPoint(boardRef.current, event.clientX, event.clientY)
      const bounds = getBoardBounds(boardRef.current)

      if (!point || !bounds) {
        return
      }

      const dx = point.x - active.startPointer.x
      const dy = point.y - active.startPointer.y

      const current = clampRectToBounds(
        {
          ...active.origin,
          x: active.origin.x + dx,
          y: active.origin.y + dy,
        },
        bounds,
      )

      movingRef.current = {
        ...active,
        current,
      }

      active.element.style.left = `${current.x}px`
      active.element.style.top = `${current.y}px`
    },
    [boardRef],
  )

  // Handle pointer up to commit the move and release pointer capture
  const handlePointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      commitMove(event)
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    },
    [commitMove],
  )

  // Handle lost pointer capture to ensure we commit the move if the pointer capture is lost unexpectedly
  const handleLostPointerCapture = useCallback(() => {
    commitMove()
  }, [commitMove])

  const moveHandlers = useMemo(
    () => ({
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onLostPointerCapture: handleLostPointerCapture,
    }),
    [handleLostPointerCapture, handlePointerMove, handlePointerUp],
  )

  const cancelMove = useCallback(() => {
    syncMoving(null)
  }, [syncMoving])

  return {
    draggingId: movingId,
    getNoteRect,
    handleNotePointerDown,
    moveHandlers,
    cancelMove,
  }
}
