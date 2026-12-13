import { F, uid } from "../frames.js";

/** Queue — linear array implementation (front / rear) and circular variant. */

export const QUEUE_CAPACITY = 8;
export const QUEUE_BASE_ADDRESS = 0x3a00;
export const QUEUE_ELEMENT_BYTES = 4;

export const QUEUE_CODE = [
  "enqueue(value):                   // add at the rear",
  "  if rear == capacity - 1:        // no space at the end",
  '      error "queue is full"',
  "  rear++",
  "  arr[rear] = value",
  "  if front == -1: front = 0       // first element",
  "",
  "dequeue():                        // remove from the front",
  "  if front == -1 or front > rear:",
  '      error "queue underflow"',
  "  removed = arr[front]",
  "  front++                         // nothing shifts!",
  "  return removed",
  "",
  "mergeQueues(q1, q2):              // section example",
  "  while not q1.isEmpty(): result.enqueue(q1.dequeue())",
  "  while not q2.isEmpty(): result.enqueue(q2.dequeue())",
];

const LINE = {
  enqFull: 2,
  enqRear: 3,
  enqWrite: 4,
  enqFront: 5,
  deqEmpty: 8,
  deqRead: 10,
  deqFront: 11,
  merge: 15,
};

const copySlots = (slots) => slots.map((slot) => (slot ? { ...slot } : null));

function snap(slots, front, rear, message, options = {}) {
  return F({ slots: copySlots(slots), front, rear }, message, options);
}

function takeValues(slots, front, rear) {
  const values = [];
  for (let i = front; i <= rear; i++) values.push(slots[i]?.value);
  return values;
}

export function createQueue(values, capacity = QUEUE_CAPACITY) {
  const slots = Array.from({ length: capacity }, () => null);
  const seeded = values.slice(0, capacity);
  seeded.forEach((value, i) => {
    slots[i] = { key: uid(), value };
  });
  return seeded.length === 0 ? { slots, front: -1, rear: -1 } : { slots, front: 0, rear: seeded.length - 1 };
}

export function enqueue(slots, front, rear, value, capacity = QUEUE_CAPACITY) {
  if (rear >= capacity - 1) {
    return [
      snap(
        slots,
        front,
        rear,
        `rear = ${rear} = capacity - 1 → enqueue rejected: "queue is full". The front slots are abandoned, not reused — that is exactly the flaw a circular queue fixes.`,
        { codeLine: LINE.enqFull, error: true }
      ),
    ];
  }

  const frames = [
    snap(slots, front, rear, `enqueue(${value}) — new elements always enter at the rear.`, { codeLine: LINE.enqRear }),
    snap(slots, front, rear + 1, `rear = rear + 1 → ${rear + 1}.`, { pointers: { rearAt: rear + 1 }, codeLine: LINE.enqRear }),
  ];

  const cell = { key: uid(), value };
  const next = copySlots(slots);
  next[rear + 1] = cell;
  const newFront = front === -1 ? 0 : front;
  frames.push(
    snap(next, newFront, rear + 1, `arr[${rear + 1}] = ${value}${front === -1 ? ", and front becomes 0 — the first element arrived." : "."}`, {
      highlights: { [cell.key]: "target" },
      pointers: { rearAt: rear + 1, frontAt: newFront },
      aux: { enqueued: value },
      codeLine: LINE.enqWrite,
    })
  );
  frames.push(snap(next, newFront, rear + 1, "Enqueue is O(1) — the index moves, no element moves.", { aux: { enqueued: value } }));
  return frames;
}

export function dequeue(slots, front, rear) {
  if (front === -1 || front > rear) {
    return [
      snap(slots, front, rear, `front = ${front}, rear = ${rear} → the queue is empty. "Queue underflow".`, {
        codeLine: LINE.deqEmpty,
        error: true,
      }),
    ];
  }

  const cell = slots[front];
  const frames = [
    snap(slots, front, rear, "dequeue() — elements leave from the front (FIFO).", { codeLine: LINE.deqRead }),
    snap(slots, front, rear, `Read arr[${front}] = ${cell.value} — the element that has waited the longest.`, {
      highlights: { [cell.key]: "warn" },
      pointers: { frontAt: front, rearAt: rear },
      codeLine: LINE.deqRead,
    }),
  ];

  const next = copySlots(slots);
  next[front] = { key: cell.key, value: cell.value, consumed: true };
  frames.push(
    snap(next, front + 1, rear, `front = front + 1 → ${front + 1}. Nothing shifted — the slot is simply abandoned.`, {
      pointers: { frontAt: front + 1, rearAt: rear },
      aux: { dequeued: cell.value },
      codeLine: LINE.deqFront,
    })
  );
  frames.push(
    snap(next, front + 1, rear, "Dequeue is O(1) — that is the whole reason for tracking front/rear instead of shifting.", {
      aux: { dequeued: cell.value },
    })
  );
  return frames;
}

export function display(slots, front, rear) {
  if (front === -1 || front > rear) return [snap(slots, front, rear, "The queue is empty.", { error: true })];

  const frames = [snap(slots, front, rear, "Display — walk from front to rear, the order elements will leave.", { aux: { out: [] } })];
  const out = [];
  for (let i = front; i <= rear; i++) {
    out.push(slots[i].value);
    frames.push(
      snap(slots, front, rear, `arr[${i}] = ${slots[i].value}`, {
        highlights: { [slots[i].key]: "active" },
        pointers: { frontAt: front, rearAt: rear, walk: i },
        aux: { out: [...out] },
      })
    );
  }
  frames.push(snap(slots, front, rear, `Front → rear: ${out.join(" · ")}`, { aux: { out } }));
  return frames;
}

export function mergeQueues(slots, front, rear, otherValues = []) {
  if (front === -1 || front > rear) {
    return [snap(slots, front, rear, "queue1 is empty — there is nothing to merge.", { error: true })];
  }

  const firstQueue = takeValues(slots, front, rear);
  const result = [];
  const frames = [
    snap(slots, front, rear, `mergeQueues(q1, q2) — dequeue every element of q1, then q2, enqueuing each into the result.`, {
      aux: { merging: true, q2: otherValues, result: [] },
      codeLine: LINE.merge,
    }),
  ];

  firstQueue.forEach((value, offset) => {
    result.push(value);
    frames.push(
      snap(slots, front + offset, rear, `q1.dequeue() → ${value} — enqueue it into the result.`, {
        highlights: { [slots[front + offset].key]: "active" },
        pointers: { frontAt: front + offset, rearAt: rear },
        aux: { merging: true, q2: otherValues, result: [...result] },
        codeLine: LINE.merge,
      })
    );
  });

  otherValues.forEach((value) => {
    result.push(value);
    frames.push(
      snap(slots, front + firstQueue.length, rear, `q2.dequeue() → ${value} — appended after q1's elements, preserving each queue's order.`, {
        aux: { merging: true, q2: otherValues, result: [...result] },
        codeLine: LINE.merge,
      })
    );
  });

  frames.push(
    snap(slots, front, rear, `Merged queue: ${result.join(" · ")}. Every element moves exactly once → O(n + m).`, {
      aux: { merging: true, q2: otherValues, result: [...result] },
      codeLine: LINE.merge,
    })
  );
  return frames;
}

/* -------------------------------------------------------------------------- */
/*                              circular queue                                */
/* -------------------------------------------------------------------------- */

export const CIRCULAR_CAPACITY = 8;

export const CIRCULAR_CODE = [
  "enqueue(value):",
  "  if count == capacity: error \"queue is full\"",
  "  write = (head + count) % capacity    // wrap around",
  "  arr[write] = value",
  "  count++",
  "",
  "dequeue():",
  "  if count == 0: error \"queue underflow\"",
  "  removed = arr[head]",
  "  arr[head] = EMPTY",
  "  head = (head + 1) % capacity         // wrap around",
  "  count--",
  "  return removed",
  "",
  "// tail = (head + count - 1) % capacity",
];

const CIRCULAR_LINE = {
  enqFull: 1,
  enqIndex: 2,
  enqWrite: 3,
  enqCount: 4,
  deqEmpty: 7,
  deqRead: 8,
  deqClear: 9,
  deqHead: 10,
  deqCount: 11,
};

function circSnap(slots, head, count, message, options = {}) {
  return F({ slots: copySlots(slots), head, count, capacity: slots.length }, message, options);
}

export function tailIndex(head, count, capacity) {
  return count === 0 ? -1 : (head + count - 1) % capacity;
}

export function createCircularQueue(values, capacity = CIRCULAR_CAPACITY) {
  const slots = Array.from({ length: capacity }, () => null);
  const seeded = values.slice(0, capacity);
  seeded.forEach((value, i) => {
    slots[i] = { key: uid(), value };
  });
  return { slots, head: seeded.length === 0 ? 0 : 0, count: seeded.length, capacity };
}

export function circularEnqueue(slots, head, count, value, capacity = slots.length) {
  if (count >= capacity) {
    return [
      circSnap(slots, head, count, `count = ${count} = capacity ${capacity} → "queue is full". Note that full and empty must be distinguished by count, not by head == tail.`, {
        codeLine: CIRCULAR_LINE.enqFull,
        error: true,
      }),
    ];
  }

  const writeIndex = (head + count) % capacity;
  const wrapped = head + count >= capacity;
  const tail = tailIndex(head, count, capacity);

  const frames = [
    circSnap(slots, head, count, `enqueue(${value}) — head = ${head}, count = ${count}, tail = ${tail < 0 ? "∅" : tail}.`, {
      pointers: { headAt: head, tailAt: tail },
      codeLine: CIRCULAR_LINE.enqFull,
    }),
    circSnap(slots, head, count, `write = (head + count) mod capacity = (${head} + ${count}) mod ${capacity} = ${writeIndex}${wrapped ? " — the index wrapped back to the start." : "."}`, {
      pointers: { headAt: head, tailAt: tail, writeAt: writeIndex },
      aux: { writeIndex, wrapped },
      codeLine: CIRCULAR_LINE.enqIndex,
    }),
  ];

  const cell = { key: uid(), value };
  const next = copySlots(slots);
  next[writeIndex] = cell;
  frames.push(
    circSnap(next, head, count + 1, `arr[${writeIndex}] = ${value}; count becomes ${count + 1}.${wrapped ? " A slot freed by an earlier dequeue is being reused." : ""}`, {
      highlights: { [cell.key]: "target" },
      pointers: { headAt: head, tailAt: writeIndex, writeAt: writeIndex },
      aux: { enqueued: value },
      codeLine: CIRCULAR_LINE.enqWrite,
    })
  );
  frames.push(
    circSnap(next, head, count + 1, "Enqueue is O(1) — and unlike the linear queue, no capacity is ever wasted.", {
      aux: { enqueued: value },
      codeLine: CIRCULAR_LINE.enqCount,
    })
  );
  return frames;
}

export function circularDequeue(slots, head, count, capacity = slots.length) {
  if (count === 0) {
    return [circSnap(slots, head, count, `count = 0 → the queue is empty. "Queue underflow".`, { codeLine: CIRCULAR_LINE.deqEmpty, error: true })];
  }

  const cell = slots[head];
  const nextHead = (head + 1) % capacity;
  const wrapped = head + 1 >= capacity;
  const tail = tailIndex(head, count, capacity);

  const frames = [
    circSnap(slots, head, count, `dequeue() — the head slot (${head}) holds the oldest element.`, {
      pointers: { headAt: head, tailAt: tail },
      codeLine: CIRCULAR_LINE.deqRead,
    }),
    circSnap(slots, head, count, `Read arr[${head}] = ${cell.value}.`, {
      highlights: { [cell.key]: "warn" },
      pointers: { headAt: head, tailAt: tail },
      codeLine: CIRCULAR_LINE.deqRead,
    }),
  ];

  const cleared = copySlots(slots);
  cleared[head] = null;
  frames.push(
    circSnap(cleared, head, count, `Clear arr[${head}] — then head = (${head} + 1) mod ${capacity} = ${nextHead}${wrapped ? " (wrapped to 0)." : "."}`, {
      pointers: { headAt: nextHead, tailAt: tail },
      aux: { dequeued: cell.value },
      codeLine: CIRCULAR_LINE.deqHead,
    })
  );
  frames.push(
    circSnap(cleared, nextHead, count - 1, `count = ${count - 1}. The freed slot at index ${head} will be reused by a future enqueue.`, {
      pointers: { headAt: nextHead, tailAt: tailIndex(nextHead, count - 1, capacity) },
      aux: { dequeued: cell.value },
      codeLine: CIRCULAR_LINE.deqCount,
    })
  );
  return frames;
}

export function circularDisplay(slots, head, count, capacity = slots.length) {
  if (count === 0) return [circSnap(slots, head, count, "The circular queue is empty.", { error: true })];

  const frames = [circSnap(slots, head, count, "Display — follow head forward for `count` slots, wrapping at the end.", { aux: { out: [] } })];
  const out = [];
  for (let offset = 0; offset < count; offset++) {
    const index = (head + offset) % capacity;
    out.push(slots[index].value);
    frames.push(
      circSnap(slots, head, count, `arr[${index}] = ${slots[index].value} (position ${offset} from head).`, {
        highlights: { [slots[index].key]: "active" },
        pointers: { headAt: head, tailAt: tailIndex(head, count, capacity), walk: index },
        aux: { out: [...out] },
      })
    );
  }
  frames.push(
    circSnap(slots, head, count, `Logical order: ${out.join(" · ")} — physical order differs once head wraps.`, {
      pointers: { headAt: head, tailAt: tailIndex(head, count, capacity) },
      aux: { out },
    })
  );
  return frames;
}
