# WEGHA DSA — Data Structures Visualizer

An interactive, animated web application that brings the **CSC313 Data Structures** course to life. Every structure
from the lectures is implemented as a live visualizer: pick an operation, enter your own data, press Run, and watch
the real algorithm execute step by step with plain-language narration, pointers, highlights and matching pseudocode.

Built for the course taught at the **Faculty of Artificial Intelligence, Delta University for Science & Technology**.

## What's inside

| Visualizer | Operations |
| --- | --- |
| **Array** | insert at index · delete at index · linear search · traverse · max / min / sum · bubble sort · merge — with contiguous memory addresses and shift animations |
| **Singly Linked List** | insert first (O(1)) · insert at end · insert after a value · delete by value · search · traverse — nodes show `data \| next` with real pointer rewiring |
| **Doubly Linked List** | insertFirst · append · insertAtPosition · deleteFirst · deleteLast · deleteAtPosition · forward and backward traversal — `prev ⇄ next` double arrows |
| **Stack** | push · pop · peek · display · overflow and underflow · reverse-a-string demo (array implementation, `top` index) |
| **Queue** | enqueue · dequeue · display · front/rear indices · merge-two-queues demo |
| **Circular Queue** | enqueue · dequeue · display · wrap-around, full/empty detection with `count` |
| **Algorithms** | bubble sort (animated bars) · linear search · binary search with `low / mid / high` pointers |

Every operation generates a sequence of **frames**. Each frame is an immutable snapshot of the structure plus a
narration line, highlight roles, pointer positions, auxiliary variables and the matching pseudocode line. You control
the playback: play/pause, step forward/back, scrub, speed (0.5×–2×), Space / ← / → shortcuts and reset.

## Practice modes

- **Real-World Applications** — the same structures doing real jobs: an ML dataset manager (array), a music playlist
  (singly/doubly toggle), a function call stack + undo/redo (two stacks), and a CPU scheduler with FCFS and Round Robin
  (circular ready queue, configurable quantum, Gantt chart, average waiting time).
- **Comparison Lab** — four matchups (Array vs SLL, SLL vs DLL, Stack vs Queue, Linear vs Circular Queue) executed for
  real. Step counts, element moves, pointer writes and memory figures come from instrumented runs, not from a table.
- **Quiz Mode** — concept, scenario, predict-the-next-step, identify-the-structure, complexity and trace questions at
  beginner / intermediate / advanced levels. Answers stay hidden until Submit; every option then explains itself.

## Educational content

Each structure page includes a five-tab learning panel: overview, trade-offs, complexity, real-world use and a short
practice challenge. A shared complexity matrix powers both the Data Structures overview and the Comparison Lab so the
numbers cannot drift apart.

**Honest complexity:** the Queue uses front/rear indices (and the Circular Queue a ring) precisely because
`Array.prototype.shift()` is O(n) in JavaScript. The UI says so instead of hiding it.

## Tech stack

- [React 18](https://react.dev) + [Vite 6](https://vitejs.dev)
- [Tailwind CSS 4](https://tailwindcss.com) with a dual-theme design-token system (dark + light, persisted)
- [Framer Motion 12](https://motion.dev) for layout and step animations, with reduced-motion support
- Zero backend — all algorithms run client-side in plain JavaScript

## Project layout

```
src/
  lib/
    dsa/          pure generators: array, stack, queue (linear + circular), list, search, apps
    frames.js     frame contract (state, message, highlights, pointers, aux, codeLine, error)
    stepper.js    playback hook: play, pause, step, seek, speed, keyboard
    parse.js      input validation at the trust boundary
    lessons.js    educational copy
    structureMatrix.js  shared complexity numbers
    quiz.js       question bank + option shuffling
    compare.js    instrumented comparison runs
  components/     Layout, PageShell, ui primitives, LearnPanel
  pages/          Home, DataStructures, Array, SinglyList, DoublyList, Stack, Queue,
                  CircularQueue, Algorithms, RealWorld, Compare, Quiz
tests/            node:test suites for every algorithmic operation and simulator
```

## Run it locally

```bash
npm install
npm run dev       # dev server (Vite prints the port)
npm run build     # production build into dist/
npm run preview   # serve the production build
npm run test:algo # algorithm + simulator unit tests (Node's built-in test runner)
```

## Testing

`npm run test:algo` runs 40 tests covering:

- array insert/delete shifts, capacity limits, search, traverse, statistics, bubble sort, merge
- stack LIFO, overflow/underflow, reverse-string
- linear and circular queue behaviour, wrap-around arithmetic and full/empty detection
- singly and doubly linked list insert/delete/search/traverse, with prev/next link consistency checks
- real-world engines: dataset capacity + gap closure, call-stack unwinding, undo/redo branches, FCFS and Round Robin
  schedules, playlist construction
- comparison runs: all four matchups, real step/move/pointer counts and final states
- quiz bank validity and option shuffling (the correct answer survives the shuffle)
- input validation (bad numbers are rejected, never coerced to 0)

## Live demo

Deployed on GitHub Pages: https://iabai-2005.github.io/wegha-dsa/

## Course coverage

The visualizers follow the actual algorithms taught in the course files: array insertion/deletion by shifting, the
linked-list insertion-at-beginning and delete-node walks, the doubly linked list session code
(`insertFirst` / `append` / `insertAtPosition`), the array-based stack with `top` index and overflow checks, and the
FIFO queue with `front`/`rear` — including the reverse-a-string and merge-two-queues problem-solving examples.

---

© 2026 **WEGHA DSA** — Ismail Ahmed ([IABAI-2005](https://github.com/IABAI-2005)). All rights reserved.

Released under the [MIT License](LICENSE).
