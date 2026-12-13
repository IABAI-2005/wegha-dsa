import test from "node:test";
import assert from "node:assert/strict";
import { commitState } from "../src/lib/frames.js";
import {
  ARRAY_CAPACITY,
  bubbleSort,
  createArray,
  deleteAt,
  insertAt,
  linearSearch,
  mergeArrays,
  statistic,
  traverse,
} from "../src/lib/dsa/array.js";
import {
  createStack,
  display as stackDisplay,
  peek,
  pop,
  push,
  reverseString,
} from "../src/lib/dsa/stack.js";
import {
  createQueue,
  createCircularQueue,
  circularDequeue,
  circularDisplay,
  circularEnqueue,
  dequeue,
  display as queueDisplay,
  enqueue,
  tailIndex,
} from "../src/lib/dsa/queue.js";
import {
  createList,
  dllAppend,
  dllDeleteAt,
  dllDeleteFirst,
  dllDeleteLast,
  dllInsertAt,
  dllInsertFirst,
  dllTraverseBackward,
  dllTraverseForward,
  listValues,
  orderedNodes,
  sllDelete,
  sllInsertAfter,
  sllInsertEnd,
  sllInsertFirst,
  sllSearch,
  sllTraverse,
} from "../src/lib/dsa/list.js";
import { binarySearchTrace, bubbleSortTrace, linearSearchTrace } from "../src/lib/dsa/search.js";
import { parseInteger, parseIntegerList, parseTokenList } from "../src/lib/parse.js";

const valuesOf = (state) => state.cells.slice(0, state.size).map((cell) => cell.value);

/* ---------------------------------- array ---------------------------------- */

test("array insert shifts right and commits the new size", () => {
  const state = createArray([12, 5, 27, 9, 34]);
  const before = JSON.stringify(state);
  const frames = insertAt(state.cells, state.size, 2, 42);
  const committed = commitState(frames);

  assert.deepEqual(valuesOf(committed), [12, 5, 42, 27, 9, 34]);
  assert.equal(committed.size, 6);
  assert.equal(JSON.stringify(state), before, "input state must not be mutated");
  assert.ok(frames.some((frame) => Object.values(frame.highlights).includes("active")), "shifts are highlighted");
});

test("array insert rejects out-of-bounds and full capacity", () => {
  const state = createArray([1, 2, 3]);
  assert.equal(insertAt(state.cells, state.size, 4, 9)[0].error, true);
  assert.equal(insertAt(state.cells, state.size, -1, 9)[0].error, true);

  const full = createArray(Array.from({ length: ARRAY_CAPACITY }, (_, i) => i + 1));
  const rejected = insertAt(full.cells, full.size, 0, 99);
  assert.equal(rejected.at(-1).error, true);
  assert.equal(commitState(rejected), null);
});

test("array delete shifts left and shrinks", () => {
  const state = createArray([12, 5, 27, 9, 34]);
  const committed = commitState(deleteAt(state.cells, state.size, 1));
  assert.deepEqual(valuesOf(committed), [12, 27, 9, 34]);
  assert.equal(committed.size, 4);
  assert.equal(deleteAt(state.cells, state.size, 9)[0].error, true);
});

test("linear search finds, misses, and counts comparisons", () => {
  const state = createArray([4, 8, 15, 16]);
  const found = linearSearch(state.cells, state.size, 15);
  assert.equal(found.at(-1).error, false);
  assert.equal(found.at(-1).aux.found, 2);

  const missing = linearSearch(state.cells, state.size, 99);
  assert.equal(missing.at(-1).error, true);
  assert.equal(missing.at(-1).aux.found, -1);
});

test("traverse and statistics use the live region only", () => {
  const state = createArray([3, 1, 8, 2]);
  const visited = traverse(state.cells, state.size);
  assert.equal(visited.at(-1).aux.runningSum, 14);

  assert.equal(statistic(state.cells, state.size, "max").at(-1).aux.best, 8);
  assert.equal(statistic(state.cells, state.size, "min").at(-1).aux.best, 1);
  assert.equal(statistic(state.cells, state.size, "sum").at(-1).aux.best, 14);
  assert.equal(statistic(state.cells, 0, "sum")[0].error, true);
});

test("bubble sort commits ascending order", () => {
  const state = createArray([29, 10, 37, 5, 22]);
  const committed = commitState(bubbleSort(state.cells, state.size));
  assert.deepEqual(valuesOf(committed), [5, 10, 22, 29, 37]);
});

test("merge appends a second array in order and respects capacity", () => {
  const state = createArray([1, 2, 3]);
  const committed = commitState(mergeArrays(state.cells, state.size, [7, 1, 9]));
  assert.deepEqual(valuesOf(committed), [1, 2, 3, 7, 1, 9]);

  const nearlyFull = createArray([1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(mergeArrays(nearlyFull.cells, nearlyFull.size, [9, 10]).at(-1).error, true);
});

/* ---------------------------------- stack ---------------------------------- */

test("stack push/pop/peek are LIFO and O(1)", () => {
  const state = createStack(["A", "U", "O"]);
  const pushed = commitState(push(state.cells, state.top, "H"));
  assert.equal(pushed.top, 3);
  assert.equal(pushed.cells[3].value, "H");

  const peeked = peek(pushed.cells, pushed.top);
  assert.equal(peeked[0].aux.peeked, "H");
  assert.equal(peeked[0].state.top, 3, "peek must not remove");

  const popped = commitState(pop(pushed.cells, pushed.top));
  assert.equal(popped.top, 2);
  assert.equal(popped.cells[3], null);
  assert.equal(popped.cells[2].value, "O");
});

test("stack reports overflow and underflow", () => {
  const full = createStack(["a", "b", "c", "d", "e", "f"]);
  const overflow = push(full.cells, full.top, "g");
  assert.equal(overflow.at(-1).error, true);
  assert.equal(commitState(overflow), null);

  const empty = createStack([]);
  assert.equal(pop(empty.cells, empty.top)[0].error, true);
  assert.equal(peek(empty.cells, empty.top)[0].error, true);
  assert.equal(stackDisplay(empty.cells, empty.top)[0].error, true);
});

test("reverseString pushes then pops and returns the reversed word", () => {
  const state = createStack([]);
  const frames = reverseString(state.cells, state.top, "DSA");
  assert.equal(frames.at(-1).aux.revOut, "ASD");
  assert.equal(frames.at(-1).state.top, -1, "the demo stack is drained");
});

/* -------------------------------- linear q --------------------------------- */

test("linear queue enqueue/dequeue keeps FIFO and never shifts", () => {
  const state = createQueue([1, 2, 3]);
  const after = commitState(dequeue(state.slots, state.front, state.rear));
  assert.equal(after.front, 1);
  assert.equal(after.rear, 2);
  assert.equal(after.slots[0].consumed, true);

  const added = commitState(enqueue(after.slots, after.front, after.rear, 4));
  assert.equal(added.rear, 3);
  assert.equal(queueDisplay(added.slots, added.front, added.rear).at(-1).aux.out.join(","), "2,3,4");
});

test("linear queue reports underflow and a misleading full state", () => {
  const empty = createQueue([]);
  assert.equal(dequeue(empty.slots, empty.front, empty.rear)[0].error, true);

  const full = createQueue([1, 2, 3, 4, 5, 6, 7, 8]);
  const rejected = enqueue(full.slots, full.front, full.rear, 9);
  assert.equal(rejected.at(-1).error, true);
  assert.match(rejected.at(-1).message, /front slots are abandoned/);
});

/* ------------------------------ circular q --------------------------------- */

test("circular queue wraps and reuses freed slots", () => {
  const state = createCircularQueue([1, 2, 3], 5);
  const full = [4, 5].reduce((current, value) => commitState(circularEnqueue(current.slots, current.head, current.count, value)), state);
  assert.equal(full.count, 5);
  assert.equal(circularEnqueue(full.slots, full.head, full.count, 6).at(-1).error, true);

  const once = commitState(circularDequeue(full.slots, full.head, full.count));
  const twice = commitState(circularDequeue(once.slots, once.head, once.count));
  assert.equal(twice.head, 2);
  assert.equal(twice.count, 3);

  const wrapped = commitState(circularEnqueue(twice.slots, twice.head, twice.count, 6));
  assert.equal(wrapped.count, 4);
  assert.equal(wrapped.slots[0].value, 6, "write index wrapped to 0");

  const order = circularDisplay(wrapped.slots, wrapped.head, wrapped.count).at(-1).aux.out;
  assert.deepEqual(order, [3, 4, 5, 6]);
});

test("circular queue distinguishes empty from full with count", () => {
  const empty = createCircularQueue([], 4);
  assert.equal(empty.count, 0);
  assert.equal(circularDequeue(empty.slots, empty.head, empty.count)[0].error, true);
  assert.equal(tailIndex(0, 0, 4), -1);
  assert.equal(tailIndex(3, 3, 4), 1);
  assert.equal(tailIndex(0, 4, 4), 3);
});

/* ------------------------------- linked lists ------------------------------ */

function assertDoubly(state) {
  const map = new Map(state.nodes.map((node) => [node.key, node]));
  const head = map.get(state.head);
  assert.equal(head?.prev ?? null, null, "head.prev must be null");

  const seen = [];
  let cursor = state.head;
  while (cursor) {
    const node = map.get(cursor);
    assert.ok(node, `dangling key ${cursor}`);
    if (node.prev) assert.equal(map.get(node.prev)?.next, node.key, "prev/next links disagree");
    seen.push(node.value);
    cursor = node.next;
    assert.ok(seen.length <= state.nodes.length, "cycle detected");
  }
  const tail = map.get(state.nodes.find((node) => node.next === null)?.key);
  assert.equal(tail?.next ?? null, null);
  return seen;
}

test("singly list insert/delete/search/traverse produce real links", () => {
  let state = createList([10, 20, 30]);
  assert.deepEqual(listValues(state), [10, 20, 30]);

  state = commitState(sllInsertFirst(state, 5));
  state = commitState(sllInsertEnd(state, 40));
  state = commitState(sllInsertAfter(state, 20, 25));
  assert.deepEqual(listValues(state), [5, 10, 20, 25, 30, 40]);

  state = commitState(sllDelete(state, 20));
  assert.deepEqual(listValues(state), [5, 10, 25, 30, 40]);

  const found = sllSearch(state, 25);
  assert.equal(found.at(-1).error, false);
  assert.equal(found.at(-1).aux.index, 2);

  const missing = sllSearch(state, 999);
  assert.equal(missing.at(-1).error, true);

  const traversed = sllTraverse(state);
  assert.deepEqual(traversed.at(-1).aux.out, [5, 10, 25, 30, 40]);
});

test("singly insertAfter aborts when the anchor is missing", () => {
  const state = createList([1, 2]);
  const frames = sllInsertAfter(state, 99, 5);
  assert.equal(frames.at(-1).error, true);
  assert.equal(commitState(frames), null);
  assert.deepEqual(listValues(state), [1, 2]);
});

test("doubly list keeps prev/next consistent through every operation", () => {
  let state = createList([10, 20, 30], { doubly: true });
  assert.deepEqual(assertDoubly(state), [10, 20, 30]);

  state = commitState(dllInsertFirst(state, 5));
  assert.deepEqual(assertDoubly(state), [5, 10, 20, 30]);

  state = commitState(dllAppend(state, 40));
  state = commitState(dllInsertAt(state, 25, 4));
  assert.deepEqual(assertDoubly(state), [5, 10, 20, 30, 25, 40]);

  state = commitState(dllDeleteAt(state, 4));
  assert.deepEqual(assertDoubly(state), [5, 10, 20, 30, 40]);

  state = commitState(dllDeleteLast(state));
  assert.deepEqual(assertDoubly(state), [5, 10, 20, 30]);

  state = commitState(dllDeleteFirst(state));
  assert.deepEqual(assertDoubly(state), [10, 20, 30]);

  const backward = dllTraverseBackward(state);
  assert.deepEqual(backward.at(-1).aux.out, [30, 20, 10]);
  assert.equal(backward.at(-1).aux.direction, "backward");
  assert.equal(dllTraverseForward(state).at(-1).aux.direction, "forward");
});

test("doubly operations validate positions and empty lists", () => {
  const state = createList([1, 2, 3], { doubly: true });
  assert.equal(dllInsertAt(state, 9, 4).at(-1).error, true);
  assert.equal(dllDeleteAt(state, 3).at(-1).error, true);
  assert.equal(dllDeleteLast(createList([], { doubly: true })).at(-1).error, true);
  assert.equal(dllDeleteFirst(createList([], { doubly: true })).at(-1).error, true);

  const only = createList([7], { doubly: true });
  const emptied = commitState(dllDeleteLast(only));
  assert.deepEqual(emptied.nodes, []);
  assert.equal(emptied.head, null);
});

test("orderedNodes tolerates a stale head without looping", () => {
  const state = createList([1, 2, 3]);
  assert.deepEqual(orderedNodes(state.nodes, "missing"), []);
  assert.deepEqual(listValues(state), [1, 2, 3]);
});

/* ------------------------------ search traces ------------------------------ */

test("bubble sort trace sorts and counts real comparisons", () => {
  const trace = bubbleSortTrace([29, 10, 37, 5]);
  assert.deepEqual(trace.sorted, [5, 10, 29, 37]);
  assert.ok(trace.comparisons >= 5);
  assert.ok(trace.swaps >= 3);
  assert.equal(trace.steps.at(-1).phase, "done");
});

test("binary search needs three probes for 23 in the ten-element array", () => {
  const values = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
  const trace = binarySearchTrace(values, 23);
  assert.equal(trace.index, 5);
  assert.equal(trace.comparisons, 3);

  const missing = binarySearchTrace(values, 99);
  assert.equal(missing.index, -1);
  assert.equal(missing.steps.at(-1).phase, "missing");

  const linear = linearSearchTrace(values, 23);
  assert.equal(linear.index, 5);
  assert.equal(linear.comparisons, 6);
});

/* --------------------------------- parsing --------------------------------- */

test("input parsing rejects bad data instead of coercing it", () => {
  assert.deepEqual(parseIntegerList("1, 2,3"), { ok: true, values: [1, 2, 3] });
  assert.equal(parseIntegerList("1, x").ok, false);
  assert.equal(parseIntegerList("1.5").ok, false);
  assert.equal(parseIntegerList("", {}).ok, false);
  assert.equal(parseIntegerList("1 2 3 4", { maxItems: 3 }).ok, false);
  assert.equal(parseInteger("abc").ok, false);
  assert.equal(parseInteger("12", { max: 10 }).ok, false);
  assert.equal(parseTokenList("a bb c", { maxLength: 1 }).ok, false);
});
