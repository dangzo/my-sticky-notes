import type { Note } from '@/types/note'

const seedNotes: Note[] = [
  {
    id: 'seed-1',
    x: 120,
    y: 80,
    width: 160,
    height: 160,
  },
]

export function useNotes() {
  return { notes: seedNotes }
}
