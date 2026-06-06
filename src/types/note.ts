export type Note = {
  id: string
  x: number
  y: number
  width: number
  height: number
}

export type Rect = Pick<Note, 'x' | 'y' | 'width' | 'height'>

export type InteractionMode =
  | 'idle'
  | 'creating'
  | 'moving'
  | 'resizing'
