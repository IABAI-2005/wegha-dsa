import { F, uid } from "../frames.js";

/** Stack — array implementation with a `top` index (Lecture 5 / Section 5). */

export const STACK_CAPACITY = 6;

export const STACK_CODE = [
  "push(value):",
  "  if isFull():                    // top == capacity - 1",
  '      error "stack overflow"',
  "  top = top + 1",
  "  stackArray[top] = value",
  "",
  "pop():",
  "  if isEmpty():                   // top == -1",
  '      error "stack underflow"',
  "  value = stackArray[top]",
  "  top = top - 1",
  "  return value",
  "",
  "peek():",
  "  if isEmpty(): return null",
  "  return stackArray[top]      // look, never remove",
  "",
  "// reverse a string with a stack",
  "for each ch in word: push(ch)",
  "while not isEmpty(): output += pop()",
];

const LINE = {
  pushFull: 2,
  pushTop: 3,
  pushWrite: 4,
  popEmpty: 8,
  popRead: 9,
  popTop: 10,
  peekEmpty: 14,
  peekRead: 15,
  reversePush: 18,
  reversePop: 19,
};

const copyCells = (cells) => cells.map((cell) => (cell ? { ...cell } : null));

function snap(cells, top, message, options = {}) {
  return F({ cells: copyCells(cells), top }, message, options);
}

export function createStack(values, capacity = STACK_CAPACITY) {
  const cells = Array.from({ length: capacity }, () => null);
  const seeded = values.slice(0, capacity);
  seeded.forEach((value, i) => {
    cells[i] = { key: uid(), value };
  });
  return { cells, top: seeded.length - 1 };
}

export function push(cells, top, value, capacity = STACK_CAPACITY) {
  if (top >= capacity - 1) {
    return [
      snap(
        cells,
        top,
        `top = ${top} = capacity - 1 → isFull() is true. Push rejected: "stack overflow — cannot push ${value}".`,
        { codeLine: LINE.pushFull, error: true }
      ),
    ];
  }

  const frames = [
    snap(cells, top, `push(${value}) — check isFull(): top = ${top} < ${capacity - 1}, there is room.`, { codeLine: LINE.pushTop }),
    snap(cells, top + 1, `top = top + 1 → ${top + 1}. The index moves before anything is written.`, {
      pointers: { topIndex: top + 1 },
      codeLine: LINE.pushTop,
    }),
  ];

  const cell = { key: uid(), value };
  const next = copyCells(cells);
  next[top + 1] = cell;
  frames.push(
    snap(next, top + 1, `stackArray[${top + 1}] = ${value} — it now sits on top of everything else (LIFO).`, {
      highlights: { [cell.key]: "target" },
      pointers: { topIndex: top + 1 },
      aux: { pushed: value },
      codeLine: LINE.pushWrite,
    })
  );
  frames.push(snap(next, top + 1, `Push is O(1) — no existing element ever moves.`, { aux: { pushed: value } }));
  return frames;
}

export function pop(cells, top) {
  if (top < 0) {
    return [
      snap(cells, top, `top = -1 → isEmpty() is true. "Stack underflow" — there is nothing to pop.`, {
        codeLine: LINE.popEmpty,
        error: true,
      }),
    ];
  }

  const cell = cells[top];
  const frames = [
    snap(cells, top, `pop() — check isEmpty(): top = ${top} ≥ 0, the stack has elements.`, { codeLine: LINE.popEmpty }),
    snap(cells, top, `Read stackArray[${top}] = ${cell.value} — the most recently pushed value comes out first.`, {
      highlights: { [cell.key]: "warn" },
      pointers: { topIndex: top },
      codeLine: LINE.popRead,
    }),
  ];

  const next = copyCells(cells);
  next[top] = null;
  frames.push(
    snap(next, top - 1, `Return ${cell.value}, then top = top - 1 → ${top - 1}. O(1).`, {
      pointers: { topIndex: top - 1 },
      aux: { popped: cell.value },
      codeLine: LINE.popTop,
    })
  );
  return frames;
}

export function peek(cells, top) {
  if (top < 0) return [snap(cells, top, `Stack is empty — peek returns null and changes nothing.`, { codeLine: LINE.peekEmpty, error: true })];
  const cell = cells[top];
  return [
    snap(cells, top, `peek() → stackArray[${top}] = ${cell.value}. The element stays on the stack.`, {
      highlights: { [cell.key]: "target" },
      pointers: { topIndex: top },
      aux: { peeked: cell.value },
      codeLine: LINE.peekRead,
    }),
  ];
}

export function display(cells, top) {
  if (top < 0) return [snap(cells, top, "The stack is empty — nothing to display.", { error: true })];

  const frames = [snap(cells, top, "Display — walk down from top to bottom, the order pop would return.", { aux: { out: [] } })];
  const out = [];
  for (let i = top; i >= 0; i--) {
    out.push(cells[i].value);
    frames.push(
      snap(cells, top, `stackArray[${i}] = ${cells[i].value}`, {
        highlights: { [cells[i].key]: "active" },
        pointers: { walkIndex: i },
        aux: { out: [...out] },
      })
    );
  }
  frames.push(snap(cells, top, `Top → bottom: ${out.join(" · ")}. The bottom element was pushed first and will leave last.`, { aux: { out } }));
  return frames;
}

export function reverseString(cells, top, word, capacity = STACK_CAPACITY) {
  const chars = String(word).split("").slice(0, capacity);
  const frames = [
    snap(cells, top, `Reverse "${word}" — phase 1 pushes every character onto the stack.`, {
      aux: { revOut: "", phase: "push" },
      codeLine: LINE.reversePush,
    }),
  ];

  let work = copyCells(cells);
  let workTop = top;
  for (const char of chars) {
    if (workTop >= capacity - 1) {
      frames.push(
        snap(work, workTop, `Stack is full — only the first ${capacity} characters fit.`, {
          aux: { revOut: "", phase: "push" },
          codeLine: LINE.reversePush,
          error: true,
        })
      );
      return frames;
    }
    const cell = { key: uid(), value: char };
    work = copyCells(work);
    work[workTop + 1] = cell;
    workTop += 1;
    frames.push(
      snap(work, workTop, `push('${char}') → top = ${workTop}.`, {
        highlights: { [cell.key]: "target" },
        pointers: { topIndex: workTop },
        aux: { revOut: "", phase: "push" },
        codeLine: LINE.reversePush,
      })
    );
  }

  let output = "";
  for (let i = workTop; i > top && i >= 0; i--) {
    const cell = work[i];
    output += cell.value;
    frames.push(
      snap(work, workTop, `pop() → '${cell.value}'. The last character pushed is the first one out.`, {
        highlights: { [cell.key]: "warn" },
        pointers: { topIndex: workTop },
        aux: { revOut: output, phase: "pop" },
        codeLine: LINE.reversePop,
      })
    );
    const next = copyCells(work);
    next[workTop] = null;
    work = next;
    workTop -= 1;
    frames.push(
      snap(work, workTop, `Output so far: "${output}".`, {
        aux: { revOut: output, phase: "pop" },
        codeLine: LINE.reversePop,
      })
    );
  }

  frames.push(
    snap(work, workTop, `Reversed: "${output}" — same stack, opposite order.`, {
      aux: { revOut: output, phase: "done", original: String(word) },
      codeLine: LINE.reversePop,
    })
  );
  return frames;
}
