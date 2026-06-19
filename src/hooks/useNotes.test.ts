import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useNotesStore } from '@/stores/notesStore'
import { MIN_NOTE_Z_INDEX } from '@/data/note'
import { useNotes } from './useNotes'

describe('useNotes', () => {
  beforeEach(() => {
    localStorage.clear()
    useNotesStore.setState({ notes: [] })
    vi.restoreAllMocks()
  })

  it('exposes notes and store actions', () => {
    const randomUUIDSpy = vi
      .spyOn(globalThis.crypto, 'randomUUID')
      .mockReturnValue('hook-note-id-1-2-3')

    const { result } = renderHook(() => useNotes())

    act(() => {
      result.current.addNote({
        x: 10,
        y: 20,
        width: 120,
        height: 100,
        text: 'from hook',
        color: '#fce7f3',
        zIndex: MIN_NOTE_Z_INDEX,
      })
    })

    expect(result.current.notes).toHaveLength(1)
    expect(result.current.notes[0]).toMatchObject({
      id: 'hook-note-id-1-2-3',
      text: 'from hook',
      color: '#fce7f3',
    })

    act(() => {
      result.current.updateNote('hook-note-id-1-2-3', { text: 'updated from hook' })
      result.current.bringNoteToFront('hook-note-id-1-2-3')
    })

    expect(result.current.notes[0].text).toBe('updated from hook')
    expect(result.current.notes[0].zIndex).toBe(11)

    act(() => {
      result.current.removeNote('hook-note-id-1-2-3')
    })

    expect(result.current.notes).toHaveLength(0)
    expect(randomUUIDSpy).toHaveBeenCalledTimes(1)
  })
})
