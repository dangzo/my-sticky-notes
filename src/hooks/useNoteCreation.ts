import { useCallback, useRef, useState, type RefObject } from 'react'
import type { Rect } from '@/types/note'
import {
  clampRectToBounds,
  isValidNoteSize,
  rectFromPoints,
} from '@/utils/geometry'

type Point = { x: number; y: number }

type UseNoteCreationOptions = {
  boardRef: RefObject<HTMLDivElement | null>
  onCreate: (rect: Rect) => void
}

export function useNoteCreation({
  boardRef,
  onCreate,
}: UseNoteCreationOptions) {
  const [preview, setPreview] = useState<Rect | null>(null)
  const startRef = useRef<Point | null>(null)

  // helper function to get the point on the board:
  // - clientX and clientY are the coordinates of the pointer event
  // - the function returns the point on the board
  // - if the board is not found, the function returns null
  const getBoardPoint = useCallback(
    (clientX: number, clientY: number): Point | null => {
      const board = boardRef.current
      if (!board) return null

      const rect = board.getBoundingClientRect()
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      }
    },
    [boardRef],
  )

  // handle pointer down (= start creating the note)
  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return
      if (event.target !== event.currentTarget) return

      const point = getBoardPoint(event.clientX, event.clientY)
      if (!point) return

      startRef.current = point
      setPreview({ x: point.x, y: point.y, width: 0, height: 0 })
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [getBoardPoint],
  )

  // handle pointer move (= update the preview)
  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!startRef.current) return

      const point = getBoardPoint(event.clientX, event.clientY)
      if (!point) return

      setPreview(
        rectFromPoints(
          startRef.current.x,
          startRef.current.y,
          point.x,
          point.y,
        ),
      )
    },
    [getBoardPoint],
  )

  // reset the create note preview
  const reset = useCallback(() => {
    startRef.current = null
    setPreview(null)
  }, [])

  // handle pointer up (= create the note)
  const handlePointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!startRef.current) return

      const point = getBoardPoint(event.clientX, event.clientY)
      const board = boardRef.current

      if (point && board) {
        const rect = rectFromPoints(
          startRef.current.x,
          startRef.current.y,
          point.x,
          point.y,
        )

        if (isValidNoteSize(rect)) {
          onCreate(
            clampRectToBounds(rect, {
              x: 0,
              y: 0,
              width: board.clientWidth,
              height: board.clientHeight,
            }),
          )
        }
      }

      reset()
      event.currentTarget.releasePointerCapture(event.pointerId)
    },
    [boardRef, getBoardPoint, onCreate, reset],
  )

  // handle lost pointer capture, which is 
  // triggered when the pointer is lost, for example when the user
  // clicks outside of the board or when the user navigates away from the page.
  const handleLostPointerCapture = useCallback(() => {
    reset()
  }, [reset])

  return {
    preview,
    boardHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onLostPointerCapture: handleLostPointerCapture,
    },
  }
}
