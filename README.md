# My Sticky Notes

My Sticky Notes is a small browser-based sticky notes board built with React.
It behaves like a lightweight canvas where you can create, arrange, resize,
edit, recolor, and remove notes without leaving the page. Notes are persisted
locally, so the board is restored after a refresh or browser restart.

## What it does

- Create notes by dragging across an empty area of the board
- Move notes by dragging the note header
- Resize notes from the bottom-right handle
- Edit note text inline
- Change note color from the header swatches
- Bring the interacted note to the front using z-index ordering
- Delete notes by dragging them into the trash zone
- Persist board state in `localStorage`

## How to use it

Start with an empty board and drag anywhere on the board background to draw a
new note. The note is created when the pointer is released, as long as the
dragged area is large enough to be useful.

Each note has a header that works as its move handle. Drag the header to
reposition the note. Drag the bottom-right corner to resize it. While moving or
resizing, the note updates visually immediately, then commits its final position
or size when the interaction finishes.

Click into the note body to type or edit text. Use the color swatches in the
header to change the note color. Interacting with a note brings it above other
notes, which keeps the active note easy to work with when notes overlap.

To delete a note, drag it over the trash zone and release it there. The board
state is stored in the browser, so notes remain available after reloading the
page.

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
