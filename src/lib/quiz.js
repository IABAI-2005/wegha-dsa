/**
 * Quiz bank. `answer` indexes into `options`; every option carries its own
 * explanation so feedback can teach both the right and the wrong choices.
 * `context` is rendered as a monospace block (code, array or trace).
 */

export const QUIZ_LEVELS = [
  ["beginner", "Beginner"],
  ["intermediate", "Intermediate"],
  ["advanced", "Advanced"],
];

export const KIND_LABELS = {
  mcq: "Concept",
  scenario: "Real-world scenario",
  predict: "Predict the next step",
  identify: "Identify the structure",
  complexity: "Complexity",
  trace: "Trace the algorithm",
};

export const QUESTIONS = [
  /* -------------------------------- beginner ------------------------------- */
  {
    id: "b1",
    level: "beginner",
    kind: "identify",
    prompt: "Which structure gives O(1) access to an element by position?",
    options: [
      { text: "Array", why: "Correct: the address is base + i × element size, so any index is one arithmetic step." },
      { text: "Singly linked list", why: "No — reaching index i means following i next pointers, which is O(n)." },
      { text: "Stack", why: "No — a stack only exposes the top; you cannot index into it." },
      { text: "Queue", why: "No — a queue only exposes the front and rear." },
    ],
    answer: 0,
    explain: "Contiguous memory plus a fixed element size is exactly what makes random access constant time.",
  },
  {
    id: "b2",
    level: "beginner",
    kind: "mcq",
    prompt: "A stack removes elements in which order?",
    options: [
      { text: "Last In, First Out", why: "Correct: push adds on top, pop removes the most recent element." },
      { text: "First In, First Out", why: "That is a queue, not a stack." },
      { text: "Random order", why: "No — both stack operations are restricted to the top, so the order is fully determined." },
      { text: "Sorted order", why: "No — a stack never compares elements." },
    ],
    answer: 0,
    explain: "LIFO is the defining restriction of a stack. It is why function calls unwind in reverse order.",
  },
  {
    id: "b3",
    level: "beginner",
    kind: "scenario",
    prompt: "A print server must print jobs in the order they arrive. Which structure fits?",
    options: [
      { text: "Queue", why: "Correct: arrival order is served first — FIFO." },
      { text: "Stack", why: "No — a stack would print the newest job first, starving the older ones." },
      { text: "Array used with arr.shift()", why: "It works logically, but JavaScript's shift() moves every remaining element → O(n) per job." },
      { text: "Binary search tree", why: "No — it orders by key, not by arrival time." },
    ],
    answer: 0,
    explain: "A FIFO buffer is the textbook spooler design; implementing it with front/rear indices or a linked tail keeps each job O(1).",
  },
  {
    id: "b4",
    level: "beginner",
    kind: "complexity",
    prompt: "What is the time complexity of push() on an array-backed stack with a top index?",
    options: [
      { text: "O(1)", why: "Correct: increment top and write one slot. No existing element moves." },
      { text: "O(log n)", why: "No — nothing halves; there is no search." },
      { text: "O(n)", why: "No — that would be true if every push shifted the elements, which it does not." },
      { text: "O(n²)", why: "No — a single push does constant work." },
    ],
    answer: 0,
    explain: "The top index makes both push and pop constant-time; only the overflow check adds work.",
  },
  {
    id: "b5",
    level: "beginner",
    kind: "scenario",
    prompt: "A browser's Back button returns to the page you visited most recently. Which structure models this?",
    options: [
      { text: "Stack", why: "Correct: each visited page is pushed; Back pops the most recent one." },
      { text: "Queue", why: "No — a queue would replay history in the original order, not backwards." },
      { text: "Circular queue", why: "No — that models a fixed-size buffer, not nested history." },
      { text: "Array of all pages, always scanned linearly", why: "It stores the data but does not express the LIFO behaviour that Back requires." },
    ],
    answer: 0,
    explain: "Navigation history is the canonical stack: forward/back is push/pop, and a second stack handles Forward.",
  },
  {
    id: "b6",
    level: "beginner",
    kind: "trace",
    prompt: "The stack holds [3, 7, 9] with 9 on top. What is on top after two pops?",
    context: "bottom [3, 7, 9] top\npop() → 9\npop() → 7",
    options: [
      { text: "3", why: "Correct: two pops remove 9 and 7, leaving 3 on top." },
      { text: "7", why: "Only one pop happened in that reasoning — the second pop removes 7 too." },
      { text: "9", why: "9 was removed by the first pop." },
      { text: "The stack is empty", why: "The stack started with three elements, so one remains." },
    ],
    answer: 0,
    explain: "Each pop removes exactly one element — the current top — and decrements top.",
  },

  /* ------------------------------ intermediate ----------------------------- */
  {
    id: "i1",
    level: "intermediate",
    kind: "complexity",
    prompt: "A linear array queue tracks front and rear. What is dequeue()?",
    options: [
      { text: "O(1)", why: "Correct: read arr[front] and increment front. No element shifts." },
      { text: "O(n)", why: "That would be true only if every element shifted left, which is exactly what front/rear indices avoid." },
      { text: "O(log n)", why: "No — there is no halving step in a queue." },
      { text: "O(n²)", why: "No — one dequeue touches a single slot." },
    ],
    answer: 0,
    explain: "The index moves, not the data. The trade-off is that the slots behind front are wasted — which is why circular queues exist.",
  },
  {
    id: "i2",
    level: "intermediate",
    kind: "mcq",
    prompt: "In JavaScript, what is the complexity of Array.prototype.shift()?",
    options: [
      { text: "O(n)", why: "Correct: every remaining element is re-indexed, so the cost grows with the array length." },
      { text: "O(1)", why: "A common misconception — engines do not maintain a hidden head index for shift()." },
      { text: "O(log n)", why: "No — shift does linear re-indexing, not a binary reduction." },
      { text: "O(1) because it is a built-in", why: "Being native does not change the algorithmic work: all elements after index 0 move." },
    ],
    answer: 0,
    explain: "This is why a queue should use front/rear indices or a linked list — otherwise every dequeue is O(n).",
  },
  {
    id: "i3",
    level: "intermediate",
    kind: "identify",
    prompt: "You hold a node in the middle of a list and must delete it in O(1). Which structure makes this possible without searching?",
    options: [
      { text: "Doubly linked list", why: "Correct: node.prev lets you rewire the predecessor in constant time." },
      { text: "Singly linked list", why: "No — you would need the predecessor, and finding it takes O(n)." },
      { text: "Array", why: "No — deleting in the middle shifts every later element, O(n)." },
      { text: "Stack", why: "No — only the top can be removed." },
    ],
    answer: 0,
    explain: "The prev pointer is the whole reason doubly linked lists are used for LRU caches and playlist editors.",
  },
  {
    id: "i4",
    level: "intermediate",
    kind: "predict",
    prompt: "A circular queue has capacity 5, head = 3 and count = 4. Where does the next enqueue write?",
    context: "write = (head + count) % capacity\nwrite = (3 + 4) % 5",
    options: [
      { text: "Index 2", why: "Correct: (3 + 4) % 5 = 2. The index wraps past the end back to the start." },
      { text: "Index 4", why: "That would be tail + 1 without wrapping; the ring must wrap at capacity." },
      { text: "Index 3", why: "3 is the head slot, still occupied by the oldest element." },
      { text: "The queue is full, so no write", why: "count = 4 < capacity 5, so exactly one slot is free." },
    ],
    answer: 0,
    explain: "The modulo is the wrap. After this enqueue count becomes 5 and the queue is full.",
  },
  {
    id: "i5",
    level: "intermediate",
    kind: "scenario",
    prompt: "An editor must support unlimited Undo and Redo. Which design is standard?",
    options: [
      { text: "Two stacks — undo and redo", why: "Correct: undo pops from undo and pushes onto redo; redo does the reverse." },
      { text: "One queue of all edits", why: "A queue would replay edits in arrival order and cannot branch correctly after a new edit." },
      { text: "An array plus binary search", why: "Search is irrelevant; the operation is LIFO by nature." },
      { text: "A hash table keyed by time", why: "You would still need a LIFO discipline; the hash adds no ordering." },
    ],
    answer: 0,
    explain: "A fresh edit clears the redo stack, which is why undo/redo is exactly two stacks and not one list.",
  },
  {
    id: "i6",
    level: "intermediate",
    kind: "trace",
    prompt: "Starting empty: enqueue(A), enqueue(B), dequeue(), enqueue(C). Which element is at the front?",
    context: "rear → [A, B] front after two enqueues\nfront = A\ndequeue() → A\nenqueue(C)",
    options: [
      { text: "B", why: "Correct: A left the queue, so B is the oldest remaining element." },
      { text: "C", why: "C just arrived at the rear; the front is unchanged by an enqueue." },
      { text: "A", why: "A was removed by the dequeue." },
      { text: "The queue is empty", why: "Two enqueues minus one dequeue leaves two elements." },
    ],
    answer: 0,
    explain: "Enqueue only touches the rear; dequeue advances the front. The front stays at B until another dequeue.",
  },

  /* -------------------------------- advanced ------------------------------- */
  {
    id: "a1",
    level: "advanced",
    kind: "complexity",
    prompt: "You insert at the front of a 1,000,000-element collection many times per second. Which choice avoids O(n) per insert?",
    options: [
      { text: "Singly linked list with a head pointer", why: "Correct: new.next = head; head = new — two assignments, O(1)." },
      { text: "Array with unshift()", why: "No — unshift re-indexes every element, O(n) each time." },
      { text: "Array with push() and reverse at read time", why: "This makes writes O(1) but pushes the O(n) cost into every read, and changes iteration order." },
      { text: "Binary search on the array", why: "Binary search is for lookup, not insertion, and needs sorted data." },
    ],
    answer: 0,
    explain: "When the hot operation is at the front, pay for it with pointers, not with shifting. The trade-off is O(n) indexed access.",
  },
  {
    id: "a2",
    level: "advanced",
    kind: "trace",
    prompt: "Binary search for 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]. How many probes are needed?",
    context: "indices: 0  1  2   3   4   5   6   7   8   9\nvalues : 2  5  8  12  16  23  38  56  72  91",
    options: [
      { text: "3", why: "Correct: probe 16 (index 4), then 56 (index 7), then 23 (index 5)." },
      { text: "2", why: "Two probes reach 16 then 56, but 23 has not been compared yet." },
      { text: "4", why: "Four probes would exceed the halving path; the third probe already matches." },
      { text: "10", why: "That is linear search's worst case, not binary search." },
    ],
    answer: 0,
    explain: "Each probe discards half the remaining range: 10 → 5 → 2 candidates, found on the third comparison.",
  },
  {
    id: "a3",
    level: "advanced",
    kind: "predict",
    prompt: "Bubble sort, first full pass over [29, 10, 37, 5]. What is the array after the pass?",
    context: "compare 29,10 → swap\ncompare 29,37 → keep\ncompare 37,5 → swap",
    options: [
      { text: "[10, 29, 5, 37]", why: "Correct: 29 and 10 swap; 37 and 5 swap; the largest value 37 reaches the end." },
      { text: "[10, 29, 37, 5]", why: "This stops before the last comparison, so 37 never bubbles past 5." },
      { text: "[5, 10, 29, 37]", why: "That is the fully sorted array — one pass only guarantees the maximum is last." },
      { text: "[29, 10, 5, 37]", why: "29 and 10 are still out of order, so the first swap is missing." },
    ],
    answer: 0,
    explain: "After pass k, the last k positions are final; everything before them may still be unsorted.",
  },
  {
    id: "a4",
    level: "advanced",
    kind: "scenario",
    prompt: "A real-time audio buffer has a fixed 4,096-sample capacity and overwrites the oldest sample when full. Which structure is the natural fit?",
    options: [
      { text: "Circular queue (ring buffer)", why: "Correct: fixed capacity, O(1) writes, and freed slots are reused by wrapping." },
      { text: "Linear array queue with front/rear", why: "No — once rear reaches the end it reports full even though front-side slots are free." },
      { text: "Linked list", why: "It grows dynamically, but the requirement is a fixed block with predictable latency; allocation is the wrong trade-off." },
      { text: "Stack", why: "A stack discards the newest element, not the oldest." },
    ],
    answer: 0,
    explain: "Ring buffers are the standard answer whenever memory is fixed and old data may be overwritten.",
  },
  {
    id: "a5",
    level: "advanced",
    kind: "mcq",
    prompt: "A circular queue stores head and count. Which pair correctly identifies empty and full?",
    options: [
      { text: "empty ⇔ count == 0, full ⇔ count == capacity", why: "Correct: count is unambiguous even when head == tail." },
      { text: "empty ⇔ head == tail, full ⇔ head == tail", why: "That is the ambiguity count exists to remove — both states would look identical." },
      { text: "empty ⇔ head == 0, full ⇔ head == capacity - 1", why: "Head position says nothing about how many elements are queued." },
      { text: "empty ⇔ count == capacity, full ⇔ count == 0", why: "The conditions are reversed." },
    ],
    answer: 0,
    explain: "Tracking count (or sacrificing one slot as a sentinel) is required because a ring has no natural end.",
  },
  {
    id: "a6",
    level: "advanced",
    kind: "scenario",
    prompt: "A CPU scheduler with Round Robin quantum = 2 receives P1(burst 5), P2(burst 2). In what order do they finish?",
    context: "t0: P1 runs 2 → P1(3 left) requeued, P2 runs 2 → P2 done\nt4: P1 runs 2 → P1(1 left) requeued\nt6: P1 runs 1 → done",
    options: [
      { text: "P2 finishes first, then P1", why: "Correct: P2 needs exactly one quantum and completes at t = 4; P1 still has work." },
      { text: "P1 finishes first, then P2", why: "FCFS would do that — Round Robin preempts P1 after its quantum." },
      { text: "Both finish at the same time", why: "P2 completes at t = 4 while P1 needs two more slices." },
      { text: "P2 never runs", why: "Requeueing P1 puts it at the rear, so P2 is dispatched next." },
    ],
    answer: 0,
    explain: "Round Robin trades turnaround time for fairness: short jobs finish early, long jobs are sliced and requeued.",
  },
];

export function buildQuiz(level = "mixed", size = 8) {
  const pool = level === "mixed" ? QUESTIONS : QUESTIONS.filter((question) => question.level === level);
  const shuffled = pool.map((question) => {
    const options = question.options.map((option, index) => ({ ...option, sourceIndex: index }));
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return {
      ...question,
      options: options.map(({ text, why }) => ({ text, why })),
      answer: options.findIndex((option) => option.sourceIndex === question.answer),
    };
  });

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(size, shuffled.length));
}
