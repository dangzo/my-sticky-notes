# My Sticky Notes

Simple sticky notes board built with React.

## What it does

- Create notes by dragging on the board
- Move notes by dragging the note header
- Resize notes from the bottom-right handle
- Edit note text inline
- Change note color from header swatches
- Bring interacted note to front (z-index)
- Delete notes by dragging into trash zone
- Persist board state in localStorage

## Tech stack

- React 19
- TypeScript
- Vite
- Zustand (state + persistence)
- Vitest + React Testing Library

## Install and run

```bash
yarn install
```

Run app (dev):

```bash
yarn run dev
```

Build:

```bash
yarn run build
```

Preview production build:

```bash
yarn run preview
```

Run tests:

```bash
yarn run test:run
```

Watch tests:

```bash
yarn run test:watch
```

## What tests cover

- Core components: `Board`, `Note`, `TrashZone`, `Guidelines`
- Hooks: `useNoteCreate`, `useNoteMove`, `useNoteResize`, `useNotes`
- Store: `notesStore` actions and persistence behavior

Current suite: 9 test files, 28 tests.