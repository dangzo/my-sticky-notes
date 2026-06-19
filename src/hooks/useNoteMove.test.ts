import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { MIN_NOTE_Z_INDEX } from '@/data/note'
import type { Note } from '@/types/note'
import { useNoteMove } from './useNoteMove'

function createBoardElement() {
  const board = document.createElement('div') as HTMLDivElement

  Object.defineProperty(board, 'clientWidth', {
    configurable: true,
    value: 300,
  })
  Object.defineProperty(board, 'clientHeight', {
    configurable: true,
    value: 240,
  })

  board.getBoundingClientRect = vi.fn(() =>
    ({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 300,
      bottom: 240,
      width: 300,
      height: 240,
      toJSON: () => ({}),
    }) as DOMRect,
  )

  ;(board as HTMLDivElement & { setPointerCapture: ReturnType<typeof vi.fn> }).setPointerCapture =
    vi.fn()
  ;(board as HTMLDivElement & { releasePointerCapture: ReturnType<typeof vi.fn> }).releasePointerCapture =
    vi.fn()
  ;(board as HTMLDivElement & { hasPointerCapture: ReturnType<typeof vi.fn> }).hasPointerCapture =
    vi.fn(() => true)

  return board
}

function createPointerEvent(
  board: HTMLDivElement,
  options: { clientX: number; clientY: number; button?: number; pointerId?: number },
) {
  return {
    button: options.button ?? 0,
    clientX: options.clientX,
    clientY: options.clientY,
    pointerId: options.pointerId ?? 9,
    currentTarget: board,
    stopPropagation: vi.fn(),
  } as unknown as React.PointerEvent<HTMLDivElement>
}

const note: Note = {
  id: 'note-1',
  x: 10,
  y: 20,
  width: 100,
  height: 80,
  text: 'move me',
  color: '#fef9c3',
  zIndex: MIN_NOTE_Z_INDEX,
}

describe('useNoteMove', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('starts drag on pointer down and updates visual rect during move', () => {
    const board = createBoardElement()
    const onMove = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteMove({ boardRef, onMove })
    })

    const downEvent = createPointerEvent(board, { clientX: 20, clientY: 30 })
    act(() => {
      result.current.handleNotePointerDown(note, downEvent)
    })

    expect(result.current.draggingId).toBe('note-1')
    expect(downEvent.stopPropagation).toHaveBeenCalledTimes(1)

    act(() => {
      result.current.moveHandlers.onPointerMove(
        createPointerEvent(board, { clientX: 90, clientY: 100 }),
      )
    })

    expect(result.current.getNoteRect(note)).toMatchObject({
      x: 80,
      y: 90,
      width: 100,
      height: 80,
    })
    expect(board).toHaveStyle({
      left: '80px',
      top: '90px',
    })
    expect(onMove).not.toHaveBeenCalled()
  })

  it('commits clamped position on pointer up and releases capture', () => {
    const board = createBoardElement()
    const onMove = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteMove({ boardRef, onMove })
    })

    act(() => {
      result.current.handleNotePointerDown(
        note,
        createPointerEvent(board, { clientX: 20, clientY: 30 }),
      )

      result.current.moveHandlers.onPointerUp(
        createPointerEvent(board, { clientX: 420, clientY: 400 }),
      )
    })

    expect(onMove).toHaveBeenCalledWith(
      'note-1',
      expect.objectContaining({
        x: 200,
        y: 160,
      }),
    )
    expect(result.current.draggingId).toBeNull()
    expect(
      (board as HTMLDivElement & { releasePointerCapture: ReturnType<typeof vi.fn> }).releasePointerCapture,
    ).toHaveBeenCalledWith(9)
  })

  it('commits current visual position on lost pointer capture and supports cancel', () => {
    const board = createBoardElement()
    const onMove = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteMove({ boardRef, onMove })
    })

    act(() => {
      result.current.handleNotePointerDown(
        note,
        createPointerEvent(board, { clientX: 20, clientY: 30 }),
      )
      result.current.moveHandlers.onPointerMove(
        createPointerEvent(board, { clientX: 80, clientY: 90 }),
      )
      result.current.moveHandlers.onLostPointerCapture()
    })

    expect(onMove).toHaveBeenCalledWith('note-1', { x: 70, y: 80 })

    act(() => {
      result.current.handleNotePointerDown(
        note,
        createPointerEvent(board, { clientX: 20, clientY: 30 }),
      )
      result.current.cancelMove()
    })

    expect(result.current.draggingId).toBeNull()
  })
})
