import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MIN_NOTE_Z_INDEX } from '@/data/note'
import type { Note as NoteModel } from '@/types/note'
import { Board } from './Board'

const note: NoteModel = {
  id: 'n-1',
  x: 10,
  y: 20,
  width: 220,
  height: 180,
  text: 'board note',
  color: '#fef9c3',
  zIndex: MIN_NOTE_Z_INDEX,
}

function renderBoard() {
  const onCreateNote = vi.fn()
  const onMoveNote = vi.fn()
  const onResizeNote = vi.fn()
  const onUpdateNoteText = vi.fn()
  const onUpdateNoteColor = vi.fn()
  const onBringNoteToFront = vi.fn()
  const onDeleteNote = vi.fn()

  render(
    <Board
      notes={[note]}
      onCreateNote={onCreateNote}
      onMoveNote={onMoveNote}
      onResizeNote={onResizeNote}
      onUpdateNoteText={onUpdateNoteText}
      onUpdateNoteColor={onUpdateNoteColor}
      onBringNoteToFront={onBringNoteToFront}
      onDeleteNote={onDeleteNote}
    />,
  )

  return {
    onCreateNote,
    onMoveNote,
    onResizeNote,
    onUpdateNoteText,
    onUpdateNoteColor,
    onBringNoteToFront,
    onDeleteNote,
  }
}

describe('Board', () => {
  it('renders guidelines, note content, and trash zone', () => {
    renderBoard()

    expect(screen.getByText('Board Guidelines')).toBeInTheDocument()
    expect(screen.getByDisplayValue('board note')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Trash zone' })).toBeInTheDocument()
  })

  it('updates note text through the board callback', () => {
    const { onUpdateNoteText } = renderBoard()
    const textarea = screen.getByPlaceholderText('Write your note...')

    fireEvent.change(textarea, { target: { value: 'new board text' } })

    expect(onUpdateNoteText).toHaveBeenCalledWith('n-1', 'new board text')
  })

  it('updates note color through the board callback', () => {
    const { onUpdateNoteColor } = renderBoard()
    const colorButton = screen.getByRole('button', {
      name: 'Set note color #dbeafe',
    })

    fireEvent.click(colorButton)

    expect(onUpdateNoteColor).toHaveBeenCalledWith('n-1', '#dbeafe')
  })

  it('brings note to front on interaction', () => {
    const { onBringNoteToFront } = renderBoard()
    const textarea = screen.getByPlaceholderText('Write your note...')

    fireEvent.focus(textarea)

    expect(onBringNoteToFront).toHaveBeenCalledWith('n-1')
  })
})
