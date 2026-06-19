import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useNotesStore } from './notesStore'
import { DEFAULT_NOTE_COLOR, MIN_NOTE_Z_INDEX } from '@/data/note'

function resetStore() {
  useNotesStore.setState({ notes: [] })
}

describe('useNotesStore', () => {
  beforeEach(() => {
    localStorage.clear()
    resetStore()
    vi.restoreAllMocks()
  })

  it('adds note with generated id, default color fallback, and next zIndex', () => {
    const randomUUIDSpy = vi
      .spyOn(globalThis.crypto, 'randomUUID')
      .mockReturnValue('generated-id-1-2-3')

    const existing = {
      id: 'existing',
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      text: 'existing',
      color: '#dbeafe',
      zIndex: 4,
    }

    useNotesStore.setState({ notes: [existing] })

    useNotesStore.getState().addNote({
      x: 10,
      y: 20,
      width: 140,
      height: 120,
      text: 'new',
      color: '',
      zIndex: MIN_NOTE_Z_INDEX,
    })

    const notes = useNotesStore.getState().notes
    expect(notes).toHaveLength(2)

    const newNote = notes[1]
    expect(newNote.id).toBe('generated-id-1-2-3')
    expect(newNote.color).toBe(DEFAULT_NOTE_COLOR)
    expect(newNote.zIndex).toBe(10)
    expect(randomUUIDSpy).toHaveBeenCalledTimes(1)
  })

  it('updates only the targeted note with provided patch', () => {
    useNotesStore.setState({
      notes: [
        {
          id: 'n1',
          x: 0,
          y: 0,
          width: 120,
          height: 120,
          text: 'first',
          color: '#fee2e2',
          zIndex: MIN_NOTE_Z_INDEX,
        },
        {
          id: 'n2',
          x: 50,
          y: 50,
          width: 160,
          height: 150,
          text: 'second',
          color: '#dbeafe',
          zIndex: 2,
        },
      ],
    })

    useNotesStore.getState().updateNote('n2', {
      text: 'second updated',
      width: 200,
    })

    const [first, second] = useNotesStore.getState().notes

    expect(first.text).toBe('first')
    expect(first.width).toBe(120)
    expect(second.text).toBe('second updated')
    expect(second.width).toBe(200)
  })

  it('brings target note to front with the next zIndex', () => {
    useNotesStore.setState({
      notes: [
        {
          id: 'n1',
          x: 0,
          y: 0,
          width: 120,
          height: 120,
          text: 'first',
          color: '#fee2e2',
          zIndex: 2,
        },
        {
          id: 'n2',
          x: 0,
          y: 0,
          width: 120,
          height: 120,
          text: 'second',
          color: '#dbeafe',
          zIndex: 7,
        },
      ],
    })

    useNotesStore.getState().bringNoteToFront('n1')

    const [n1, n2] = useNotesStore.getState().notes
    expect(n1.zIndex).toBe(10)
    expect(n2.zIndex).toBe(7)
  })

  it('removes note by id', () => {
    useNotesStore.setState({
      notes: [
        {
          id: 'n1',
          x: 0,
          y: 0,
          width: 120,
          height: 120,
          text: 'first',
          color: '#fee2e2',
          zIndex: MIN_NOTE_Z_INDEX,
        },
        {
          id: 'n2',
          x: 50,
          y: 60,
          width: 150,
          height: 100,
          text: 'second',
          color: '#dbeafe',
          zIndex: 2,
        },
      ],
    })

    useNotesStore.getState().removeNote('n1')

    const notes = useNotesStore.getState().notes
    expect(notes).toHaveLength(1)
    expect(notes[0].id).toBe('n2')
  })

  it('persists only notes state shape to localStorage', () => {
    const randomUUIDSpy = vi
      .spyOn(globalThis.crypto, 'randomUUID')
      .mockReturnValue('persisted-id-1-2-3')

    useNotesStore.getState().addNote({
      x: 5,
      y: 6,
      width: 80,
      height: 90,
      text: 'persist me',
      color: '#dcfce7',
      zIndex: MIN_NOTE_Z_INDEX,
    })

    const raw = localStorage.getItem('my-sticky-notes')
    expect(raw).not.toBeNull()

    const parsed = JSON.parse(raw as string) as {
      state: { notes: Array<{ id: string; text: string }> }
      version: number
    }

    expect(Array.isArray(parsed.state.notes)).toBe(true)
    expect(parsed.state.notes).toHaveLength(1)
    expect(parsed.state.notes[0].id).toBe('persisted-id-1-2-3')
    expect(parsed.state.notes[0].text).toBe('persist me')
    expect(parsed.state).not.toHaveProperty('addNote')
    expect(parsed.state).not.toHaveProperty('updateNote')
    expect(randomUUIDSpy).toHaveBeenCalledTimes(1)
  })
})
