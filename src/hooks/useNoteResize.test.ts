import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import type { Note } from '@/types/note'
import { useNoteResize } from './useNoteResize'

function createBoardElement() {
  const board = document.createElement('div') as HTMLDivElement

  Object.defineProperty(board, 'clientWidth', {
    configurable: true,
    value: 320,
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
      right: 320,
      bottom: 240,
      width: 320,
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
    pointerId: options.pointerId ?? 13,
    currentTarget: board,
    stopPropagation: vi.fn(),
  } as unknown as React.PointerEvent<HTMLDivElement>
}

const note: Note = {
  id: 'note-2',
  x: 20,
  y: 30,
  width: 120,
  height: 100,
  text: 'resize me',
  color: '#dbeafe',
  zIndex: 2,
}

describe('useNoteResize', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('starts resize on pointer down and updates visual rect on move', () => {
    const board = createBoardElement()
    const onResize = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteResize({ boardRef, onResize })
    })

    const downEvent = createPointerEvent(board, { clientX: 0, clientY: 0 })
    act(() => {
      result.current.handleResizePointerDown(note, downEvent)
      result.current.resizeHandlers.onPointerMove(
        createPointerEvent(board, { clientX: 220, clientY: 190 }),
      )
    })

    expect(result.current.resizingId).toBe('note-2')
    expect(downEvent.stopPropagation).toHaveBeenCalledTimes(1)
    expect(result.current.getNoteRect(note)).toMatchObject({
      x: 20,
      y: 30,
      width: 200,
      height: 160,
    })
    expect(board).toHaveStyle({
      width: '200px',
      height: '160px',
    })
    expect(onResize).not.toHaveBeenCalled()
  })

  it('commits bounded size on pointer up and releases capture', () => {
    const board = createBoardElement()
    const onResize = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteResize({ boardRef, onResize })
    })

    act(() => {
      result.current.handleResizePointerDown(
        note,
        createPointerEvent(board, { clientX: 0, clientY: 0 }),
      )
      result.current.resizeHandlers.onPointerUp(
        createPointerEvent(board, { clientX: 500, clientY: 500 }),
      )
    })

    expect(onResize).toHaveBeenCalledWith(
      'note-2',
      expect.objectContaining({
        width: 300,
        height: 210,
      }),
    )
    expect(result.current.resizingId).toBeNull()
    expect(
      (board as HTMLDivElement & { releasePointerCapture: ReturnType<typeof vi.fn> }).releasePointerCapture,
    ).toHaveBeenCalledWith(13)
  })

  it('commits current size on lost capture and respects minimum size', () => {
    const board = createBoardElement()
    const onResize = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteResize({ boardRef, onResize })
    })

    act(() => {
      result.current.handleResizePointerDown(
        note,
        createPointerEvent(board, { clientX: 0, clientY: 0 }),
      )
      result.current.resizeHandlers.onPointerMove(
        createPointerEvent(board, { clientX: 30, clientY: 50 }),
      )
      result.current.resizeHandlers.onLostPointerCapture()
    })

    expect(onResize).toHaveBeenCalledWith('note-2', {
      width: 80,
      height: 80,
    })
    expect(result.current.resizingId).toBeNull()
  })
})
