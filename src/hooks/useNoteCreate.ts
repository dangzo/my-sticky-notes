import { useCallback, useRef, useState, type RefObject } from 'react'
import type { Point, Rect } from '@/types/note'
import { getBoardBounds, getBoardPoint } from '@/utils/boardCoordinates'
import {
  clampRectToBounds,
  isValidNoteSize,
  rectFromPoints,
} from '@/utils/geometry'

type UseNoteCreationOptions = {
  boardRef: RefObject<HTMLDivElement | null>
  onCreate: (rect: Rect) => void
}

export function useNoteCreate({
  boardRef,
  onCreate,
}: UseNoteCreationOptions) {
  const [preview, setPreview] = useState<Rect | null>(null)
  const startRef = useRef<Point | null>(null)

  // helper function to get the point on the board:
  // - clientX and clientY are the coordinates of the pointer event
  // - the function returns the point on the board
  // - if the board is not found, the function returns null
  const toBoardPoint = useCallback(
    (clientX: number, clientY: number): Point | null =>
      getBoardPoint(boardRef.current, clientX, clientY),
    [boardRef],
  )

  // handle pointer down (= start creating the note)
  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return
      }

      if (event.target !== event.currentTarget) {
        return
      }

      const point = toBoardPoint(event.clientX, event.clientY)

      if (!point) {
        return
      }

      startRef.current = point
      setPreview({ x: point.x, y: point.y, width: 0, height: 0 })
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [toBoardPoint],
  )

  // handle pointer move (= update the preview)
  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!startRef.current) {
        return
      }

      const point = toBoardPoint(event.clientX, event.clientY)

      if (!point) {
        return
      }

      setPreview(
        rectFromPoints(
          startRef.current.x,
          startRef.current.y,
          point.x,
          point.y,
        ),
      )
    },
    [toBoardPoint],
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

      const point = toBoardPoint(event.clientX, event.clientY)
      const bounds = getBoardBounds(boardRef.current)

      if (point && bounds) {
        const rect = rectFromPoints(
          startRef.current.x,
          startRef.current.y,
          point.x,
          point.y,
        )

        if (isValidNoteSize(rect)) {
          onCreate(clampRectToBounds(rect, bounds))
        }
      }

      reset()
      event.currentTarget.releasePointerCapture(event.pointerId)
    },
    [boardRef, toBoardPoint, onCreate, reset],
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
