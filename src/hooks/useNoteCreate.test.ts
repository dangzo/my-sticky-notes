import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { useNoteCreate } from './useNoteCreate'

function createBoardElement() {
  const board = document.createElement('div') as HTMLDivElement

  Object.defineProperty(board, 'clientWidth', {
    configurable: true,
    value: 400,
  })
  Object.defineProperty(board, 'clientHeight', {
    configurable: true,
    value: 300,
  })

  board.getBoundingClientRect = vi.fn(() =>
    ({
      x: 100,
      y: 50,
      top: 50,
      left: 100,
      right: 500,
      bottom: 350,
      width: 400,
      height: 300,
      toJSON: () => ({}),
    }) as DOMRect,
  )

  ;(board as HTMLDivElement & { setPointerCapture: ReturnType<typeof vi.fn> }).setPointerCapture =
    vi.fn()
  ;(board as HTMLDivElement & { releasePointerCapture: ReturnType<typeof vi.fn> }).releasePointerCapture =
    vi.fn()

  return board
}

function createPointerEvent(
  board: HTMLDivElement,
  options: {
    clientX: number
    clientY: number
    button?: number
    pointerId?: number
    target?: EventTarget | null
  },
) {
  return {
    button: options.button ?? 0,
    clientX: options.clientX,
    clientY: options.clientY,
    pointerId: options.pointerId ?? 1,
    target: options.target ?? board,
    currentTarget: board,
  } as unknown as React.PointerEvent<HTMLDivElement>
}

describe('useNoteCreate', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('creates and updates preview while dragging on board', () => {
    const board = createBoardElement()
    const onCreate = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteCreate({ boardRef, onCreate })
    })

    act(() => {
      result.current.boardHandlers.onPointerDown(
        createPointerEvent(board, { clientX: 140, clientY: 90 }),
      )
    })

    expect(result.current.preview).toEqual({ x: 40, y: 40, width: 0, height: 0 })
    expect(
      (board as HTMLDivElement & { setPointerCapture: ReturnType<typeof vi.fn> }).setPointerCapture,
    ).toHaveBeenCalledWith(1)

    act(() => {
      result.current.boardHandlers.onPointerMove(
        createPointerEvent(board, { clientX: 260, clientY: 230 }),
      )
    })

    expect(result.current.preview).toEqual({ x: 40, y: 40, width: 120, height: 140 })
    expect(onCreate).not.toHaveBeenCalled()
  })

  it('creates note on pointer up when size is valid and resets preview', () => {
    const board = createBoardElement()
    const onCreate = vi.fn()

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteCreate({ boardRef, onCreate })
    })

    act(() => {
      result.current.boardHandlers.onPointerDown(
        createPointerEvent(board, { clientX: 120, clientY: 80 }),
      )
      result.current.boardHandlers.onPointerUp(
        createPointerEvent(board, { clientX: 260, clientY: 220 }),
      )
    })

    expect(onCreate).toHaveBeenCalledWith({ x: 20, y: 30, width: 140, height: 140 })
    expect(result.current.preview).toBeNull()
    expect(
      (board as HTMLDivElement & { releasePointerCapture: ReturnType<typeof vi.fn> }).releasePointerCapture,
    ).toHaveBeenCalledWith(1)
  })

  it('ignores invalid start interactions and too-small notes', () => {
    const board = createBoardElement()
    const onCreate = vi.fn()
    const child = document.createElement('div')

    const { result } = renderHook(() => {
      const boardRef = useRef<HTMLDivElement | null>(board)
      return useNoteCreate({ boardRef, onCreate })
    })

    act(() => {
      result.current.boardHandlers.onPointerDown(
        createPointerEvent(board, {
          clientX: 120,
          clientY: 80,
          target: child,
        }),
      )
    })
    expect(result.current.preview).toBeNull()

    act(() => {
      result.current.boardHandlers.onPointerDown(
        createPointerEvent(board, { clientX: 120, clientY: 80, button: 1 }),
      )
    })
    expect(result.current.preview).toBeNull()

    act(() => {
      result.current.boardHandlers.onPointerDown(
        createPointerEvent(board, { clientX: 120, clientY: 80 }),
      )
      result.current.boardHandlers.onPointerUp(
        createPointerEvent(board, { clientX: 170, clientY: 130 }),
      )
    })

    expect(onCreate).not.toHaveBeenCalled()
    expect(result.current.preview).toBeNull()
  })
})
