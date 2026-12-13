import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell, { NoteCard } from "../components/PageShell.jsx";
import {
  ComplexityPill,
  Controls,
  DataEditor,
  EmptyHint,
  Field,
  Icon,
  Narration,
  OpButton,
  OpGroup,
  RunButton,
  Stat,
  inputCls,
} from "../components/ui.jsx";
import { useStepper } from "../lib/stepper.js";
import { commitState } from "../lib/frames.js";
import { parseInteger, parseIntegerList } from "../lib/parse.js";
import {
  DLL_CODE,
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
} from "../lib/dsa/list.js";

const OPS = [
  ["insertFirst", "Insert First", "first"],
  ["append", "Append (last)", "end"],
  ["insertAtPos", "Insert at Position", "node"],
  ["deleteFirst", "Delete First", "trash"],
  ["deleteLast", "Delete Last", "trash"],
  ["deleteAtPos", "Delete at Position", "trash"],
  ["traverseF", "Traverse →", "eye"],
  ["traverseB", "Traverse ←", "reverse"],
];

const INIT_VALUES = [10, 20, 30];
const MAX_NODES = 10;

export default function DoublyListPage() {
  const stepper = useStepper();
  const [state, setState] = useState(() => createList(INIT_VALUES, { doubly: true }));
  const [draft, setDraft] = useState(INIT_VALUES.join(", "));
  const [op, setOp] = useState("insertFirst");
  const [value, setValue] = useState("5");
  const [pos, setPos] = useState("2");
  const [formError, setFormError] = useState(null);

  const frame = stepper.frame;
  const view = frame?.state ?? state;
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};

  const applyDraft = () => {
    const parsed = parseIntegerList(draft, { maxItems: MAX_NODES });
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }
    setState(createList(parsed.values, { doubly: true }));
    setDraft(parsed.values.join(", "));
    stepper.clear();
    setFormError(null);
  };

  const run = () => {
    setFormError(null);
    let frames;
    const count = view.nodes.length;

    if (op === "insertFirst" || op === "append") {
      const parsed = parseInteger(value, { label: "Value" });
      if (!parsed.ok) return setFormError(parsed.error);
      if (count >= MAX_NODES) return setFormError(`The visualizer holds up to ${MAX_NODES} nodes — delete one first.`);
      frames = op === "insertFirst" ? dllInsertFirst(state, parsed.value) : dllAppend(state, parsed.value);
    } else if (op === "insertAtPos") {
      const parsedValue = parseInteger(value, { label: "Value" });
      if (!parsedValue.ok) return setFormError(parsedValue.error);
      const parsedPos = parseInteger(pos, { min: 0, max: count, label: "Position" });
      if (!parsedPos.ok) return setFormError(parsedPos.error);
      if (count >= MAX_NODES) return setFormError(`The visualizer holds up to ${MAX_NODES} nodes.`);
      frames = dllInsertAt(state, parsedValue.value, parsedPos.value);
    } else if (op === "deleteAtPos") {
      const parsedPos = parseInteger(pos, { min: 0, max: Math.max(count - 1, 0), label: "Position" });
      if (!parsedPos.ok) return setFormError(parsedPos.error);
      frames = dllDeleteAt(state, parsedPos.value);
    } else if (op === "deleteFirst") {
      frames = dllDeleteFirst(state);
    } else if (op === "deleteLast") {
      frames = dllDeleteLast(state);
    } else if (op === "traverseF") {
      frames = dllTraverseForward(state);
    } else {
      frames = dllTraverseBackward(state);
    }

    const committed = commitState(frames);
    if (committed) {
      setState(committed);
      setDraft(listValues(committed).join(", "));
    }
    stepper.run(frames);
  };

  const ordered = orderedNodes(view.nodes, view.head);
  const map = new Map(view.nodes.map((node) => [node.key, node]));
  const floating = view.nodes.filter((node) => !ordered.some((entry) => entry.key === node.key));
  const addrOf = (key) => (key ? map.get(key)?.addr ?? "?" : "null");
  const showValue = ["insertFirst", "append", "insertAtPos"].includes(op);
  const showPos = ["insertAtPos", "deleteAtPos"].includes(op);

  return (
    <PageShell
      topic="doubly"
      icon={<DllIcon />}
      title="Doubly Linked List"
      description="Every node carries two pointers — prev and next (Doubly Linked List session). That makes traversal bidirectional and deletion cheaper once the node is known, at the cost of one extra pointer per node and twice the link bookkeeping."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">insert first · delete first</span>
          <span className="text-slate-700">·</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">append · insert/delete at position</span>
        </>
      }
      codeTitle="doubly linked list — session code"
      code={DLL_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="Cost at a glance" icon={<Icon name="timer" size={12} />}>
            Insert first <b>O(1)</b> — head is already known. Append <b>O(n)</b> — walk to the last node. Insert at
            position <b>O(n)</b> — walk to the node before it. Delete-last is easier than in a singly list: each node
            already knows its predecessor.
          </NoteCard>
          <NoteCard title="Order of linking" icon={<Icon name="swap" size={12} />}>
            Set <code>n.next</code> and <code>n.prev</code> first, then fix the neighbours. Changing{" "}
            <code>current.next</code> before saving it loses the rest of the chain.
          </NoteCard>
        </>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <OpGroup>
          {OPS.map(([id, label, icon]) => (
            <OpButton key={id} groupId="dll-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
              {label}
            </OpButton>
          ))}
        </OpGroup>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          {showValue && (
            <Field label="New value">
              <input className={inputCls} type="number" value={value} onChange={(event) => setValue(event.target.value)} />
            </Field>
          )}
          {showPos && (
            <Field label="Position">
              <input className={inputCls} type="number" value={pos} onChange={(event) => setPos(event.target.value)} />
            </Field>
          )}
          <RunButton onClick={run} label="Run" gradient="from-flare-400 to-rose-500" glow="rgba(232,121,249,0.8)" />
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="head" value={view.head ? map.get(view.head)?.value : "null"} />
            <Stat label="nodes" value={view.nodes.length} />
          </div>
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <DataEditor
            label="Your list (head → tail)"
            value={draft}
            onChange={setDraft}
            onApply={applyDraft}
            applyLabel="Load"
            hint={`up to ${MAX_NODES} whole numbers`}
            inputClass="w-64"
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        {ordered.length === 0 && floating.length === 0 ? (
          <EmptyHint>The list is empty — load values or insert a node to begin.</EmptyHint>
        ) : (
          <>
            <div className="overflow-x-auto pb-10 pt-9">
              <div className="flex min-w-max items-center px-1">
                <AnimatePresence initial={false}>
                  {ordered.map((node, index) => (
                    <div key={node.key} className="flex items-center">
                      <DllNode
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.current === node.key ? "current" : ptr.newNode === node.key ? "newNode" : null}
                        isHead={view.head === node.key}
                        prevLabel={addrOf(node.prev)}
                        nextLabel={addrOf(node.next)}
                      />
                      {index < ordered.length - 1 ? <DoubleArrow /> : <EndCap />}
                    </div>
                  ))}
                </AnimatePresence>
                {ordered.length === 0 && <span className="font-mono text-sm text-slate-500">head → null</span>}
              </div>
            </div>

            {floating.length > 0 && (
              <div className="mt-2 rounded-xl border border-dashed border-mint-400/40 bg-mint-400/5 p-4">
                <p className="mb-3 font-mono text-[10px] tracking-wider text-mint-300/80 uppercase">
                  new node — in memory, not yet linked
                </p>
                <div className="flex gap-4">
                  <AnimatePresence>
                    {floating.map((node) => (
                      <DllNode
                        key={node.key}
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.newNode === node.key ? "newNode" : null}
                        prevLabel={addrOf(node.prev)}
                        nextLabel={addrOf(node.next)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-3 flex min-h-[24px] flex-wrap items-center gap-4 border-t border-line pt-3">
          {frame?.aux?.out ? (
            <Stat
              label={frame?.aux?.direction === "backward" ? "tail → head" : "head → tail"}
              value={frame.aux.out.join(" ⇄ ") || "—"}
              tone="text-mint-300"
            />
          ) : null}
          <span className="ml-auto font-mono text-[11px] text-slate-500">{view.nodes.length} node{view.nodes.length === 1 ? "" : "s"} allocated</span>
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function DllNode({ node, role, pointer, isHead, prevLabel, nextLabel }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.6, y: -30 }}
      animate={{
        opacity: role === "danger" ? 0.3 : 1,
        scale: 1,
        y: 0,
        transition: { type: "spring", stiffness: 380, damping: 28 },
      }}
      exit={{ opacity: 0, scale: 0.4, y: 40, transition: { duration: 0.25 } }}
      className="relative"
    >
      <div className="absolute -top-8 left-0 flex h-6 items-center gap-1">
        <AnimatePresence>
          {isHead && (
            <motion.span
              layoutId="dll-head"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="flex items-center gap-1"
            >
              <span className="rounded-md bg-flare-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950">HEAD</span>
              <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
                <path d="M8 0 L8 8 M4.5 5 L8 9 L11.5 5" stroke="#e879f9" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </motion.span>
          )}
        </AnimatePresence>
        {pointer === "newNode" && (
          <span className="rounded-md bg-mint-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950">newNode</span>
        )}
      </div>
      {pointer === "current" && (
        <motion.span
          layoutId="dll-cur"
          className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-md bg-brand-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white"
        >
          current
        </motion.span>
      )}

      <motion.div
        animate={{
          boxShadow: role
            ? role === "target"
              ? "0 0 0 2px rgba(52,211,153,0.9), 0 0 24px rgba(52,211,153,0.5)"
              : role === "danger"
              ? "0 0 0 2px rgba(248,113,113,0.9), 0 0 24px rgba(248,113,113,0.5)"
              : "0 0 0 2px rgba(129,140,248,0.9), 0 0 24px rgba(99,102,241,0.55)"
            : "0 0 0 0px rgba(0,0,0,0)",
        }}
        transition={{ duration: 0.2 }}
        className="flex overflow-hidden rounded-lg border border-slate-500/40 font-mono"
      >
        <span className="flex h-14 w-14 flex-col items-center justify-center bg-ink-850/90">
          <span className="text-[8px] tracking-wider text-slate-500 uppercase">prev</span>
          <span className={`text-[9px] ${prevLabel === "null" ? "text-slate-500" : "text-flare-300"}`}>{prevLabel}</span>
        </span>
        <span className="flex h-14 w-12 items-center justify-center bg-ink-800/90 text-base font-bold text-fg">{node.value}</span>
        <span className="flex h-14 w-14 flex-col items-center justify-center bg-ink-850/90">
          <span className="text-[8px] tracking-wider text-slate-500 uppercase">next</span>
          <span className={`text-[9px] ${nextLabel === "null" ? "text-slate-500" : "text-brand-300"}`}>{nextLabel}</span>
        </span>
      </motion.div>
      <span className="mt-1 block text-center font-mono text-[9px] text-slate-600">{node.addr}</span>
    </motion.div>
  );
}

function DoubleArrow() {
  return (
    <svg width="36" height="26" viewBox="0 0 36 26" className="shrink-0" aria-hidden="true">
      <line x1="1" y1="8" x2="27" y2="8" stroke="#818cf8" strokeWidth="2" />
      <path d="M26 3.5 L34 8 L26 12.5 Z" fill="#818cf8" />
      <line x1="9" y1="18" x2="35" y2="18" stroke="#e879f9" strokeWidth="2" />
      <path d="M10 13.5 L2 18 L10 22.5 Z" fill="#e879f9" />
    </svg>
  );
}

function EndCap() {
  return <span className="ml-2 font-mono text-[10px] text-slate-500">null</span>;
}

function DllIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="9" width="6" height="6" rx="1.2" />
      <rect x="14.5" y="9" width="6" height="6" rx="1.2" />
      <path d="M8.5 11h6M14.5 13h-6" strokeLinecap="round" />
    </svg>
  );
}
