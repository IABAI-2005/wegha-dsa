import { F, uid } from "../frames.js";

/**
 * Linked lists — singly and doubly (Lecture 4). One module produces the frames
 * for both, so the pages differ only in rendering. Each operation returns frames
 * whose final state is the committed result; a trailing error frame never
 * commits (see `commitState`).
 *
 * State: { nodes: [{ key, value, next, prev, addr }], head }.
 * `next`/`prev` hold node keys, never node objects, so frames stay acyclic and
 * trivially copyable.
 */

export const SLL_CODE = [
  "insertFirst(data):",
  "  newNode = new Node(data)",
  "  newNode.next = head          // point at the old first node",
  "  head = newNode               // O(1)",
  "",
  "insertAtEnd(data):",
  "  newNode = new Node(data)",
  "  if head == null: head = newNode; return",
  "  current = head",
  "  while current.next != null:",
  "      current = current.next",
  "  current.next = newNode       // O(n) walk",
  "",
  "insertAfter(afterValue, data):",
  "  current = head",
  "  while current != null and current.data != afterValue:",
  "      current = current.next",
  "  if current == null: return false",
  "  newNode.next = current.next",
  "  current.next = newNode       // O(1) once found",
  "",
  "delete(value):",
  "  if head == null: return false",
  "  if head.data == value: head = head.next; return true",
  "  prev = head; current = head.next",
  "  while current != null and current.data != value:",
  "      prev = current; current = current.next",
  "  if current == null: return false",
  "  prev.next = current.next     // link around, nothing shifts",
  "",
  "search(value):                 // sequential access only",
  "  current = head; index = 0",
  "  while current != null:",
  "      if current.data == value: return index",
  "      current = current.next; index++",
  "  return -1",
  "",
  "traverse():",
  "  current = head",
  "  while current != null: visit(current.data); current = current.next",
];

export const DLL_CODE = [
  "insertFirst(item):",
  "  n = new Node(item)",
  "  n.next = head",
  "  if head != null: head.prev = n",
  "  head = n                         // O(1)",
  "",
  "append(item):",
  "  n = new Node(item)",
  "  if head == null: head = n; return",
  "  current = head",
  "  while current.next != null:",
  "      current = current.next",
  "  current.next = n",
  "  n.prev = current                 // O(n) walk",
  "",
  "insertAtPosition(item, position):",
  "  if position <= 0: insertFirst(item); return",
  "  current = head; index = 0",
  "  while current != null and index < position - 1:",
  "      current = current.next; index++",
  "  if current == null: out of bounds",
  "  n.next = current.next",
  "  n.prev = current",
  "  if current.next != null: current.next.prev = n",
  "  current.next = n",
  "",
  "deleteFirst():",
  "  if head == null: return",
  "  head = head.next",
  "  if head != null: head.prev = null     // O(1)",
  "",
  "deleteLast():",
  "  if head == null: return",
  "  current = head",
  "  while current.next != null: current = current.next",
  "  if current.prev == null: head = null",
  "  else: current.prev.next = null        // O(n) walk, O(1) unlink",
  "",
  "deleteAtPosition(position):",
  "  ...walk to the node, then relink prev.next and next.prev",
];

const SLL_LINE = {
  create: 1,
  pointNext: 2,
  newHead: 3,
  endEmpty: 7,
  walk: 9,
  walkMove: 10,
  linkTail: 11,
  find: 15,
  findMove: 16,
  findMiss: 17,
  grabRest: 18,
  splice: 19,
  deleteEmpty: 22,
  deleteHead: 23,
  deleteWalk: 25,
  deleteMiss: 27,
  deleteLink: 28,
  search: 32,
  visit: 39,
};

const DLL_LINE = {
  create: 1,
  pointNext: 2,
  backLink: 3,
  newHead: 4,
  appendEmpty: 8,
  walk: 10,
  walkMove: 11,
  linkTail: 12,
  linkPrev: 13,
  atStart: 16,
  atWalk: 18,
  atMove: 19,
  atMiss: 20,
  atNext: 21,
  atPrev: 22,
  atBack: 23,
  atSplice: 24,
  delEmpty: 27,
  delHead: 28,
  delPrev: 29,
  lastWalk: 34,
  lastOnly: 35,
  lastUnlink: 36,
  traverse: 40,
};

const SLL_BASE = 0x2000;
const DLL_BASE = 0x5000;
const STRIDE = 0x30;

function copyNodes(nodes) {
  return nodes.map((node) => ({ ...node }));
}

function nextAddress(nodes, base) {
  const highest = nodes.reduce((max, node) => Math.max(max, parseInt(node.addr, 16) || base), base);
  return "0x" + (highest + STRIDE).toString(16).toUpperCase();
}

function makeNode(nodes, value, base) {
  return {
    key: uid(),
    value,
    next: null,
    prev: null,
    addr: nextAddress(nodes, base),
  };
}

function snap(nodes, head, message, options = {}) {
  return F({ nodes: copyNodes(nodes), head }, message, options);
}

/** Keys in traversal order; stops defensively if a cycle sneaks in. */
export function orderedNodes(nodes, head) {
  const map = new Map(nodes.map((node) => [node.key, node]));
  const out = [];
  const seen = new Set();
  let cursor = head;
  while (cursor && map.has(cursor) && !seen.has(cursor)) {
    seen.add(cursor);
    const node = map.get(cursor);
    out.push(node);
    cursor = node.next;
  }
  return out;
}

export function listValues(state) {
  return orderedNodes(state.nodes, state.head).map((node) => node.value);
}

export function createList(values, { doubly = false } = {}) {
  const base = doubly ? DLL_BASE : SLL_BASE;
  const nodes = values.map((value, index) => ({
    key: uid(),
    value,
    next: null,
    prev: null,
    addr: "0x" + (base + (index + 1) * STRIDE).toString(16).toUpperCase(),
  }));

  nodes.forEach((node, index) => {
    node.next = nodes[index + 1]?.key ?? null;
    if (doubly) node.prev = nodes[index - 1]?.key ?? null;
  });

  return { nodes, head: nodes[0]?.key ?? null };
}

/* ---------------------------------- singly --------------------------------- */

export function sllInsertFirst(state, value) {
  const { nodes, head } = state;
  const node = makeNode(nodes, value, SLL_BASE);
  const frames = [
    snap(nodes, head, `Create a node holding ${value} — it exists in memory but is not linked yet.`, {
      highlights: { [node.key]: "target" },
      pointers: { newNode: node.key },
      codeLine: SLL_LINE.create,
    }),
    snap([...nodes, { ...node, next: head }], head, `newNode.next = ${head ? "head" : "null"} — it now points at the old first node.`, {
      highlights: { [node.key]: "target" },
      pointers: { newNode: node.key },
      codeLine: SLL_LINE.pointNext,
    }),
  ];

  const linked = copyNodes([...nodes, node]);
  linked[linked.length - 1].next = head;
  frames.push(
    snap(linked, node.key, `head = newNode — ${value} is the new entry point.`, {
      highlights: { [node.key]: "target" },
      pointers: { head: node.key },
      codeLine: SLL_LINE.newHead,
    })
  );
  frames.push(snap(linked, node.key, "Insert at the head is O(1): two pointer assignments, no traversal, no shifting."));
  return frames;
}

export function sllInsertEnd(state, value) {
  const { nodes, head } = state;
  const node = makeNode(nodes, value, SLL_BASE);

  if (!head) {
    const frames = [
      snap(nodes, head, "The list is empty — the new node becomes the whole list.", { codeLine: SLL_LINE.endEmpty }),
      snap([node], node.key, `head = newNode. ${value} is both first and last.`, {
        highlights: { [node.key]: "target" },
        pointers: { head: node.key },
        codeLine: SLL_LINE.endEmpty,
      }),
    ];
    return frames;
  }

  const frames = [snap(nodes, head, `Insert ${value} at the end — we must find the tail first, so this is O(n).`, { codeLine: SLL_LINE.walk })];
  const ordered = orderedNodes(nodes, head);
  ordered.slice(0, -1).forEach((current) => {
    frames.push(
      snap(nodes, head, `current = ${current.value} — it has a next, so keep walking.`, {
        highlights: { [current.key]: "active" },
        pointers: { current: current.key },
        codeLine: SLL_LINE.walkMove,
      })
    );
  });

  const tail = ordered[ordered.length - 1];
  frames.push(
    snap(nodes, head, `current = ${tail.value} and current.next == null — this is the tail.`, {
      highlights: { [tail.key]: "target" },
      pointers: { current: tail.key },
      codeLine: SLL_LINE.walk,
    })
  );

  const linked = copyNodes(nodes);
  linked.find((n) => n.key === tail.key).next = node.key;
  linked.push(node);
  frames.push(
    snap(linked, head, `current.next = newNode. The walk cost O(n); the link itself was O(1).`, {
      highlights: { [tail.key]: "target", [node.key]: "target" },
      pointers: { current: tail.key, newNode: node.key },
      codeLine: SLL_LINE.linkTail,
    })
  );
  return frames;
}

export function sllInsertAfter(state, afterValue, value) {
  const { nodes, head } = state;
  const frames = [snap(nodes, head, `Insert ${value} after the node holding ${afterValue} — locate it first.`, { codeLine: SLL_LINE.find })];
  const ordered = orderedNodes(nodes, head);
  let found = null;

  for (const current of ordered) {
    const hit = current.value === afterValue;
    frames.push(
      snap(nodes, head, hit ? `current = ${current.value} — that is the node we want.` : `current = ${current.value} ≠ ${afterValue} — follow next.`, {
        highlights: { [current.key]: hit ? "target" : "active" },
        pointers: { current: current.key },
        codeLine: hit ? SLL_LINE.find : SLL_LINE.findMove,
      })
    );
    if (hit) {
      found = current;
      break;
    }
  }

  if (!found) {
    frames.push(
      snap(nodes, head, `current == null — ${afterValue} is not in the list, so the insertion is aborted.`, {
        codeLine: SLL_LINE.findMiss,
        error: true,
      })
    );
    return frames;
  }

  const node = makeNode(nodes, value, SLL_BASE);
  const withNew = [...copyNodes(nodes), node];
  withNew[withNew.length - 1].next = found.next;
  frames.push(
    snap(withNew, head, `newNode.next = current.next — the new node grabs the rest of the chain first.`, {
      highlights: { [node.key]: "target", [found.key]: "target" },
      pointers: { current: found.key, newNode: node.key },
      codeLine: SLL_LINE.grabRest,
    })
  );

  const final = withNew.map((n) => (n.key === found.key ? { ...n, next: node.key } : n));
  frames.push(
    snap(final, head, `current.next = newNode — spliced in. O(1) once the position is known; the search was O(n).`, {
      highlights: { [node.key]: "target", [found.key]: "target" },
      pointers: { current: found.key, newNode: node.key },
      codeLine: SLL_LINE.splice,
    })
  );
  return frames;
}

export function sllDelete(state, value) {
  const { nodes, head } = state;
  if (!head) {
    return [snap(nodes, head, "head == null — the list is empty, so there is nothing to delete.", { codeLine: SLL_LINE.deleteEmpty, error: true })];
  }

  const frames = [snap(nodes, head, `Delete ${value}. Check the head first.`, { codeLine: SLL_LINE.deleteHead })];
  const headNode = nodes.find((node) => node.key === head);

  if (headNode.value === value) {
    frames.push(
      snap(nodes, head, `head.data == ${value} → head = head.next. The first node is unlinked in O(1).`, {
        highlights: { [head]: "danger" },
        pointers: { head: headNode.next },
        codeLine: SLL_LINE.deleteHead,
      })
    );
    const remaining = copyNodes(nodes.filter((node) => node.key !== head));
    frames.push(snap(remaining, headNode.next, `Node freed. head now points to ${headNode.next ? "the second node" : "null"}.`));
    return frames;
  }

  const ordered = orderedNodes(nodes, head);
  let previous = ordered[0];
  frames.push(
    snap(nodes, head, `prev = ${previous.value}, current = ${ordered[1].value} — start scanning from the second node.`, {
      highlights: { [previous.key]: "active", [ordered[1].key]: "active" },
      pointers: { prev: previous.key, current: ordered[1].key },
      codeLine: SLL_LINE.deleteWalk,
    })
  );

  for (let i = 1; i < ordered.length; i++) {
    const current = ordered[i];
    if (current.value === value) {
      frames.push(
        snap(nodes, head, `current = ${current.value} matches — link around it: prev.next = current.next.`, {
          highlights: { [current.key]: "danger", [previous.key]: "target" },
          pointers: { prev: previous.key, current: current.key },
          codeLine: SLL_LINE.deleteLink,
        })
      );
      const remaining = copyNodes(nodes.filter((node) => node.key !== current.key)).map((node) =>
        node.key === previous.key ? { ...node, next: current.next } : node
      );
      frames.push(
        snap(remaining, head, `Node ${value} freed. Nothing shifted — only prev.next changed.`, {
          highlights: { [previous.key]: "target" },
          pointers: { prev: previous.key },
        })
      );
      return frames;
    }

    frames.push(
      snap(nodes, head, `current = ${current.value} ≠ ${value} — prev = ${current.value}, current = current.next.`, {
        highlights: { [current.key]: "active" },
        pointers: { prev: current.key, current: current.next },
        codeLine: SLL_LINE.deleteWalk,
      })
    );
    previous = current;
  }

  frames.push(
    snap(nodes, head, `current == null — ${value} is not in the list, return false. Worst case O(n).`, {
      codeLine: SLL_LINE.deleteMiss,
      error: true,
    })
  );
  return frames;
}

export function sllSearch(state, value) {
  const { nodes, head } = state;
  if (!head) return [snap(nodes, head, "The list is empty — nothing to search.", { error: true })];

  const frames = [snap(nodes, head, `Search for ${value} — a linked list has no index arithmetic, so start at head and walk.`, { codeLine: SLL_LINE.search })];
  const ordered = orderedNodes(nodes, head);

  for (let i = 0; i < ordered.length; i++) {
    const current = ordered[i];
    const hit = current.value === value;
    frames.push(
      snap(nodes, head, hit ? `current.data = ${value} — found at position ${i}.` : `current.data = ${current.value} ≠ ${value} — follow next.`, {
        highlights: { [current.key]: hit ? "target" : "active" },
        pointers: { current: current.key },
        aux: { index: i },
        codeLine: hit ? SLL_LINE.search : SLL_LINE.visit,
      })
    );
    if (hit) return frames;
  }

  frames.push(
    snap(nodes, head, `current == null — ${value} is not in the list, return -1. O(n) worst case.`, {
      codeLine: SLL_LINE.search,
      error: true,
    })
  );
  return frames;
}

export function sllTraverse(state) {
  const { nodes, head } = state;
  if (!head) return [snap(nodes, head, "The list is empty — head points to null.", { error: true })];

  const frames = [snap(nodes, head, "Traverse — follow next from head until null.", { aux: { out: [] }, codeLine: SLL_LINE.traverse })];
  const out = [];
  const ordered = orderedNodes(nodes, head);

  ordered.forEach((node) => {
    out.push(node.value);
    frames.push(
      snap(nodes, head, `Visit ${node.value} → ${out.join(" → ")}`, {
        highlights: { [node.key]: "active" },
        pointers: { current: node.key },
        aux: { out: [...out] },
        codeLine: SLL_LINE.visit,
      })
    );
  });

  frames.push(
    snap(nodes, head, `next == null — end of the list. ${out.length} node${out.length === 1 ? "" : "s"}: ${out.join(" → ")}`, {
      aux: { out },
      codeLine: SLL_LINE.visit,
    })
  );
  return frames;
}

/* ---------------------------------- doubly --------------------------------- */

export function dllInsertFirst(state, value) {
  const { nodes, head } = state;
  const node = makeNode(nodes, value, DLL_BASE);
  const frames = [
    snap(nodes, head, `Create node ${value} — allocated, still unlinked.`, {
      highlights: { [node.key]: "target" },
      pointers: { newNode: node.key },
      codeLine: DLL_LINE.create,
    }),
  ];

  node.next = head;
  const withNew = [...copyNodes(nodes), node];
  const headNode = head ? withNew.find((n) => n.key === head) : null;
  frames.push(
    snap(withNew, head, `n.next = head — point forward at the current first node.`, {
      highlights: { [node.key]: "target" },
      pointers: { newNode: node.key },
      codeLine: DLL_LINE.pointNext,
    })
  );

  if (headNode) {
    const both = withNew.map((n) => (n.key === head ? { ...n, prev: node.key } : n));
    frames.push(
      snap(both, head, `head != null → head.prev = n. Now the link exists in both directions.`, {
        highlights: { [node.key]: "target", [head]: "target" },
        pointers: { newNode: node.key },
        codeLine: DLL_LINE.backLink,
      })
    );
  } else {
    frames.push(snap(withNew, head, "The list was empty, so there is no old head to link backwards.", { codeLine: DLL_LINE.backLink }));
  }

  frames.push(
    snap(withNew, node.key, `head = n — insertion at the front is O(1).`, {
      highlights: { [node.key]: "target" },
      pointers: { head: node.key },
      codeLine: DLL_LINE.newHead,
    })
  );
  return frames;
}

export function dllAppend(state, value) {
  const { nodes, head } = state;
  const node = makeNode(nodes, value, DLL_BASE);

  if (!head) {
    return [
      snap(nodes, head, "List is empty → the new node is the head.", { codeLine: DLL_LINE.appendEmpty }),
      snap([node], node.key, `head = n. Both prev and next are null.`, {
        highlights: { [node.key]: "target" },
        pointers: { head: node.key },
        codeLine: DLL_LINE.appendEmpty,
      }),
    ];
  }

  const frames = [snap(nodes, head, `Append ${value} — walk forward until current.next == null.`, { codeLine: DLL_LINE.walk })];
  const ordered = orderedNodes(nodes, head);

  ordered.slice(0, -1).forEach((current) => {
    frames.push(
      snap(nodes, head, `${current.value}.next != null — keep walking forward.`, {
        highlights: { [current.key]: "active" },
        pointers: { current: current.key },
        codeLine: DLL_LINE.walkMove,
      })
    );
  });

  const tail = ordered[ordered.length - 1];
  frames.push(
    snap(nodes, head, `current = ${tail.value} is the tail (next == null).`, {
      highlights: { [tail.key]: "target" },
      pointers: { current: tail.key },
      codeLine: DLL_LINE.walk,
    })
  );

  const linked = [...copyNodes(nodes), node];
  linked.find((n) => n.key === tail.key).next = node.key;
  frames.push(
    snap(linked, head, `current.next = n — link forward.`, {
      highlights: { [tail.key]: "target", [node.key]: "target" },
      pointers: { current: tail.key, newNode: node.key },
      codeLine: DLL_LINE.linkTail,
    })
  );

  const both = linked.map((n) => (n.key === node.key ? { ...n, prev: tail.key } : n));
  frames.push(
    snap(both, head, `n.prev = current — link backward. Append is O(n) because of the walk.`, {
      highlights: { [node.key]: "target", [tail.key]: "target" },
      pointers: { current: tail.key },
      codeLine: DLL_LINE.linkPrev,
    })
  );
  return frames;
}

export function dllInsertAt(state, value, position) {
  const { nodes, head } = state;
  const count = orderedNodes(nodes, head).length;

  if (!Number.isInteger(position) || position < 0 || position > count) {
    return [
      snap(nodes, head, `Position ${position} is out of bounds — a list of ${count} node${count === 1 ? "" : "s"} accepts positions 0…${count}.`, {
        codeLine: DLL_LINE.atMiss,
        error: true,
      }),
    ];
  }
  if (position === 0) {
    return [snap(nodes, head, "position == 0 → this is exactly insertFirst.", { codeLine: DLL_LINE.atStart }), ...dllInsertFirst(state, value)];
  }

  const frames = [
    snap(nodes, head, `Insert ${value} at position ${position} — walk to the node at position ${position - 1}.`, {
      codeLine: DLL_LINE.atWalk,
    }),
  ];
  const ordered = orderedNodes(nodes, head);

  for (let index = 0; index < position - 1; index++) {
    frames.push(
      snap(nodes, head, `index = ${index} < ${position - 1} → current = ${ordered[index + 1].value}.`, {
        highlights: { [ordered[index].key]: "active" },
        pointers: { current: ordered[index].key },
        codeLine: DLL_LINE.atWalk,
      })
    );
  }

  const previous = ordered[position - 1];
  const after = previous.next;
  frames.push(
    snap(nodes, head, `current = ${previous.value} — the node immediately before position ${position}.`, {
      highlights: { [previous.key]: "target" },
      pointers: { current: previous.key },
      codeLine: DLL_LINE.atWalk,
    })
  );

  const node = makeNode(nodes, value, DLL_BASE);
  node.next = after;
  node.prev = previous.key;
  const withNew = [...copyNodes(nodes), node];
  frames.push(
    snap(withNew, head, "n.next = current.next and n.prev = current — the new node links to both neighbours first.", {
      highlights: { [node.key]: "target", [previous.key]: "target" },
      pointers: { current: previous.key, newNode: node.key },
      codeLine: DLL_LINE.atNext,
    })
  );

  let linked = withNew.map((n) => (n.key === previous.key ? { ...n, next: node.key } : n));
  if (after) {
    linked = linked.map((n) => (n.key === after ? { ...n, prev: node.key } : n));
    frames.push(
      snap(linked, head, "current.next.prev = n — the following node also points back at the new node.", {
        highlights: { [node.key]: "target", [after]: "target" },
        pointers: { current: previous.key },
        codeLine: DLL_LINE.atBack,
      })
    );
  }

  frames.push(
    snap(linked, head, `current.next = n — splice complete. The walk makes this O(n).`, {
      highlights: { [node.key]: "target", [previous.key]: "target" },
      pointers: { newNode: node.key },
      codeLine: DLL_LINE.atSplice,
    })
  );
  return frames;
}

export function dllDeleteFirst(state) {
  const { nodes, head } = state;
  if (!head) return [snap(nodes, head, "List is empty — nothing to delete.", { codeLine: DLL_LINE.delEmpty, error: true })];

  const headNode = nodes.find((node) => node.key === head);
  const nextKey = headNode.next;
  const frames = [
    snap(nodes, head, `Delete the first node (${headNode.value}) — head is already known, no walk needed.`, {
      highlights: { [head]: "danger" },
      pointers: { head: nextKey },
      codeLine: DLL_LINE.delHead,
    }),
    snap(nodes, nextKey, `head = head.next${nextKey ? " — the second node becomes the head." : " — the list becomes empty."}`, {
      pointers: { head: nextKey },
      codeLine: DLL_LINE.delHead,
    }),
  ];

  const remaining = copyNodes(nodes.filter((node) => node.key !== head)).map((node) =>
    node.key === nextKey ? { ...node, prev: null } : node
  );
  frames.push(
    snap(remaining, nextKey, `head.prev = null — the new first node must not point backwards. O(1).`, {
      pointers: { head: nextKey },
      codeLine: DLL_LINE.delPrev,
    })
  );
  return frames;
}

export function dllDeleteLast(state) {
  const { nodes, head } = state;
  if (!head) return [snap(nodes, head, "List is empty — nothing to delete.", { codeLine: DLL_LINE.delEmpty, error: true })];

  const ordered = orderedNodes(nodes, head);
  const frames = [snap(nodes, head, "Delete the last node — walk to the tail first.", { codeLine: DLL_LINE.lastWalk })];

  ordered.slice(0, -1).forEach((current) => {
    frames.push(
      snap(nodes, head, `${current.value}.next != null — keep walking.`, {
        highlights: { [current.key]: "active" },
        pointers: { current: current.key },
        codeLine: DLL_LINE.lastWalk,
      })
    );
  });

  const tail = ordered[ordered.length - 1];
  frames.push(
    snap(nodes, head, `Tail found: ${tail.value}. Its prev pointer gives the previous node directly.`, {
      highlights: { [tail.key]: "danger" },
      pointers: { current: tail.key },
      codeLine: DLL_LINE.lastWalk,
    })
  );

  if (!tail.prev) {
    const framesEmpty = [...frames, snap([], null, "It was the only node → head = null. The list is now empty.", { codeLine: DLL_LINE.lastOnly })];
    return framesEmpty;
  }

  const remaining = copyNodes(nodes.filter((node) => node.key !== tail.key)).map((node) =>
    node.key === tail.prev ? { ...node, next: null } : node
  );
  frames.push(
    snap(remaining, head, `current.prev.next = null — the previous node becomes the new tail. The unlink itself is O(1).`, {
      highlights: { [tail.prev]: "target" },
      codeLine: DLL_LINE.lastUnlink,
    })
  );
  return frames;
}

export function dllDeleteAt(state, position) {
  const { nodes, head } = state;
  const ordered = orderedNodes(nodes, head);

  if (!head) return [snap(nodes, head, "List is empty — nothing to delete.", { error: true })];
  if (!Number.isInteger(position) || position < 0 || position >= ordered.length) {
    return [
      snap(nodes, head, `Position ${position} is out of bounds — valid positions are 0…${ordered.length - 1}.`, {
        codeLine: DLL_LINE.atMiss,
        error: true,
      }),
    ];
  }
  if (position === 0) {
    return [snap(nodes, head, "position == 0 → this is deleteFirst.", {}), ...dllDeleteFirst(state)];
  }

  const frames = [snap(nodes, head, `Delete the node at position ${position} — walk to it.`, { codeLine: DLL_LINE.atWalk })];
  for (let index = 0; index < position; index++) {
    frames.push(
      snap(nodes, head, `index = ${index} < ${position} → current = ${ordered[index + 1].value}.`, {
        highlights: { [ordered[index].key]: "active" },
        pointers: { current: ordered[index].key },
        codeLine: DLL_LINE.atWalk,
      })
    );
  }

  const target = ordered[position];
  const previous = target.prev;
  const after = target.next;
  frames.push(
    snap(nodes, head, `Target found: ${target.value}. prev and next are both directly reachable.`, {
      highlights: { [target.key]: "danger" },
      pointers: { current: target.key },
      codeLine: DLL_LINE.atWalk,
    })
  );

  const linked = copyNodes(nodes.filter((node) => node.key !== target.key)).map((node) => {
    if (node.key === previous) return { ...node, next: after };
    if (node.key === after) return { ...node, prev: previous };
    return node;
  });
  frames.push(
    snap(linked, head, "prev.next = next and next.prev = prev — both neighbours point at each other again.", {
      highlights: { [previous]: "target", ...(after ? { [after]: "target" } : {}) },
      codeLine: DLL_LINE.atPrev,
    })
  );
  frames.push(snap(linked, head, "Node removed. The walk was O(n); the unlink was O(1)."));
  return frames;
}

export function dllTraverseForward(state) {
  const { nodes, head } = state;
  if (!head) return [snap(nodes, head, "The list is empty.", { error: true })];

  const frames = [snap(nodes, head, "Forward traversal — head → tail following next.", { aux: { out: [] }, codeLine: DLL_LINE.traverse })];
  const out = [];
  orderedNodes(nodes, head).forEach((node) => {
    out.push(node.value);
    frames.push(
      snap(nodes, head, `Visit ${node.value} → ${out.join(" ⇄ ")}`, {
        highlights: { [node.key]: "active" },
        pointers: { current: node.key },
        aux: { out: [...out] },
        codeLine: DLL_LINE.traverse,
      })
    );
  });
  frames.push(snap(nodes, head, `next == null — forward traversal complete: ${out.join(" ⇄ ")}`, { aux: { out, direction: "forward" } }));
  return frames;
}

export function dllTraverseBackward(state) {
  const { nodes, head } = state;
  if (!head) return [snap(nodes, head, "The list is empty.", { error: true })];

  const frames = [
    snap(nodes, head, "Backward traversal — the doubly list's advantage. Walk to the tail first.", {
      aux: { out: [] },
      codeLine: DLL_LINE.traverse,
    }),
  ];
  const ordered = orderedNodes(nodes, head);

  ordered.slice(0, -1).forEach((node) => {
    frames.push(
      snap(nodes, head, `Walk forward… current = ${node.value}.`, {
        highlights: { [node.key]: "active" },
        pointers: { current: node.key },
        aux: { out: [] },
        codeLine: DLL_LINE.traverse,
      })
    );
  });

  const out = [];
  for (let index = ordered.length - 1; index >= 0; index--) {
    const node = ordered[index];
    out.push(node.value);
    frames.push(
      snap(nodes, head, `Visit ${node.value} → ${out.join(" ⇄ ")}`, {
        highlights: { [node.key]: "active" },
        pointers: { current: node.key },
        aux: { out: [...out], direction: "backward" },
        codeLine: DLL_LINE.traverse,
      })
    );
  }

  frames.push(
    snap(nodes, head, `prev == null — back at the head. Backward traversal: ${out.join(" ⇄ ")}`, {
      aux: { out, direction: "backward" },
    })
  );
  return frames;
}
