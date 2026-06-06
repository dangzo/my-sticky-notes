import type { Note as NoteModel } from '@/types/note'

export type NotePointerHandlers = {
  onPointerMove?: (event: React.PointerEvent<HTMLDivElement>) => void
  onPointerUp?: (event: React.PointerEvent<HTMLDivElement>) => void
  onLostPointerCapture?: (event: React.PointerEvent<HTMLDivElement>) => void
}

export type NoteProps = {
  note: NoteModel
  isDragging?: boolean
  isResizing?: boolean
  onTextChange: (value: string) => void
  onColorChange: (value: string) => void
  onInteract: () => void
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  pointerHandlers?: NotePointerHandlers
  onResizePointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  resizePointerHandlers?: NotePointerHandlers
}

export type NoteHeaderProps = {
  noteColor: string
  onInteract: () => void
  onColorChange: (value: string) => void
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  pointerHandlers?: NotePointerHandlers
}

export type NoteBodyProps = {
  text: string
  onTextChange: (value: string) => void
  onInteract: () => void
}

export type NoteResizeHandlerProps = {
  onResizePointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  resizePointerHandlers?: NotePointerHandlers
}
