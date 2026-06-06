import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Note as NoteModel } from '@/types/note'
import { Note } from './Note'

const baseNote: NoteModel = {
  id: 'note-1',
  x: 20,
  y: 40,
  width: 160,
  height: 120,
  text: 'Original note text',
  color: '#fee2e2',
  zIndex: 4,
}

function renderNote(overrides?: Partial<React.ComponentProps<typeof Note>>) {
  const onTextChange = vi.fn()
  const onColorChange = vi.fn()
  const onInteract = vi.fn()
  const onPointerDown = vi.fn()
  const onResizePointerDown = vi.fn()
  const pointerMove = vi.fn()
  const pointerUp = vi.fn()
  const lostPointerCapture = vi.fn()

  const noteProps: React.ComponentProps<typeof Note> = {
    note: baseNote,
    onTextChange,
    onColorChange,
    onInteract,
    onPointerDown,
    onResizePointerDown,
    pointerHandlers: {
      onPointerMove: pointerMove,
      onPointerUp: pointerUp,
      onLostPointerCapture: lostPointerCapture,
    },
    resizePointerHandlers: {},
    ...overrides,
  }

  const view = render(<Note {...noteProps} />)
  return {
    ...view,
    onTextChange,
    onColorChange,
    onInteract,
    onPointerDown,
    onResizePointerDown,
    pointerMove,
    pointerUp,
    lostPointerCapture,
  }
}

describe('Note', () => {
  it('renders note text and updates it on change', () => {
    const { onTextChange } = renderNote()

    const textarea = screen.getByPlaceholderText('Write your note...')
    expect(textarea).toHaveValue('Original note text')

    fireEvent.change(textarea, { target: { value: 'Updated note' } })
    expect(onTextChange).toHaveBeenCalledWith('Updated note')
  })

  it('changes note color when a swatch is clicked', () => {
    const { onColorChange, onInteract } = renderNote()

    const colorButton = screen.getByRole('button', {
      name: 'Set note color #dbeafe',
    })

    fireEvent.click(colorButton)

    expect(onInteract).toHaveBeenCalled()
    expect(onColorChange).toHaveBeenCalledWith('#dbeafe')
  })

  it('raises z-index while dragging', () => {
    renderNote({ isDragging: true })

    const moveHandle = screen.getByLabelText('Move note')
    const noteRoot = moveHandle.parentElement

    expect(noteRoot).toHaveStyle({ zIndex: '100' })
  })

  it('forwards pointer handlers from the move handle', () => {
    const { onPointerDown, pointerMove, pointerUp, lostPointerCapture } = renderNote()
    const moveHandle = screen.getByLabelText('Move note')

    fireEvent.pointerDown(moveHandle)
    fireEvent.pointerMove(moveHandle)
    fireEvent.pointerUp(moveHandle)
    fireEvent.pointerOut(moveHandle)

    expect(onPointerDown).toHaveBeenCalledTimes(1)
    expect(pointerMove).toHaveBeenCalledTimes(1)
    expect(pointerUp).toHaveBeenCalledTimes(1)
    expect(lostPointerCapture).not.toHaveBeenCalled()
  })
})
