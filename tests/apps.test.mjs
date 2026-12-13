import test from "node:test";
import assert from "node:assert/strict";
import { commitState } from "../src/lib/frames.js";
import {
  DATASET_CAPACITY,
  createDataset,
  createPlaylist,
  createSchedulerProcesses,
  createUndoState,
  datasetAdd,
  datasetFind,
  datasetRemove,
  datasetScale,
  schedulerRingValues,
  simulateCalls,
  simulateSchedule,
  undoRedo,
  undoType,
  undoUndo,
} from "../src/lib/dsa/apps.js";
import { listValues, orderedNodes } from "../src/lib/dsa/list.js";
import { COMPARISONS, runComparison } from "../src/lib/compare.js";
import { QUESTIONS, buildQuiz } from "../src/lib/quiz.js";

/* ------------------------------- ML dataset -------------------------------- */

test("dataset append grows the matrix and commits only real rows", () => {
  const state = createDataset();
  const before = JSON.stringify(state);
  const frames = datasetAdd(state.rows, { x: 6.3, y: 2.9, label: "virginica" });
  const committed = commitState(frames);

  assert.equal(committed.rows.length, state.rows.length + 1);
  assert.equal(committed.rows.at(-1).label, "virginica");
  assert.equal(typeof frames.at(-1).message, "string", "message must never be replaced by a number");
  assert.equal(JSON.stringify(state), before, "input rows must not be mutated");
});

test("dataset append refuses to exceed its fixed capacity", () => {
  const state = createDataset();
  const full = { rows: Array.from({ length: DATASET_CAPACITY }, (_, i) => ({ key: `k${i}`, x: i, y: i, label: "setosa" })) };
  assert.equal(datasetAdd(full.rows, { x: 1, y: 1, label: "setosa" }).at(-1).error, true);
  assert.equal(commitState(datasetAdd(full.rows, { x: 1, y: 1, label: "setosa" })), null);
  assert.equal(datasetAdd(state.rows, { x: 1, y: 1, label: "setosa" }).at(-1).error, false);
});

test("dataset remove shifts the tail left and validates the index", () => {
  const state = createDataset();
  const firstKey = state.rows[0].key;
  const committed = commitState(datasetRemove(state.rows, 0));

  assert.equal(committed.rows.length, state.rows.length - 1);
  assert.ok(!committed.rows.some((row) => row.key === firstKey), "removed row is gone");
  assert.equal(datasetRemove(state.rows, 99).at(-1).error, true);
  assert.equal(datasetRemove(state.rows, -1).at(-1).error, true);
});

test("dataset normalization is a full pass and the filter counts comparisons", () => {
  const state = createDataset();
  const scaled = commitState(datasetScale(state.rows, 0.5));
  assert.equal(scaled.rows[0].x, Number((state.rows[0].x * 0.5).toFixed(2)));
  assert.equal(scaled.rows.length, state.rows.length);

  const found = datasetFind(state.rows, "setosa");
  assert.deepEqual(found.at(-1).aux.matches, [0, 1]);
  assert.equal(found.at(-1).aux.comparisons, state.rows.length);
  assert.equal(datasetFind(state.rows, "nope").at(-1).error, true);
});

/* ------------------------------- call stack -------------------------------- */

test("call stack pushes to maximum depth then unwinds LIFO", () => {
  const frames = simulateCalls(4);
  const deepest = frames.reduce((max, frame) => Math.max(max, frame.state.calls.length), 0);
  assert.equal(deepest, 4);
  assert.equal(frames.at(-1).state.calls.length, 0, "the stack must end empty");

  const pops = frames.filter((frame) => frame.aux.returned);
  assert.equal(pops.length, 4, "one pop per frame");
  assert.equal(pops[0].aux.returned, "fact(1)", "the innermost frame returns first");
  assert.equal(pops.at(-1).aux.returned, "fact(4)");
});

/* -------------------------------- undo / redo ------------------------------- */

test("undo pushes the old value and a new edit clears redo", () => {
  const state = createUndoState("A");
  const typed = commitState(undoType(state, "AB"));
  assert.equal(typed.current, "AB");
  assert.deepEqual(typed.undo, ["A"]);

  const undone = commitState(undoUndo(typed));
  assert.equal(undone.current, "A");
  assert.deepEqual(undone.redo, ["AB"]);

  const edited = commitState(undoType(undone, "AX"));
  assert.equal(edited.current, "AX");
  assert.deepEqual(edited.redo, [], "a fresh edit clears the redo branch");
});

test("undo and redo report empty stacks as errors", () => {
  const state = createUndoState("A");
  const undoEmpty = undoUndo(state);
  assert.equal(undoEmpty.at(-1).error, true);
  assert.equal(commitState(undoEmpty), null);

  const redoEmpty = undoRedo(state);
  assert.equal(redoEmpty.at(-1).error, true);
  assert.equal(commitState(redoEmpty), null);
});

/* ------------------------------- CPU scheduler ------------------------------ */

function completionOf(frames, pid) {
  return frames.at(-1).aux.waits.find((entry) => entry.pid === pid);
}

test("FCFS runs in arrival order and finishes the last process at the total burst", () => {
  const processes = createSchedulerProcesses();
  const frames = simulateSchedule(processes, "fcfs", 2);
  const total = processes.reduce((sum, process) => sum + process.burst, 0);
  const waits = frames.at(-1).aux.waits;

  assert.equal(frames.at(-1).state.time, total);
  assert.deepEqual(waits.map((entry) => entry.pid), ["P1", "P2", "P3", "P4"]);
  assert.equal(waits[0].waiting, 0, "the first arrival never waits");
  assert.equal(waits[1].waiting, processes[0].burst);
});

test("Round Robin preempts a long job so a short one finishes first", () => {
  const frames = simulateSchedule(
    [
      { pid: "P1", burst: 5 },
      { pid: "P2", burst: 2 },
    ],
    "rr",
    2
  );
  const p1 = completionOf(frames, "P1");
  const p2 = completionOf(frames, "P2");
  const gantt = frames.at(-1).state.gantt;

  assert.ok(p2.turnaround < p1.turnaround, "P2 completes before P1");
  assert.equal(gantt[0].pid, "P1");
  assert.equal(gantt[0].end - gantt[0].start, 2, "the first slice is capped by the quantum");
  assert.equal(frames.at(-1).state.time, 7);
});

test("scheduler ring is a real circular queue with head/ count", () => {
  const frames = simulateSchedule(createSchedulerProcesses(), "rr", 2);
  const mid = frames.find((frame) => frame.state.ring && frame.aux.requeued);
  assert.ok(mid, "at least one process is requeued");
  const ring = mid.state.ring;
  assert.ok(ring.count >= 1 && ring.count <= ring.capacity);
  assert.deepEqual(schedulerRingValues(mid.state).every((pid) => typeof pid === "string"), true);
});

test("an invalid quantum and an empty process list are rejected", () => {
  assert.equal(simulateSchedule([{ pid: "P1", burst: 2 }], "rr", 0).at(-1).error, true);
  assert.equal(simulateSchedule([], "fcfs", 2).at(-1).error, true);
});

/* --------------------------------- playlist --------------------------------- */

test("playlist prefill builds a linked list of tracks in order", () => {
  const list = createPlaylist(4, true);
  assert.deepEqual(listValues(list), [1, 2, 3, 4]);
  assert.equal(orderedNodes(list.nodes, list.head).length, 4);
  assert.equal(listValues(createPlaylist(2, false)).length, 2);
});

/* ------------------------------ comparison lab ------------------------------ */

test("every comparison matchup runs and returns two executed sides", () => {
  assert.equal(COMPARISONS.length, 4);
  for (const entry of COMPARISONS) {
    const result = runComparison(entry.id);
    assert.ok(result, `${entry.id} must resolve`);
    assert.ok(result.result.left.ops.length > 0, `${entry.id} left side has operations`);
    assert.ok(result.result.right.ops.length > 0, `${entry.id} right side has operations`);
    assert.ok(result.result.verdict.length >= 3, `${entry.id} explains its numbers`);
    assert.ok(result.result.left.totals.steps >= 0);
    assert.ok(result.result.right.totals.steps >= 0);
  }
  assert.equal(runComparison("missing"), null);
});

test("array-vs-list numbers match the instrumented operations", () => {
  const { left, right } = runComparison("array-vs-sll").result;
  assert.equal(left.final, "[7, 5, 10, 30] · size 4 / 6");
  assert.equal(right.final, "head → 7 → 5 → 10 → 30 → null");
  assert.ok(left.totals.moves > 0, "front insertion moved array elements");
  assert.equal(right.totals.moves, 0, "a linked list never moves elements");
  assert.ok(right.totals.pointers > 0, "a linked list writes pointers instead");
});

test("linear queue rejects an enqueue that the circular queue accepts", () => {
  const { left, right } = runComparison("linear-vs-circular").result;
  assert.equal(left.totals.rejected, 1);
  assert.equal(right.totals.rejected, 0);
  assert.ok(
    left.ops.filter((entry) => entry.steps > 0).every((entry) => entry.steps === 1),
    "every accepted linear operation is a single index update"
  );
  assert.ok(
    right.ops.filter((entry) => entry.steps > 0).every((entry) => entry.steps === 1),
    "the ring is still O(1) per operation"
  );
  assert.ok(left.final.includes("rejected"));
});

test("sll-vs-dll shows the extra pointer write and the impossible backward walk", () => {
  const { left, right } = runComparison("sll-vs-dll").result;
  assert.ok(right.totals.pointers > left.totals.pointers, "DLL writes prev links too");
  assert.equal(left.ops.find((entry) => entry.op === "traverseBackward()").steps, 0);
  assert.ok(right.ops.find((entry) => entry.op === "traverseBackward()").steps > 0);
  assert.equal(left.final, "head → 5 → 10 → 20 → 30 → null", "the seeded list must survive the operations");
  assert.equal(right.final, "head → 5 → 10 → 20 → 30 → null");
});

/* ----------------------------------- quiz ---------------------------------- */

test("question bank is structurally valid", () => {
  const ids = new Set();
  for (const question of QUESTIONS) {
    assert.ok(!ids.has(question.id), `duplicate id ${question.id}`);
    ids.add(question.id);
    assert.equal(question.options.length, 4, `${question.id} needs four options`);
    assert.ok(Number.isInteger(question.answer), `${question.id} needs an answer index`);
    assert.ok(question.answer >= 0 && question.answer < question.options.length, `${question.id} answer in range`);
    assert.ok(question.options.every((option) => option.why && option.why.length > 10), `${question.id} explains every option`);
    assert.ok(question.explain.length > 20, `${question.id} needs a summary`);
    assert.ok(["beginner", "intermediate", "advanced"].includes(question.level));
  }
});

test("buildQuiz shuffles options without breaking the correct answer", () => {
  const quiz = buildQuiz("mixed", 8);
  assert.equal(quiz.length, 8);
  for (const question of quiz) {
    const original = QUESTIONS.find((entry) => entry.id === question.id);
    assert.equal(question.options[question.answer].text, original.options[original.answer].text, `${question.id} keeps the right answer`);
  }

  assert.ok(buildQuiz("advanced", 99).length <= QUESTIONS.filter((question) => question.level === "advanced").length);
});
