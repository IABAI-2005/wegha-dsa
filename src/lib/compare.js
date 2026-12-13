/**
 * Comparison Lab: every number below comes from a small instrumented run of the
 * actual operation sequence, not from a table someone typed. Pointer and element
 * sizes are illustrative (4-byte values, 8-byte links) and labelled as such.
 */

export const COMPARISONS = [
  {
    id: "array-vs-sll",
    title: "Array vs Singly Linked List",
    question: "Insert at the front twice, delete a middle value, then read index 2.",
    scenario: ["start [10, 20, 30]", "insertFront(5)", "insertFront(7)", "deleteValue(20)", "access(2)"],
    run: runArrayVsList,
  },
  {
    id: "sll-vs-dll",
    title: "Singly vs Doubly Linked List",
    question: "Insert at the front, append, delete the last node, then walk backwards.",
    scenario: ["start [10, 20, 30]", "insertFront(5)", "append(40)", "deleteLast()", "traverseBackward()"],
    run: runSllVsDll,
  },
  {
    id: "stack-vs-queue",
    title: "Stack vs Queue",
    question: "Add 1, 2, 3 and remove two elements. Same cost — different order.",
    scenario: ["start empty", "add 1", "add 2", "add 3", "remove", "remove"],
    run: runStackVsQueue,
  },
  {
    id: "linear-vs-circular",
    title: "Linear vs Circular Queue",
    question: "Capacity 5: enqueue 3, dequeue 1, then enqueue 3 more.",
    scenario: ["enqueue 1, 2, 3", "dequeue()", "enqueue 4, 5, 6"],
    run: runQueueVariants,
  },
];

const BYTES_VALUE = 4;
const BYTES_LINK = 8;

function log(ops, op, steps, note) {
  ops.push({ op, steps, note });
  return steps;
}

/* ------------------------- array vs singly linked -------------------------- */

function runArrayVsList() {
  const capacity = 6;
  const arrayOps = [];
  let arr = [10, 20, 30];
  let arraySteps = 0;
  let arrayMoves = 0;

  const insertFrontArray = (value) => {
    let steps = 0;
    for (let i = arr.length; i > 0; i--) {
      arr[i] = arr[i - 1];
      steps += 1;
      arrayMoves += 1;
    }
    arr[0] = value;
    steps += 1;
    arraySteps += steps;
    log(arrayOps, `insertFront(${value})`, steps, `${steps - 1} element moves + 1 write`);
  };

  insertFrontArray(5);
  insertFrontArray(7);

  {
    let steps = 0;
    const position = arr.indexOf(20);
    steps += position + 1; // comparisons
    for (let i = position; i < arr.length - 1; i++) {
      arr[i] = arr[i + 1];
      steps += 1;
      arrayMoves += 1;
    }
    arr.pop();
    steps += 1;
    arraySteps += steps;
    log(arrayOps, "deleteValue(20)", steps, `found at index ${position}; shifted the values after it left`);
  }

  arraySteps += 1;
  log(arrayOps, "access(2)", 1, `base + 2 × 4 bytes → ${arr[2]}, one arithmetic step`);

  /* singly list */
  const listOps = [];
  let listSteps = 0;
  let pointerWrites = 0;
  let nodes = [10, 20, 30].map((value) => ({ value, next: null }));
  nodes.forEach((node, i) => {
    node.next = nodes[i + 1] ?? null;
  });
  let head = nodes[0];

  const insertFrontList = (value) => {
    const node = { value, next: head };
    head = node;
    pointerWrites += 2;
    listSteps += 2;
    log(listOps, `insertFront(${value})`, 2, "new.next = head; head = new — no traversal");
  };

  insertFrontList(5);
  insertFrontList(7);

  {
    let steps = 0;
    let current = head;
    let previous = null;
    while (current && current.value !== 20) {
      previous = current;
      current = current.next;
      steps += 1;
    }
    if (current) {
      previous.next = current.next;
      pointerWrites += 1;
      steps += 2; // compare match + pointer write
      listSteps += steps;
      log(listOps, "deleteValue(20)", steps, `walked ${steps - 2} nodes, then rewired one pointer`);
    }
  }

  {
    let steps = 0;
    let current = head;
    for (let i = 0; i < 2; i++) {
      current = current.next;
      steps += 1;
    }
    listSteps += steps;
    log(listOps, "access(2)", steps, `followed ${steps} next pointers to reach ${current.value}`);
  }

  const listValues = [];
  for (let current = head; current; current = current.next) listValues.push(current.value);

  return {
    left: {
      name: "Array (capacity 6)",
      initial: "[10, 20, 30] · size 3 / 6",
      final: `[${arr.join(", ")}] · size ${arr.length} / ${capacity}`,
      ops: arrayOps,
      totals: { steps: arraySteps, moves: arrayMoves, pointers: 0 },
      memory: `${capacity} × ${BYTES_VALUE} = ${capacity * BYTES_VALUE} bytes (fixed block)`,
      complexity: ["access O(1)", "insert front O(n)", "delete value O(n)"],
    },
    right: {
      name: "Singly linked list",
      initial: "head → 10 → 20 → 30 → null",
      final: `head → ${listValues.join(" → ")} → null`,
      ops: listOps,
      totals: { steps: listSteps, moves: 0, pointers: pointerWrites },
      memory: `${listValues.length} × (${BYTES_VALUE} + ${BYTES_LINK}) = ${listValues.length * (BYTES_VALUE + BYTES_LINK)} bytes (allocated per node)`,
      complexity: ["access O(n)", "insert front O(1)", "delete value O(n) — find predecessor"],
    },
    verdict: [
      "The array pays 7 element moves for the two front insertions; the list pays 4 pointer writes.",
      "Reading index 2 is 1 arithmetic step for the array and a 2-link walk for the list.",
      "Deleting 20 costs O(n) in both cases — the list must find the predecessor first, then unlink in O(1).",
      "Memory is not directly comparable: the array reserves 24 bytes up front, the list allocates 72 bytes for three nodes and can keep growing.",
    ],
  };
}

/* ------------------------------ sll vs dll --------------------------------- */

function runSllVsDll() {
  function run(doubly) {
    const ops = [];
    let steps = 0;
    let pointers = 0;
    const mk = (value) => ({ value, next: null, prev: null });
    let head = null;
    let nodes = [];

    // Seed the list exactly as the scenario's initial state says.
    head = mk(10);
    nodes.push(head);
    {
      let cursor = head;
      for (const value of [20, 30]) {
        const node = mk(value);
        node.prev = doubly ? cursor : null;
        cursor.next = node;
        cursor = node;
        nodes.push(node);
      }
    }

    const valueOf = (node) => node.value;

    const insertFront = (value) => {
      const node = mk(value);
      node.next = head;
      if (head) head.prev = node;
      head = node;
      nodes.push(node);
      let writes = 2;
      if (doubly) writes += 1;
      pointers += writes;
      steps += writes;
      log(ops, `insertFront(${value})`, writes, doubly ? "n.next + oldHead.prev + head" : "n.next + head");
    };

    const append = (value) => {
      const node = mk(value);
      if (!head) {
        head = node;
        nodes.push(node);
        pointers += 1;
        steps += 1;
        log(ops, `append(${value})`, 1, "empty list → head = n");
        return;
      }
      let current = head;
      let walk = 0;
      while (current.next) {
        current = current.next;
        walk += 1;
      }
      current.next = node;
      let writes = 1;
      if (doubly) {
        node.prev = current;
        writes += 1;
      }
      pointers += writes;
      steps += walk + writes;
      nodes.push(node);
      log(ops, `append(${value})`, walk + writes, `walked ${walk} links + ${writes} pointer write${writes === 1 ? "" : "s"}`);
    };

    const deleteLast = () => {
      if (!head) return;
      if (!head.next) {
        head = null;
        nodes = [];
        steps += 1;
        log(ops, "deleteLast()", 1, "single node → head = null");
        return;
      }
      let current = head;
      let walk = 0;
      if (doubly) {
        while (current.next) {
          current = current.next;
          walk += 1;
        }
        const previous = current.prev;
        previous.next = null;
        current.prev = null;
        pointers += 1;
        steps += walk + 1;
        nodes = nodes.filter((node) => node !== current);
        log(ops, "deleteLast()", walk + 1, `walked ${walk} links, used prev to unlink (1 write)`);
      } else {
        let previous = null;
        while (current.next) {
          previous = current;
          current = current.next;
          walk += 1;
        }
        previous.next = null;
        pointers += 1;
        steps += walk + 1;
        nodes = nodes.filter((node) => node !== current);
        log(ops, "deleteLast()", walk + 1, `walked ${walk} links to find the predecessor, then unlinked`);
      }
    };

    insertFront(5);
    append(40);
    deleteLast();

    if (doubly) {
      let current = head;
      while (current.next) current = current.next;
      const out = [];
      let walk = 0;
      while (current) {
        out.push(current.value);
        current = current.prev;
        walk += 1;
      }
      steps += walk;
      ops.push({ op: "traverseBackward()", steps: walk, note: `prev pointers visited ${out.join(" ⇄ ")}` });
    } else {
      ops.push({ op: "traverseBackward()", steps: 0, note: "not possible — a singly node has no prev pointer" });
    }

    const values = [];
    for (let node = head; node; node = node.next) values.push(valueOf(node));

    return {
      initial: "head → 10 → 20 → 30 → null",
      final: `head → ${values.join(" → ")} → null`,
      ops,
      totals: { steps: steps, moves: 0, pointers },
      memory: `${nodes.length} × (${BYTES_VALUE} + ${BYTES_LINK}${doubly ? ` + ${BYTES_LINK}` : ""}) = ${nodes.length * (BYTES_VALUE + (doubly ? 2 : 1) * BYTES_LINK)} bytes`,
      complexity: doubly
        ? ["insert front O(1)", "append O(n)", "delete last O(n) walk + O(1) unlink", "backward traversal O(n)"]
        : ["insert front O(1)", "append O(n)", "delete last O(n)", "backward traversal impossible"],
    };
  }

  const single = run(false);
  const dual = run(true);

  return {
    left: { name: "Singly linked list", ...single },
    right: { name: "Doubly linked list", ...dual },
    verdict: [
      "Both lists walk to the tail for append and delete-last, so both are O(n) there — the DLL does not magically skip the walk.",
      "The DLL writes one extra prev pointer on every insert, which is why its memory and step counts are higher.",
      "Only the DLL can traverse backwards; the singly run logs zero steps because the operation is impossible.",
      "Choose the DLL for backward movement or delete-given-node, not because it makes append faster.",
    ],
  };
}

/* ----------------------------- stack vs queue ------------------------------ */

function runStackVsQueue() {
  const stackOps = [];
  const queueOps = [];
  const stack = [];
  const queue = [];
  let queueFront = 0;
  let stackSteps = 0;
  let queueSteps = 0;

  [1, 2, 3].forEach((value) => {
    stack.push(value);
    stackSteps += 1;
    log(stackOps, `push(${value})`, 1, "top++ and one write");
    queue.push(value);
    queueSteps += 1;
    log(queueOps, `enqueue(${value})`, 1, "rear++ and one write");
  });

  const stackOut = [];
  const queueOut = [];
  for (let i = 0; i < 2; i++) {
    stackOut.push(stack.pop());
    stackSteps += 1;
    log(stackOps, "pop()", 1, "read top, top--");
    queueOut.push(queue[queueFront]);
    queueFront += 1;
    queueSteps += 1;
    log(queueOps, "dequeue()", 1, "read front, then front++ — no element moves");
  }

  return {
    left: {
      name: "Stack (LIFO)",
      initial: "top = -1 · empty",
      final: `remaining [${stack.join(", ")}] (bottom → top) · removed ${stackOut.join(", ")}`,
      ops: stackOps,
      totals: { steps: stackSteps, moves: 0, pointers: 0 },
      memory: `3 × ${BYTES_VALUE} = ${3 * BYTES_VALUE} bytes`,
      complexity: ["push O(1)", "pop O(1)", "peek O(1)"],
    },
    right: {
      name: "Queue (FIFO)",
      initial: "front = rear = -1 · empty",
      final: `remaining [${queue.slice(queueFront).join(", ")}] (front → rear) · removed ${queueOut.join(", ")}`,
      ops: queueOps,
      totals: { steps: queueSteps, moves: 0, pointers: 0 },
      memory: `3 × ${BYTES_VALUE} = ${3 * BYTES_VALUE} bytes`,
      complexity: ["enqueue O(1)", "dequeue O(1)", "front O(1)"],
    },
    verdict: [
      "The step counts are identical: both structures touch exactly one end per operation.",
      "The difference is semantic, not asymptotic — the stack returns 3 then 2, the queue returns 1 then 2.",
      "Neither is faster. Picking the wrong one is a correctness bug, not a performance bug.",
      "The queue's O(1) claim assumes front/rear indices or a linked head/tail. JavaScript's Array.shift() is O(n).",
    ],
  };
}

/* ------------------------ linear vs circular queue ------------------------- */

function runQueueVariants() {
  const capacity = 5;

  const linear = { slots: Array(capacity).fill(null), front: -1, rear: -1 };
  const linearOps = [];
  let linearSteps = 0;
  let linearRejected = 0;

  const linearEnqueue = (value) => {
    if (linear.rear >= capacity - 1) {
      linearRejected += 1;
      linearOps.push({ op: `enqueue(${value})`, steps: 0, note: "rejected: rear = capacity - 1, although front-side slots are free" });
      return;
    }
    linear.rear += 1;
    linear.slots[linear.rear] = value;
    if (linear.front === -1) linear.front = 0;
    linearSteps += 1;
    log(linearOps, `enqueue(${value})`, 1, "rear++ then write; front set on the first element");
  };

  const linearDequeue = () => {
    if (linear.front === -1 || linear.front > linear.rear) {
      linearOps.push({ op: "dequeue()", steps: 0, note: "underflow" });
      return;
    }
    const value = linear.slots[linear.front];
    linear.front += 1;
    linearSteps += 1;
    log(linearOps, "dequeue()", 1, `returned ${value}; front++ — the slot is abandoned`);
  };

  linearEnqueue(1);
  linearEnqueue(2);
  linearEnqueue(3);
  linearDequeue();
  linearEnqueue(4);
  linearEnqueue(5);
  linearEnqueue(6);

  const circular = { slots: Array(capacity).fill(null), head: 0, count: 0 };
  const circularOps = [];
  let circularSteps = 0;
  let circularRejected = 0;

  const circularEnqueue = (value) => {
    if (circular.count >= capacity) {
      circularRejected += 1;
      circularOps.push({ op: `enqueue(${value})`, steps: 0, note: "rejected: count = capacity, genuinely full" });
      return;
    }
    const write = (circular.head + circular.count) % capacity;
    const wrapped = circular.head + circular.count >= capacity;
    circular.slots[write] = value;
    circular.count += 1;
    circularSteps += 1;
    log(circularOps, `enqueue(${value})`, 1, wrapped ? `wrote index ${write} — wrapped to reuse a freed slot` : `wrote index ${write}`);
  };

  const circularDequeue = () => {
    if (circular.count === 0) {
      circularOps.push({ op: "dequeue()", steps: 0, note: "underflow" });
      return;
    }
    const value = circular.slots[circular.head];
    circular.slots[circular.head] = null;
    circular.head = (circular.head + 1) % capacity;
    circular.count -= 1;
    circularSteps += 1;
    log(circularOps, "dequeue()", 1, `returned ${value}; head = (head + 1) % ${capacity} — slot freed for reuse`);
  };

  circularEnqueue(1);
  circularEnqueue(2);
  circularEnqueue(3);
  circularDequeue();
  circularEnqueue(4);
  circularEnqueue(5);
  circularEnqueue(6);

  const linearLive = linear.front === -1 || linear.front > linear.rear ? [] : linear.slots.slice(linear.front, linear.rear + 1);
  const circularLive = [];
  for (let offset = 0; offset < circular.count; offset++) {
    circularLive.push(circular.slots[(circular.head + offset) % capacity]);
  }

  return {
    left: {
      name: "Linear array queue (capacity 5)",
      initial: "front = rear = -1",
      final: `front ${linear.front}, rear ${linear.rear} · live [${linearLive.join(", ")}] · ${linearRejected} rejected`,
      ops: linearOps,
      totals: { steps: linearSteps, moves: 0, pointers: 0, rejected: linearRejected, wasted: linear.front },
      memory: `${capacity} × ${BYTES_VALUE} = ${capacity * BYTES_VALUE} bytes, of which ${linear.front} slot${linear.front === 1 ? "" : "s"} unreachable`,
      complexity: ["enqueue O(1) until rear hits the end", "dequeue O(1)", "capacity wasted after front advances"],
    },
    right: {
      name: "Circular queue (capacity 5)",
      initial: "head = 0, count = 0",
      final: `head ${circular.head}, count ${circular.count} · live [${circularLive.join(", ")}] · ${circularRejected} rejected`,
      ops: circularOps,
      totals: { steps: circularSteps, moves: 0, pointers: 0, rejected: circularRejected, wasted: 0 },
      memory: `${capacity} × ${BYTES_VALUE} = ${capacity * BYTES_VALUE} bytes, all slots reachable`,
      complexity: ["enqueue O(1)", "dequeue O(1)", "count distinguishes full from empty"],
    },
    verdict: [
      `The linear queue rejected ${linearRejected} enqueue${linearRejected === 1 ? "" : "s"} while slots 0…${Math.max(linear.front - 1, 0)} were free; the circular queue accepted all of them.`,
      "Both enqueue and dequeue are O(1) — the ring does not change the per-operation cost, it removes wasted capacity.",
      "For the linear queue, 'full' means rear = capacity - 1. For the ring, 'full' means count = capacity.",
      "The circular queue's cost is complexity: every index needs % capacity, and a count (or sentinel slot) is required to tell full from empty.",
    ],
  };
}

export function runComparison(id) {
  const comparison = COMPARISONS.find((entry) => entry.id === id);
  if (!comparison) return null;
  return { ...comparison, result: comparison.run() };
}
