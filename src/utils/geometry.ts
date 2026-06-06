import type { Point, Rect } from '@/types/note'

export const MIN_NOTE_WIDTH = 80
export const MIN_NOTE_HEIGHT = 80

export type Bounds = Rect

/**
 * Create a rectangle from two points
 * @param x1 - The x coordinate of the first point
 * @param y1 - The y coordinate of the first point
 * @param x2 - The x coordinate of the second point
 * @param y2 - The y coordinate of the second point
 * @returns The rectangle
 */
export function rectFromPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): Rect {
  const x = Math.min(x1, x2)
  const y = Math.min(y1, y2)
  const width = Math.abs(x2 - x1)
  const height = Math.abs(y2 - y1)
  return { x, y, width, height }
}

/**
 * Check if a rectangle is a valid note size
 * @param rect - The rectangle to check
 * @param minWidth - The minimum width
 * @param minHeight - The minimum height
 * @returns True if the rectangle is a valid note size, false otherwise
 */
export function isValidNoteSize(
  rect: Rect,
  minWidth = MIN_NOTE_WIDTH,
  minHeight = MIN_NOTE_HEIGHT,
): boolean {
  return rect.width >= minWidth && rect.height >= minHeight
}

/**
 * Clamp a rectangle to the bounds
 * @param rect - The rectangle to clamp
 * @param bounds - The bounds to clamp the rectangle to
 * @returns The clamped rectangle
 */
export function clampRectToBounds(rect: Rect, bounds: Bounds): Rect {
  const width = Math.min(rect.width, bounds.width)
  const height = Math.min(rect.height, bounds.height)
  const x = Math.max(
    bounds.x,
    Math.min(rect.x, bounds.x + bounds.width - width),
  )
  const y = Math.max(
    bounds.y,
    Math.min(rect.y, bounds.y + bounds.height - height),
  )

  return { x, y, width, height }
}

export function resizeRectFromBottomRight(
  origin: Rect,
  pointer: Point,
  bounds: Bounds,
  minWidth = MIN_NOTE_WIDTH,
  minHeight = MIN_NOTE_HEIGHT,
): Rect {
  const maxWidth = bounds.x + bounds.width - origin.x
  const maxHeight = bounds.y + bounds.height - origin.y

  return {
    x: origin.x,
    y: origin.y,
    width: Math.max(minWidth, Math.min(pointer.x - origin.x, maxWidth)),
    height: Math.max(minHeight, Math.min(pointer.y - origin.y, maxHeight)),
  }
}
