import type { Point } from '@/types/note'

// helper function to get the point on the board (x, y)
export function getBoardPoint(
  board: HTMLElement | null,
  clientX: number,
  clientY: number,
): Point | null {
  if (!board) return null

  const rect = board.getBoundingClientRect()
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  }
}

// helper function to get the bounds of the board (x, y, width, height)
export function getBoardBounds(board: HTMLElement | null) {
  if (!board) return null

  // the bounds are the width and height of the board (x, y, width, height)
  // x and y are 0 because the board sits at the top left corner of the page
  // width and height are the width and height of the board
  return { x: 0, y: 0, width: board.clientWidth, height: board.clientHeight }
}
