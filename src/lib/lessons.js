/**
 * Educational content for every structure and algorithm in the lab.
 * Kept as plain data so the lesson panel stays a dumb renderer.
 */

export const LESSONS = {
  array: {
    title: "Array",
    tagline: "One contiguous block of memory, indexed by position.",
    what: "An array stores elements of the same type in consecutive memory cells. Because the address of any cell can be computed from the first one, reading arr[i] is a single arithmetic step — no walking, no searching. The cost is rigidity: the block has a fixed capacity decided up front, and every gap in the middle has to be closed by shifting.",
    how: [
      "Memory is reserved as one block: address of arr[i] = base + i × element size.",
      "Inserting at index p shifts arr[size-1] … arr[p] one cell to the right, then writes the new value.",
      "Deleting at index p shifts arr[p+1] … arr[size-1] one cell to the left, shrinking the used region.",
      "A linear search inspects cells from index 0 until it matches or runs out.",
    ],
    use: [
      "You need instant access by position (lookup tables, buffers, matrices).",
      "The size is known and stable, or you can afford occasional reallocation.",
      "You iterate over everything far more often than you insert in the middle.",
    ],
    avoid: [
      "The workload inserts and deletes near the front of a large collection.",
      "The final size is unknown and memory is tight.",
    ],
    realWorld: [
      "Machine-learning feature vectors and image pixel buffers.",
      "Excel-style spreadsheet rows and lookup tables.",
      "Fixed-size ring buffers in audio and networking code.",
    ],
    pros: ["O(1) random access", "Excellent cache locality", "No per-element pointer overhead"],
    cons: ["Fixed capacity", "O(n) insertion and deletion in the middle", "Shifting wastes work"],
    complexity: [
      { op: "Access arr[i]", time: "O(1)" },
      { op: "Search (unsorted)", time: "O(n)" },
      { op: "Insert at end", time: "O(1)" },
      { op: "Insert at front / middle", time: "O(n)" },
      { op: "Delete at front / middle", time: "O(n)" },
    ],
    space: "O(n)",
    challenge: "Insert 42 at index 0 in [12, 5, 27, 9, 34] and count how many cells moved. Then insert at index 5 (the end) and compare.",
  },

  singly: {
    title: "Singly Linked List",
    tagline: "A chain of nodes, each holding data and a pointer to the next.",
    what: "A singly linked list stores each element in its own node together with a `next` reference. Nodes do not sit next to each other in memory, so there is no index arithmetic: reaching position k means following k pointers from the head. In exchange, inserting or removing a node only rewires one or two pointers — nothing shifts.",
    how: [
      "`head` points to the first node; the last node's `next` is null.",
      "Insert at the beginning: new.next = head, then head = new. Two assignments, O(1).",
      "Insert at the end: walk to the last node, then last.next = new. O(n) unless you keep a tail pointer.",
      "Delete a value: walk with prev/curr until curr.data matches, then prev.next = curr.next.",
      "Traversal visits nodes one by one because there is no way to jump to index k.",
    ],
    use: [
      "The collection grows and shrinks unpredictably.",
      "You insert or delete at the front constantly (stacks, adjacency lists).",
      "You do not need random access by index.",
    ],
    avoid: [
      "You need arr[i] in O(1).",
      "You frequently need the previous node (a singly list cannot walk backwards).",
      "Per-node pointer overhead matters.",
    ],
    realWorld: [
      "Undo chains and browser history nodes.",
      "Adjacency lists in graph representation.",
      "Hash-table buckets that handle collisions by chaining.",
    ],
    pros: ["Dynamic size", "O(1) insert/delete at the head", "No shifting, no wasted contiguous block"],
    cons: ["O(n) search and index access", "Extra memory per pointer", "Poor cache locality"],
    complexity: [
      { op: "Insert at head", time: "O(1)" },
      { op: "Insert at tail", time: "O(n)" },
      { op: "Delete given previous node", time: "O(1)" },
      { op: "Delete by value", time: "O(n)" },
      { op: "Search / access index k", time: "O(n)" },
    ],
    space: "O(n)",
    challenge: "Insert the value 99 after the node holding 27, then delete the node holding 5. Watch which pointer changes in each case.",
  },

  doubly: {
    title: "Doubly Linked List",
    tagline: "Every node points both forward and backward.",
    what: "A doubly linked list adds a `prev` pointer to each node. That single extra reference buys backward traversal and O(1) deletion when you already hold the node, at the cost of twice the pointer bookkeeping — every insert and delete must update both directions consistently.",
    how: [
      "`head.prev` and `tail.next` are null; every other node sits between two neighbours.",
      "Insert at the front: new.next = head, head.prev = new, head = new.",
      "Insert at the end: tail.next = new, new.prev = tail, tail = new. O(1) with a tail pointer.",
      "Delete a node: node.prev.next = node.next and node.next.prev = node.prev.",
      "Traversal can start at head (forward) or tail (backward).",
    ],
    use: [
      "You need to move both directions (media players, text editors).",
      "You delete nodes you already reference, without searching for the predecessor.",
      "You implement an LRU cache with O(1) move-to-front.",
    ],
    avoid: [
      "Memory is tight and one direction is enough.",
      "The codebase would not benefit from the extra bookkeeping complexity.",
    ],
    realWorld: [
      "Music playlists with next / previous track.",
      "Browser back and forward navigation.",
      "LRU caches inside databases and operating systems.",
    ],
    pros: ["Bidirectional traversal", "O(1) delete given the node", "O(1) insert/delete at the head (the tail needs a tail pointer)"],
    cons: ["Two pointers per node", "More fragile pointer updates", "Still O(n) to search by value"],
    complexity: [
      { op: "Insert at head / tail", time: "O(1)" },
      { op: "Insert at position k", time: "O(n)" },
      { op: "Delete first / last", time: "O(1)" },
      { op: "Delete given node", time: "O(1)" },
      { op: "Search", time: "O(n)" },
    ],
    space: "O(n)",
    challenge: "Append 55, then delete the last node, then traverse backwards. Check that both arrows stay consistent after each step.",
  },

  stack: {
    title: "Stack",
    tagline: "Last In, First Out — only the top is reachable.",
    what: "A stack restricts access to one end called the top. Push adds an element above the top; pop removes the most recent one. That restriction is the feature: it makes every operation O(1) and models anything that must unwind in reverse order.",
    how: [
      "An array implementation keeps a `top` index, starting at -1 for empty.",
      "push: check overflow, increment top, write stackArray[top].",
      "pop: check underflow, read stackArray[top], decrement top.",
      "peek reads the top without changing it; isEmpty is top == -1.",
      "A linked-list implementation pushes and pops at the head and never overflows.",
    ],
    use: [
      "Matching nested structures: brackets, tags, function calls.",
      "Undo/redo, back navigation, expression evaluation.",
      "Reversing a sequence or converting recursion to iteration.",
    ],
    avoid: [
      "You need random access or FIFO order.",
      "The workload needs to search the whole collection.",
    ],
    realWorld: [
      "The call stack that stores every active function frame.",
      "Ctrl+Z undo history in editors.",
      "Postfix expression evaluation and syntax parsing.",
    ],
    pros: ["All operations O(1)", "Trivial to implement", "Naturally expresses nesting"],
    cons: ["Only the top is accessible", "Array version can overflow", "Not searchable without destroying order"],
    complexity: [
      { op: "push", time: "O(1)" },
      { op: "pop", time: "O(1)" },
      { op: "peek / isEmpty", time: "O(1)" },
      { op: "Search", time: "O(n)" },
    ],
    space: "O(n)",
    challenge: "Push until the stack overflows, then pop until it underflows. Then reverse a 6-letter word and explain why the output order flips.",
  },

  queue: {
    title: "Queue",
    tagline: "First In, First Out — arrival order is served first.",
    what: "A queue adds at one end (the rear) and removes from the other (the front). Nothing in the middle is ever touched, which makes enqueue and dequeue O(1) when the implementation tracks indices or pointers instead of shifting elements.",
    how: [
      "A linear array queue keeps `front` and `rear` indices, both -1 when empty.",
      "enqueue: increment rear, write arr[rear]; the first element also sets front = 0.",
      "dequeue: read arr[front], then front++. Nothing shifts — the slot is abandoned.",
      "When rear reaches capacity - 1 the queue reports full even if front-side slots are free.",
      "A linked-list queue keeps head and tail pointers and never wastes slots.",
    ],
    use: [
      "Requests must be served in arrival order (printers, CPU scheduling).",
      "You need a buffer between a fast producer and a slow consumer.",
      "Breadth-first traversal, which processes nodes level by level.",
    ],
    avoid: [
      "The newest item must be handled first — that is a stack.",
      "You need random access to arbitrary positions.",
    ],
    realWorld: [
      "Operating-system ready queues and printer spoolers.",
      "Message queues between microservices.",
      "BFS in graphs and web crawlers.",
    ],
    pros: ["Fair FIFO ordering", "O(1) with indices or pointers", "Natural producer/consumer buffer"],
    cons: ["Linear array version wastes slots", "No random access", "JavaScript Array.shift() is O(n)"],
    complexity: [
      { op: "enqueue", time: "O(1)" },
      { op: "dequeue", time: "O(1)" },
      { op: "front / isEmpty", time: "O(1)" },
      { op: "Search", time: "O(n)" },
    ],
    space: "O(n)",
    challenge: "Enqueue 4 more values into the 8-slot queue until it reports full, dequeue twice, then try to enqueue again. Explain why it still fails, then switch to the circular queue.",
  },

  circular: {
    title: "Circular Queue",
    tagline: "The array bends into a ring so freed slots are reused.",
    what: "A circular queue treats the array as a ring: indices advance with `% capacity` and wrap back to 0. The wasted space of a linear array queue disappears, so a full check becomes a matter of counting elements rather than comparing indices.",
    how: [
      "Track `head` and `count`. The tail is derived: (head + count - 1) % capacity.",
      "enqueue writes at (head + count) % capacity, then increments count.",
      "dequeue reads arr[head], clears it, then head = (head + 1) % capacity and count--.",
      "Full means count == capacity; empty means count == 0 — count distinguishes them.",
      "All operations stay O(1) and every slot is eventually reused.",
    ],
    use: [
      "Fixed-size streaming buffers: audio, video, sensor samples.",
      "Round-robin scheduling and keyboard input buffers.",
      "Any producer/consumer pair where old data is overwritten.",
    ],
    avoid: [
      "The size genuinely varies and you need unbounded growth.",
      "You need indexed access or ordered search across the whole structure.",
    ],
    realWorld: [
      "Audio and network ring buffers.",
      "Round-robin CPU scheduling in the CPU simulator.",
      "Traffic shaping and log rotation.",
    ],
    pros: ["No wasted slots", "O(1) enqueue/dequeue", "Predictable memory footprint"],
    cons: ["Fixed capacity", "Modulo arithmetic is easy to get wrong", "Full vs empty needs a count or a sentinel"],
    complexity: [
      { op: "enqueue", time: "O(1)" },
      { op: "dequeue", time: "O(1)" },
      { op: "front / rear", time: "O(1)" },
      { op: "Search", time: "O(n)" },
    ],
    space: "O(n)",
    challenge: "Fill the 8 slots, dequeue 3, then enqueue 3 more and watch the write index wrap to 0. Verify count stays correct throughout.",
  },

  algorithms: {
    title: "Sorting & Searching",
    tagline: "How the machine finds and orders data.",
    what: "Searching asks where a value is; sorting puts values in order. The two are linked: binary search is dramatically faster than linear search, but only on sorted input, so the sort cost is paid once and amortised across many searches.",
    how: [
      "Bubble sort compares neighbours and swaps when out of order, pushing the largest value to the end each pass. Early exit when a pass makes no swaps.",
      "Linear search checks each element in turn — works on any array.",
      "Binary search compares the middle element and discards half the range each step — requires sorted input.",
    ],
    use: [
      "Bubble sort: teaching, or tiny nearly-sorted arrays.",
      "Linear search: small or unsorted data, or a single lookup.",
      "Binary search: large sorted data with repeated lookups.",
    ],
    avoid: [
      "Bubble sort on large arrays — O(n²) is 1,000,000× slower than O(n log n) at scale.",
      "Binary search on unsorted data — it silently returns the wrong answer.",
    ],
    realWorld: [
      "Database index lookups (B-trees are binary search's descendant).",
      "Autocomplete and dictionary search.",
      "Sorting leaderboards, invoices and search results.",
    ],
    pros: ["Small, understandable algorithms", "Binary search needs only ~20 steps for 1,000,000 items", "Bubble sort is stable and in-place"],
    cons: ["Bubble sort is O(n²) and impractical at scale", "Binary search needs sorted data", "Linear search degrades linearly"],
    complexity: [
      { op: "Bubble sort (average / worst)", time: "O(n²)" },
      { op: "Bubble sort (best, early exit)", time: "O(n)" },
      { op: "Linear search", time: "O(n)" },
      { op: "Binary search", time: "O(log n)" },
    ],
    space: "O(1) auxiliary for all three",
    challenge: "Search for the largest value in the 10-element sorted array with binary search and count the steps; then do it with linear search and compare.",
  },
};

export const LESSON_KEYS = Object.keys(LESSONS);
