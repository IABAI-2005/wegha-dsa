/**
 * Sorting and searching traces — pure functions that return the *decisions*
 * an algorithm makes, without any UI copy. Pages turn a trace into frames;
 * the Comparison Lab counts comparisons and swaps from the same trace, so the
 * numbers shown to students always come from the real execution.
 */

export function bubbleSortTrace(input) {
  const array = [...input];
  const n = array.length;
  const steps = [{ array: [...array], phase: "start", sortedFrom: n }];
  let comparisons = 0;
  let swaps = 0;

  for (let pass = 0; pass < n - 1; pass++) {
    let didSwap = false;
    for (let i = 0; i < n - 1 - pass; i++) {
      comparisons++;
      steps.push({ array: [...array], phase: "compare", compare: [i, i + 1], pass, sortedFrom: n - pass });
      if (array[i] > array[i + 1]) {
        [array[i], array[i + 1]] = [array[i + 1], array[i]];
        didSwap = true;
        swaps++;
        steps.push({ array: [...array], phase: "swap", compare: [i, i + 1], pass, sortedFrom: n - pass });
      }
    }
    steps.push({ array: [...array], phase: "pass-end", pass, sortedFrom: n - pass - 1 });
    if (!didSwap) {
      steps.push({ array: [...array], phase: "early-exit", sortedFrom: 0 });
      return { steps, comparisons, swaps, sorted: array };
    }
  }

  steps.push({ array: [...array], phase: "done", sortedFrom: 0 });
  return { steps, comparisons, swaps, sorted: array };
}

export function linearSearchTrace(values, target) {
  const steps = [];
  let comparisons = 0;
  for (let i = 0; i < values.length; i++) {
    comparisons++;
    if (values[i] === target) {
      steps.push({ phase: "found", index: i, value: values[i], comparisons });
      return { steps, comparisons, index: i };
    }
    steps.push({ phase: "compare", index: i, value: values[i], comparisons });
  }
  steps.push({ phase: "missing", comparisons });
  return { steps, comparisons, index: -1 };
}

/** Binary search assumes ascending input; callers must sort first. */
export function binarySearchTrace(values, target) {
  const steps = [{ phase: "start", low: 0, high: values.length - 1 }];
  let low = 0;
  let high = values.length - 1;
  let comparisons = 0;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons++;
    if (values[mid] === target) {
      steps.push({ phase: "found", low, high, mid, comparisons });
      return { steps, comparisons, index: mid };
    }
    if (values[mid] < target) {
      steps.push({ phase: "right", low, high, mid, comparisons });
      low = mid + 1;
    } else {
      steps.push({ phase: "left", low, high, mid, comparisons });
      high = mid - 1;
    }
  }

  steps.push({ phase: "missing", low, high, comparisons });
  return { steps, comparisons, index: -1 };
}

export function isSorted(values) {
  return values.every((value, i) => i === 0 || values[i - 1] <= value);
}

/** Fisher–Yates: an unbiased shuffle, unlike sort(() => Math.random() - 0.5). */
export function shuffled(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
