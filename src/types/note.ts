export const DEFAULT_NOTE_COLOR = '#fef08a'

export type Note = {
  id: string
  x: number
  y: number
  width: number
  height: number
  text: string
  color: string
  zIndex: number
}

export type Rect = Pick<Note, 'x' | 'y' | 'width' | 'height'>

export type Point = Pick<Rect, 'x' | 'y'>
