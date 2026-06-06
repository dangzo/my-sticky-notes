import { useCallback, useRef, useState, type RefObject } from 'react'
import type { Note, Rect } from '@/types/note'
import { getBoardBounds, getBoardPoint } from '@/utils/boardCoordinates'
import { clampRectToBounds } from '@/utils/geometry'

type Point = { x: number; y: number }

type MovingState = {
  id: string
  startPointer: Point
  origin: Rect
  current: Rect
}

type UseNoteMoveOptions = {
  boardRef: RefObject<HTMLDivElement | null>
  onMove: (id: string, position: Pick<Note, 'x' | 'y'>) => void
}

export function useNoteMove({ boardRef, onMove }: UseNoteMoveOptions) {
  const [moving, setMoving] = useState<MovingState | null>(null)
  const movingRef = useRef<MovingState | null>(null)

  const syncMoving = useCallback((state: MovingState | null) => {
    movingRef.current = state
    setMoving(state)
  }, [])

  // helper function to get the note rectangle:
  // - if the note is moving, return the current rectangle
  // - otherwise, return the original rectangle (x, y, width, height)
  const getNoteRect = useCallback((note: Note): Note => {
    if (moving?.id === note.id) {
      return { ...note, ...moving.current }
    }
    return note
  }, [moving])

  // handle pointer down (= start moving the note)
  const handleNotePointerDown = useCallback(
    (note: Note, event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return

      event.stopPropagation()

      const point = getBoardPoint(boardRef.current, event.clientX, event.clientY)
      if (!point) return

      const origin: Rect = {
        x: note.x,
        y: note.y,
        width: note.width,
        height: note.height,
      }

      syncMoving({
        id: note.id,
        startPointer: point,
        origin,
        current: origin,
      })
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [boardRef, syncMoving],
  )

  // handle pointer move (= update the moving state)
  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!movingRef.current) return

      const point = getBoardPoint(boardRef.current, event.clientX, event.clientY)
      if (!point) return

      const dx = point.x - movingRef.current.startPointer.x
      const dy = point.y - movingRef.current.startPointer.y

      // update the moving state with the new current rectangle
      syncMoving({
        ...movingRef.current,
        current: clampRectToBounds(
          {
            ...movingRef.current.origin,
            x: movingRef.current.origin.x + dx,
            y: movingRef.current.origin.y + dy,
          },
          getBoardBounds(boardRef.current),
        ),
      })
    },
    [boardRef, syncMoving],
  )

  // handle pointer up (= stop moving the note)
  const handlePointerUp = useCallback(() => {
    if (!movingRef.current) return

    // move the note to the new position
    onMove(movingRef.current.id, {
      x: movingRef.current.current.x,
      y: movingRef.current.current.y,
    })

    // reset the moving state
    syncMoving(null)
  }, [onMove, syncMoving])

  // handle lost pointer capture, which is 
  // triggered when the pointer is lost, for example when the user
  // clicks outside of the board or when the user navigates away from the page.
  const handleLostPointerCapture = useCallback(() => {
    syncMoving(null)
  }, [syncMoving])

  const moveHandlers = {
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onLostPointerCapture: handleLostPointerCapture,
  }

  return {
    draggingId: moving?.id ?? null,
    getNoteRect,
    handleNotePointerDown,
    moveHandlers,
  }
}
