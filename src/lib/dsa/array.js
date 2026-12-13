import { F, uid } from "../frames.js";

/**
 * Array (static, contiguous) — Lecture 3.
 * `cells` always has exactly `capacity` slots; `size` marks the live region.
 * Every operation returns frames whose final state is the committed result.
 */

export const ARRAY_CAPACITY = 9;
export const ARRAY_BASE_ADDRESS = 0x1a40;
export const ARRAY_ELEMENT_BYTES = 4;

export const ARRAY_CODE = [
  "// ── insert at position p ──",
  "if isFull() or p < 0 or p > size: error",
  "for (i = size - 1; i >= p; i--)",
  "    arr[i + 1] = arr[i]        // shift right",
  "arr[p] = value;  size++",
  "",
  "// ── delete at position p ──",
  "if p < 0 or p >= size: error",
  "removed = arr[p]",
  "for (i = p; i < size - 1; i++)",
  "    arr[i] = arr[i + 1]        // shift left",
  "size--",
  "",
  "// ── linear search ──",
  "for (i = 0; i < size; i++)",
  "    if (arr[i] == target) return i",
  "return -1",
  "",
  "// ── traverse · max · min · sum ──",
  "for (i = 0; i < size; i++) visit(arr[i])",
  "",
  "// ── bubble sort ──",
  "for (pass = 0; pass < size - 1; pass++)",
  "    for (i = 0; i < size - 1 - pass; i++)",
  "        if (arr[i] > arr[i + 1]) swap(arr[i], arr[i + 1])",
  "",
  "// ── merge two arrays ──",
  "for each x in a: result[k++] = x",
  "for each x in b: result[k++] = x",
];

const LINE = {
  insertBounds: 1,
  shiftRight: 3,
  place: 4,
  sizeUp: 4,
  deleteBounds: 7,
  deleteTarget: 8,
  shiftLeft: 10,
  sizeDown: 11,
  searchLoop: 14,
  searchHit: 15,
  searchMiss: 16,
  visit: 19,
  sortOuter: 22,
  sortCompare: 23,
  sortSwap: 24,
  merge: 27,
};

const copyCells = (cells) => cells.map((cell) => (cell ? { ...cell } : null));

function snap(cells, size, message, options = {}) {
  return F({ cells: copyCells(cells), size }, message, options);
}

export function createArray(values, capacity = ARRAY_CAPACITY) {
  const cells = Array.from({ length: capacity }, () => null);
  values.slice(0, capacity).forEach((value, i) => {
    cells[i] = { key: uid(), value };
  });
  return { cells, size: Math.min(values.length, capacity) };
}

export function emptyArray(capacity = ARRAY_CAPACITY) {
  return { cells: Array.from({ length: capacity }, () => null), size: 0 };
}

/** Insert `value` at `position`, shifting everything from there right. */
export function insertAt(cells, size, position, value, capacity = ARRAY_CAPACITY) {
  if (!Number.isInteger(position) || position < 0 || position > size) {
    return [snap(cells, size, `Index ${position} is out of bounds — valid positions are 0…${size}.`, { error: true })];
  }
  if (size >= capacity) {
    return [
      snap(
        cells,
        size,
        `The array is full (capacity = ${capacity}). An array reserves its memory up front, so there is no slot ${position} to open.`,
        { error: true }
      ),
    ];
  }

  const frames = [
    snap(cells, size, `insert(${value}, ${position}) — bounds check passes: 0 ≤ ${position} ≤ ${size}.`, { codeLine: LINE.insertBounds }),
  ];

  const work = copyCells(cells);
  for (let i = size - 1; i >= position; i--) {
    const moving = work[i];
    work[i + 1] = moving;
    work[i] = null;
    frames.push(
      snap(work, size, `Shift arr[${i}] = ${moving.value} → arr[${i + 1}] to open a free slot at index ${position}.`, {
        highlights: { [moving.key]: "active" },
        pointers: { shiftTo: i + 1 },
        aux: { movedFrom: i, movedTo: i + 1 },
        codeLine: LINE.shiftRight,
      })
    );
  }

  const fresh = { key: uid(), value };
  work[position] = fresh;
  frames.push(
    snap(work, size + 1, `Place ${value} at index ${position}. size becomes ${size + 1}.`, {
      highlights: { [fresh.key]: "target" },
      pointers: { insertAt: position },
      aux: { inserted: position },
      codeLine: LINE.place,
    })
  );
  frames.push(
    snap(work, size + 1, `Insertion is O(n): worst case every element after the position had to move.`, {
      highlights: { [fresh.key]: "target" },
      codeLine: LINE.sizeUp,
    })
  );
  return frames;
}

export function deleteAt(cells, size, position) {
  if (!Number.isInteger(position) || position < 0 || position >= size) {
    return [
      snap(cells, size, `Index ${position} is out of bounds — valid indices are 0…${Math.max(size - 1, 0)}.`, { error: true }),
    ];
  }

  const target = cells[position];
  const frames = [
    snap(cells, size, `delete(${position}) — read arr[${position}] = ${target.value}.`, {
      highlights: { [target.key]: "warn" },
      pointers: { deleteAt: position },
      codeLine: LINE.deleteTarget,
    }),
    snap(cells, size, `Removing ${target.value} leaves a hole; every later element must shift left to keep the block contiguous.`, {
      highlights: { [target.key]: "danger" },
      codeLine: LINE.deleteTarget,
    }),
  ];

  const work = copyCells(cells);
  for (let i = position; i < size - 1; i++) {
    const moving = work[i + 1];
    work[i] = moving;
    work[i + 1] = null;
    frames.push(
      snap(work, size, `Shift arr[${i + 1}] = ${moving.value} → arr[${i}].`, {
        highlights: { [moving.key]: "active" },
        pointers: { shiftTo: i },
        aux: { movedFrom: i + 1, movedTo: i },
        codeLine: LINE.shiftLeft,
      })
    );
  }
  frames.push(
    snap(work, size - 1, `size becomes ${size - 1}. Deletion costs O(n) for the same reason insertion does.`, {
      aux: { removed: target.value },
      codeLine: LINE.sizeDown,
    })
  );
  return frames;
}

export function linearSearch(cells, size, target) {
  const frames = [snap(cells, size, `Linear search — probe index 0 and walk right looking for ${target}.`, { codeLine: LINE.searchLoop })];
  for (let i = 0; i < size; i++) {
    const hit = cells[i].value === target;
    frames.push(
      snap(
        cells,
        size,
        hit
          ? `arr[${i}] = ${target} — found after ${i + 1} comparison${i === 0 ? "" : "s"}.`
          : `arr[${i}] = ${cells[i].value} ≠ ${target} — keep scanning.`,
        {
          highlights: { [cells[i].key]: hit ? "target" : "active" },
          pointers: { probe: i },
          aux: { probe: i, comparisons: i + 1, found: hit ? i : undefined },
          codeLine: hit ? LINE.searchHit : LINE.searchLoop,
        }
      )
    );
    if (hit) return frames;
  }
  frames.push(
    snap(cells, size, `Scanned all ${size} elements without finding ${target} → return -1. Worst case O(n).`, {
      aux: { comparisons: size, found: -1 },
      codeLine: LINE.searchMiss,
      error: true,
    })
  );
  return frames;
}

export function traverse(cells, size) {
  const frames = [snap(cells, size, `Traversal — visit every element once, index 0 → ${size - 1}.`, { aux: { runningSum: 0, visited: 0 }, codeLine: LINE.visit })];
  let sum = 0;
  for (let i = 0; i < size; i++) {
    sum += cells[i].value;
    frames.push(
      snap(cells, size, `Visit arr[${i}] = ${cells[i].value}. Running total = ${sum}.`, {
        highlights: { [cells[i].key]: "active" },
        pointers: { probe: i },
        aux: { runningSum: sum, visited: i + 1 },
        codeLine: LINE.visit,
      })
    );
  }
  frames.push(
    snap(cells, size, `Traversal complete — ${size} elements visited, total = ${sum}. O(n).`, {
      aux: { runningSum: sum, visited: size },
      codeLine: LINE.visit,
    })
  );
  return frames;
}

export function statistic(cells, size, mode) {
  if (size === 0) return [snap(cells, 0, "The array is empty — there is nothing to inspect.", { error: true })];

  const label = mode === "max" ? "maximum" : mode === "min" ? "minimum" : "sum";
  const isSum = mode === "sum";
  let best = cells[0].value;
  let bestIndex = 0;

  const frames = [
    snap(cells, size, isSum ? `Sum — start at 0 and add every element.` : `Find the ${label} — seed it with arr[0] = ${best}, then scan the rest.`, {
      highlights: { [cells[0].key]: "active" },
      aux: { best: isSum ? 0 : best, bestIndex },
      codeLine: LINE.visit,
    }),
  ];

  if (isSum) best = 0;
  for (let i = 0; i < size; i++) {
    const value = cells[i].value;
    const previousBest = best;
    const improves = isSum || (mode === "max" ? value > best : value < best);
    if (isSum) best += value;
    else if (improves) {
      best = value;
      bestIndex = i;
    }
    frames.push(
      snap(
        cells,
        size,
        isSum
          ? `Add arr[${i}] = ${value} → running sum = ${best}.`
          : improves
          ? `arr[${i}] = ${value} beats the current ${label} (${previousBest}) → new ${label} = ${best}.`
          : `arr[${i}] = ${value} does not beat the current ${label} (${best}).`,
        {
          highlights: improves ? { [cells[i].key]: "target" } : { [cells[i].key]: "active" },
          pointers: { probe: i },
          aux: { best, bestIndex },
          codeLine: LINE.visit,
        }
      )
    );
  }

  frames.push(
    snap(cells, size, isSum ? `Sum = ${best}. One pass, O(n).` : `${label[0].toUpperCase() + label.slice(1)} = ${best} at index ${bestIndex}. One pass, O(n).`, {
      highlights: isSum ? {} : { [cells[bestIndex].key]: "target" },
      aux: { best, bestIndex },
      codeLine: LINE.visit,
    })
  );
  return frames;
}

export function bubbleSort(cells, size) {
  const work = copyCells(cells);
  const sorted = new Set();
  const frames = [
    snap(work, size, "Bubble sort — compare neighbours and swap when out of order; the large values bubble to the end. O(n²).", {
      aux: { sorted: [] },
      codeLine: LINE.sortOuter,
    }),
  ];

  for (let pass = 0; pass < size - 1; pass++) {
    let swapped = false;
    for (let i = 0; i < size - 1 - pass; i++) {
      const left = work[i].value;
      const right = work[i + 1].value;
      frames.push(
        snap(work, size, `Compare arr[${i}] = ${left} with arr[${i + 1}] = ${right}.`, {
          highlights: { [work[i].key]: "active", [work[i + 1].key]: "active" },
          pointers: { compare: i },
          aux: { sorted: [...sorted] },
          codeLine: LINE.sortCompare,
        })
      );
      if (left > right) {
        [work[i], work[i + 1]] = [work[i + 1], work[i]];
        swapped = true;
        frames.push(
          snap(work, size, `${left} > ${right} → swap them.`, {
            highlights: { [work[i].key]: "target", [work[i + 1].key]: "target" },
            pointers: { swap: i },
            aux: { sorted: [...sorted], swappedAt: i },
            codeLine: LINE.sortSwap,
          })
        );
      }
    }
    sorted.add(size - 1 - pass);
    frames.push(
      snap(work, size, `End of pass ${pass + 1} — the largest remaining value is locked in its final place.`, {
        aux: { sorted: [...sorted] },
        codeLine: LINE.sortOuter,
      })
    );
    if (!swapped) {
      frames.push(
        snap(work, size, "No swaps in this pass — the array is already sorted, so we can exit early.", {
          aux: { sorted: [...Array(size).keys()] },
          codeLine: LINE.sortOuter,
        })
      );
      break;
    }
  }

  frames.push(snap(work, size, "Sorted in ascending order.", { aux: { sorted: [...Array(size).keys()] }, codeLine: LINE.sortOuter }));
  return frames;
}

export function mergeArrays(cells, size, extraValues, capacity = ARRAY_CAPACITY) {
  const extra = extraValues.map((value) => ({ key: uid(), value }));
  const total = size + extra.length;

  if (total > capacity) {
    return [
      snap(cells, size, `Merging ${size} + ${extra.length} = ${total} elements does not fit in capacity ${capacity}.`, { error: true }),
    ];
  }

  const frames = [
    snap(cells, size, `Merge — copy this array's ${size} elements, then the second array's ${extra.length}, into one block.`, {
      aux: { merging: true, second: extra.map((c) => c.value), result: [] },
      codeLine: LINE.merge,
    }),
  ];

  const work = Array.from({ length: capacity }, () => null);
  const sources = [...cells.slice(0, size).map((c) => c.value), ...extraValues];

  sources.forEach((value, index) => {
    const copy = { key: uid(), value };
    work[index] = copy;
    frames.push(
      snap(work, index + 1, `Copy ${value} into the merged array at index ${index}.`, {
        highlights: { [copy.key]: "target" },
        pointers: { mergeWrite: index },
        aux: { merging: true, second: extra.map((c) => c.value), result: sources.slice(0, index + 1) },
        codeLine: LINE.merge,
      })
    );
  });

  frames.push(
    snap(work, total, `Merge complete — ${total} elements. Two linear scans, O(n + m).`, {
      aux: { result: sources },
      codeLine: LINE.merge,
    })
  );
  return frames;
}
