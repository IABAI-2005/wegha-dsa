import { F, uid } from "../frames.js";
import { createList } from "./list.js";

/**
 * Real-world simulators. Every generator here is pure: it receives plain state
 * and returns frames, exactly like the classroom visualizers, so the same
 * playback controls and the same tests apply.
 */

/* ------------------------- 1. ML dataset manager --------------------------- */

export const DATASET_CAPACITY = 7;
export const DATASET_LABELS = ["setosa", "versicolor", "virginica"];

const SAMPLE_ROWS = [
  { x: 5.1, y: 3.5, label: "setosa" },
  { x: 4.9, y: 3.0, label: "setosa" },
  { x: 6.0, y: 2.7, label: "versicolor" },
  { x: 5.9, y: 3.2, label: "versicolor" },
  { x: 6.7, y: 3.1, label: "virginica" },
];

function datasetSnap(rows, message, options = {}) {
  return F({ rows: rows.map((row) => ({ ...row })) }, message, options);
}

export function createDataset() {
  return { rows: SAMPLE_ROWS.map((row) => ({ key: uid(), ...row })) };
}

export function datasetAdd(rows, sample, capacity = DATASET_CAPACITY) {
  if (rows.length >= capacity) {
    return [datasetSnap(rows, `The dataset holds ${capacity} samples. An array reserves its block up front, so there is no room for another row — delete one or raise the capacity.`, { error: true })];
  }
  const row = { key: uid(), ...sample };
  const next = [...rows, row];
  return [
    datasetSnap(rows, `Append sample #${rows.length + 1} to the feature matrix. New rows always land at the end.`, { codeLine: 0 }),
    datasetSnap(next, `Row ${rows.length} written at index ${rows.length}. Appending is O(1) until the block is full.`, {
      highlights: { [row.key]: "target" },
      pointers: { write: rows.length },
      codeLine: 1,
      aux: { appendIndex: rows.length },
    }),
  ];
}

export function datasetRemove(rows, index) {
  if (!Number.isInteger(index) || index < 0 || index >= rows.length) {
    return [datasetSnap(rows, `There is no row ${index} — valid indices are 0…${Math.max(rows.length - 1, 0)}.`, { error: true })];
  }
  const target = rows[index];
  const frames = [
    datasetSnap(rows, `Drop sample ${index} (${target.label}).`, { highlights: { [target.key]: "warn" }, pointers: { deleteAt: index }, codeLine: 2 }),
  ];
  const work = rows.map((row) => ({ ...row }));
  for (let i = index; i < rows.length - 1; i++) {
    work[i] = work[i + 1];
    work[i + 1] = null;
    frames.push(
      datasetSnap(work.filter(Boolean), `Close the gap: row ${i + 1} shifts into slot ${i}. Every later row moves, so deleting costs O(n).`, {
        highlights: { [work[i].key]: "active" },
        pointers: { shiftTo: i },
        codeLine: 3,
      })
    );
  }
  const removed = work.filter(Boolean);
  frames.push(datasetSnap(removed, `Dataset now has ${removed.length} samples. The shift is why ML pipelines prefer appending or swapping with the last row.`, { aux: { removed: target.label }, codeLine: 4 }));
  return frames;
}

export function datasetScale(rows, factor) {
  if (rows.length === 0) return [datasetSnap(rows, "The dataset is empty.", { error: true })];
  const frames = [datasetSnap(rows, `Normalize the feature matrix with a factor of ${factor} — one arithmetic pass over every cell. O(n).`, { aux: { factor }, codeLine: 5 })];
  const work = rows.map((row) => ({ ...row }));
  work.forEach((row, index) => {
    row.x = Number((row.x * factor).toFixed(2));
    row.y = Number((row.y * factor).toFixed(2));
    frames.push(
      datasetSnap(work, `Row ${index}: x = ${row.x}, y = ${row.y}.`, {
        highlights: { [row.key]: "active" },
        pointers: { probe: index },
        aux: { factor },
        codeLine: 5,
      })
    );
  });
  frames.push(datasetSnap(work, `Scaling complete — ${rows.length} rows processed, still O(n).`, { aux: { factor }, codeLine: 5 }));
  return frames;
}

export function datasetFind(rows, label) {
  if (rows.length === 0) return [datasetSnap(rows, "The dataset is empty.", { error: true })];
  const frames = [datasetSnap(rows, `Filter the dataset for the "${label}" class — a linear scan, because rows are not indexed by label.`, { aux: { matches: [] }, codeLine: 6 })];
  const matches = [];
  for (let i = 0; i < rows.length; i++) {
    const hit = rows[i].label === label;
    if (hit) matches.push(i);
    frames.push(
      datasetSnap(rows, hit ? `Row ${i} is "${label}" — keep its index (${i}).` : `Row ${i} is "${rows[i].label}" ≠ "${label}" — skip.`, {
        highlights: { [rows[i].key]: hit ? "target" : "active" },
        pointers: { probe: i },
        aux: { matches: [...matches], comparisons: i + 1 },
        codeLine: hit ? 6 : 7,
      })
    );
  }
  frames.push(
    datasetSnap(rows, `${matches.length} match${matches.length === 1 ? "" : "es"} found after ${rows.length} comparisons. Without a label index this is O(n) every time.`, {
      aux: { matches, comparisons: rows.length },
      codeLine: 8,
      error: matches.length === 0,
    })
  );
  return frames;
}

/* ----------------------- 2. function call stack ---------------------------- */

export function simulateCalls(depth) {
  const values = Array.from({ length: depth }, (_, i) => `fact(${depth - i})`);
  const frames = [
    F({ calls: [], labels: [] }, `Calling fact(${depth}) — every active call becomes a frame on the call stack.`, { codeLine: 0 }),
  ];
  const calls = [];
  values.forEach((label, i) => {
    calls.push(label);
    frames.push(
      F({ calls: [...calls] }, `${label} starts and pauses at its recursive call; its frame stays on the stack.`, {
        pointers: { top: calls.length - 1 },
        aux: { depth: calls.length },
        codeLine: 1,
      })
    );
    if (i === values.length - 1) {
      frames.push(
        F({ calls: [...calls] }, `fact(1) is the base case — no further call. Now the frames unwind in reverse order.`, {
          pointers: { top: calls.length - 1 },
          aux: { depth: calls.length, base: true },
          codeLine: 2,
        })
      );
    }
  });

  while (calls.length) {
    const label = calls[calls.length - 1];
    calls.pop();
    frames.push(
      F({ calls: [...calls] }, `${label} returns its value and its frame is popped — LIFO is exactly what unwinding needs.`, {
        pointers: { top: calls.length - 1 },
        aux: { depth: calls.length, returned: label },
        codeLine: 3,
      })
    );
  }
  frames.push(F({ calls: [] }, `Stack empty — back in main. The maximum depth was ${depth} frames, so the space cost is O(${depth}).`, { aux: { depth: 0 } }));
  return frames;
}

/* ---------------------------- 3. undo / redo ------------------------------- */

export function createUndoState(text = "Hello") {
  return { current: text, undo: [], redo: [] };
}

export function undoType(state, text) {
  const { current, undo, redo } = state;
  const before = { current, undo: [...undo], redo: [...redo] };
  return [
    F(before, `Type "${text}" — before changing the document, the old value is pushed onto the undo stack.`, { codeLine: 0 }),
    F(
      { current: text, undo: [...undo, current], redo: [] },
      `undo.push("${current}"); current = "${text}". A new edit clears the redo branch.`,
      { pointers: { undoTop: undo.length }, aux: { pushed: current }, codeLine: 1 }
    ),
  ];
}

export function undoUndo(state) {
  const { current, undo, redo } = state;
  if (undo.length === 0) {
    return [F({ current, undo: [...undo], redo: [...redo] }, "The undo stack is empty — there is no earlier version to restore.", { error: true })];
  }
  const previous = undo[undo.length - 1];
  return [
    F({ current, undo: [...undo], redo: [...redo] }, `Undo: pop the last saved version (${undo.length} on the stack).`, { pointers: { undoTop: undo.length - 1 }, codeLine: 2 }),
    F(
      { current: previous, undo: undo.slice(0, -1), redo: [...redo, current] },
      `redo.push("${current}"); current = "${previous}". The current value is preserved on the redo stack.`,
      { pointers: { redoTop: redo.length }, aux: { restored: previous }, codeLine: 3 }
    ),
  ];
}

export function undoRedo(state) {
  const { current, undo, redo } = state;
  if (redo.length === 0) {
    return [F({ current, undo: [...undo], redo: [...redo] }, "The redo stack is empty — there is no undone edit to replay.", { error: true })];
  }
  const next = redo[redo.length - 1];
  return [
    F({ current, undo: [...undo], redo: [...redo] }, `Redo: pop the last undone version (${next}).`, { pointers: { redoTop: redo.length - 1 }, codeLine: 4 }),
    F(
      { current: next, undo: [...undo, current], redo: redo.slice(0, -1) },
      `undo.push("${current}"); current = "${next}". Redo is just undo with the two stacks swapped.`,
      { pointers: { undoTop: undo.length }, aux: { restored: next }, codeLine: 5 }
    ),
  ];
}

/* --------------------------- 4. CPU scheduler ------------------------------ */

export const SCHEDULER_CAPACITY = 6;

const SCHEDULER_DEFAULTS = [
  { pid: "P1", burst: 4 },
  { pid: "P2", burst: 3 },
  { pid: "P3", burst: 2 },
  { pid: "P4", burst: 1 },
];

export function createSchedulerProcesses() {
  return SCHEDULER_DEFAULTS.map((process) => ({ ...process }));
}

function cloneRing(ring) {
  return { ...ring, slots: ring.slots.map((slot) => (slot ? { ...slot } : null)) };
}

function ringEnqueue(ring, process) {
  const next = cloneRing(ring);
  const write = (ring.head + ring.count) % ring.capacity;
  next.slots[write] = { key: uid(), value: process.pid, burst: process.burst };
  next.count += 1;
  return next;
}

function ringDequeue(ring) {
  const next = cloneRing(ring);
  const removed = next.slots[next.head];
  next.slots[next.head] = null;
  next.head = (next.head + 1) % next.capacity;
  next.count -= 1;
  return { ring: next, removed };
}

/**
 * Runs a complete schedule. FCFS takes each process to completion; Round Robin
 * gives each process at most `quantum` units before it rejoins the ring.
 */
export function simulateSchedule(processes, mode, quantum, capacity = SCHEDULER_CAPACITY) {
  if (processes.length === 0) {
    return [F({ error: true }, "Add at least one process before scheduling.", { error: true })];
  }
  const list = processes.map((process) => ({ ...process, remaining: process.burst }));
  let ring = { slots: Array.from({ length: capacity }, () => null), head: 0, count: 0, capacity };
  const frames = [];
  const gantt = [];
  let time = 0;
  let running = null;

  list.forEach((process) => {
    ring = ringEnqueue(ring, process);
  });

  const snapshot = (message, options = {}) =>
    F(
      {
        ring: cloneRing(ring),
        running,
        time,
        processes: list.map((process) => ({ ...process })),
        gantt: gantt.map((slice) => ({ ...slice })),
        mode,
        quantum,
      },
      message,
      options
    );

  frames.push(
    snapshot(
      `${list.length} processes arrive at t = 0 and join the ready queue${mode === "rr" ? `; Round Robin with quantum ${quantum}` : " as First-Come First-Served"}.`,
      { codeLine: 0 }
    )
  );

  if (mode === "rr" && (!Number.isInteger(quantum) || quantum < 1)) {
    return [F({ error: true, ring, running: null, time, processes: list, gantt, mode, quantum }, "The time quantum must be a whole number of at least 1.", { error: true })];
  }

  while (ring.count > 0 || running) {
    if (!running) {
      const { ring: nextRing, removed } = ringDequeue(ring);
      ring = nextRing;
      running = removed.value;
      const process = list.find((entry) => entry.pid === running);
      frames.push(
        snapshot(`Dispatch ${running} (${process.remaining} unit${process.remaining === 1 ? "" : "s"} CPU left) — dequeue from the head, O(1).`, {
          highlights: { head: "active" },
          codeLine: mode === "rr" ? 2 : 1,
          aux: { dispatched: running },
        })
      );
      continue;
    }

    const process = list.find((entry) => entry.pid === running);
    const slice = mode === "rr" ? Math.min(quantum, process.remaining) : process.remaining;
    const start = time;
    process.remaining -= slice;
    time += slice;
    gantt.push({ pid: running, start, end: time });
    frames.push(
      snapshot(`${running} runs for ${slice} unit${slice === 1 ? "" : "s"} (t ${start} → ${time}).`, {
        pointers: { running },
        aux: { slice },
        codeLine: mode === "rr" ? 3 : 2,
      })
    );

    if (process.remaining > 0) {
      const current = running;
      ring = ringEnqueue(ring, { pid: current, burst: process.remaining });
      running = null;
      frames.push(
        snapshot(`${current} has ${process.remaining} unit${process.remaining === 1 ? "" : "s"} left — quantum expired, so it rejoins the rear of the ring. This context switch is Round Robin's overhead.`, {
          aux: { requeued: current },
          codeLine: 4,
        })
      );
    } else {
      const current = running;
      running = null;
      frames.push(
        snapshot(`${current} finishes at t = ${time} and leaves the system.`, {
          aux: { done: current },
          codeLine: 5,
        })
      );
    }
  }

  const waits = list.map((process) => {
    const slices = gantt.filter((slice) => slice.pid === process.pid);
    const completion = slices[slices.length - 1].end;
    return { pid: process.pid, turnaround: completion, waiting: completion - process.burst };
  });
  const average = waits.reduce((sum, entry) => sum + entry.waiting, 0) / waits.length;
  frames.push(
    snapshot(`All processes done at t = ${time}. Average waiting time = ${average.toFixed(2)} units.`, {
      aux: { waits, average },
      codeLine: 6,
    })
  );
  return frames;
}

export function schedulerRingValues(state) {
  const { ring } = state;
  const out = [];
  for (let offset = 0; offset < ring.count; offset++) {
    out.push(ring.slots[(ring.head + offset) % ring.capacity].value);
  }
  return out;
}

/** Playlist prefill titles — the DLL holds the numeric ids. */
export const TRACK_TITLES = ["Neon Sky", "Paper Planes", "Drift", "Afterglow", "Low Tide", "Static Bloom"];

export function createPlaylist(count = 3, doubly = true) {
  return createList(Array.from({ length: Math.min(count, TRACK_TITLES.length) }, (_, i) => i + 1), { doubly });
}
