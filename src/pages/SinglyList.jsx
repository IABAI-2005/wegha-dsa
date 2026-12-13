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
  SLL_CODE,
  createList,
  listValues,
  orderedNodes,
  sllDelete,
  sllInsertAfter,
  sllInsertEnd,
  sllInsertFirst,
  sllSearch,
  sllTraverse,
} from "../lib/dsa/list.js";

const OPS = [
  ["insertFirst", "Insert First", "first"],
  ["insertEnd", "Insert End", "end"],
  ["insertAfter", "Insert After", "node"],
  ["delete", "Delete", "trash"],
  ["search", "Search", "search"],
  ["traverse", "Traverse", "eye"],
];

const INIT_VALUES = [10, 20, 30];
const MAX_NODES = 10;

export default function SinglyListPage() {
  const stepper = useStepper();
  const [state, setState] = useState(() => createList(INIT_VALUES));
  const [draft, setDraft] = useState(INIT_VALUES.join(", "));
  const [op, setOp] = useState("insertFirst");
  const [value, setValue] = useState("5");
  const [target, setTarget] = useState("20");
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
    setState(createList(parsed.values));
    setDraft(parsed.values.join(", "));
    stepper.clear();
    setFormError(null);
  };

  const run = () => {
    setFormError(null);
    let frames;

    if (op === "insertFirst" || op === "insertEnd") {
      const parsed = parseInteger(value, { label: "Value" });
      if (!parsed.ok) {
        setFormError(parsed.error);
        return;
      }
      if (view.nodes.length >= MAX_NODES) {
        setFormError(`The visualizer holds up to ${MAX_NODES} nodes — delete one first.`);
        return;
      }
      frames = op === "insertFirst" ? sllInsertFirst(state, parsed.value) : sllInsertEnd(state, parsed.value);
    } else if (op === "insertAfter") {
      const parsedValue = parseInteger(value, { label: "New value" });
      const parsedTarget = parseInteger(target, { label: "After value" });
      if (!parsedValue.ok) return setFormError(parsedValue.error);
      if (!parsedTarget.ok) return setFormError(parsedTarget.error);
      if (view.nodes.length >= MAX_NODES) return setFormError(`The visualizer holds up to ${MAX_NODES} nodes.`);
      frames = sllInsertAfter(state, parsedTarget.value, parsedValue.value);
    } else if (op === "delete" || op === "search") {
      const parsed = parseInteger(target, { label: op === "delete" ? "Value to delete" : "Value to find" });
      if (!parsed.ok) return setFormError(parsed.error);
      frames = op === "delete" ? sllDelete(state, parsed.value) : sllSearch(state, parsed.value);
    } else {
      frames = sllTraverse(state);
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
  const showValue = ["insertFirst", "insertEnd", "insertAfter"].includes(op);
  const showTarget = ["insertAfter", "delete", "search"].includes(op);

  return (
    <PageShell
      topic="singly"
      icon={<ListIcon />}
      title="Singly Linked List"
      description="A chain of nodes scattered across memory (Lecture 4). Each node holds a value plus a next pointer to the following node; head marks the entry point and the tail's next is null. Insertions and deletions rewire pointers instead of shifting elements."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">insert first · delete head</span>
          <span className="text-slate-700">·</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">traverse · search · insert end</span>
        </>
      }
      codeTitle="singly linked list — pseudocode"
      code={SLL_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="Linked list vs array" icon={<Icon name="compare" size={12} />}>
            Nodes are allocated one at a time, so there is no capacity limit and no shifting. The price is sequential
            access: reaching index i means following i links.
          </NoteCard>
          <NoteCard title="Watch the pointers" icon={<Icon name="pointer" size={12} />}>
            A new node starts unlinked in the floating area. Follow <code>newNode.next</code> first, then{" "}
            <code>current.next</code> — linking in the wrong order loses the rest of the list.
          </NoteCard>
        </>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <OpGroup>
          {OPS.map(([id, label, icon]) => (
            <OpButton key={id} groupId="sll-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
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
          {showTarget && (
            <Field label={op === "insertAfter" ? "Insert after value" : op === "delete" ? "Value to delete" : "Value to find"}>
              <input className={inputCls} type="number" value={target} onChange={(event) => setTarget(event.target.value)} />
            </Field>
          )}
          <RunButton onClick={run} label="Run" />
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
          <EmptyHint>The list is empty — head points to null. Load values or insert a node to begin.</EmptyHint>
        ) : (
          <>
            <div className="overflow-x-auto pb-10 pt-9">
              <div className="flex min-w-max items-center px-1">
                <AnimatePresence initial={false}>
                  {ordered.map((node, index) => (
                    <div key={node.key} className="flex items-center">
                      <SllNode
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.current === node.key ? "current" : ptr.prev === node.key ? "prev" : null}
                        isHead={view.head === node.key}
                        nextLabel={addrOf(node.next)}
                      />
                      {index < ordered.length - 1 ? <Arrow /> : <EndCap />}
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
                      <SllNode
                        key={node.key}
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.newNode === node.key ? "newNode" : null}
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
            <Stat label="head → tail" value={frame.aux.out.join(" → ") || "—"} tone="text-mint-300" />
          ) : null}
          {frame?.aux?.index !== undefined && <Stat label="position" value={frame.aux.index} tone="text-brand-300" />}
          <span className="ml-auto font-mono text-[11px] text-slate-500">{view.nodes.length} node{view.nodes.length === 1 ? "" : "s"} allocated</span>
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function Arrow() {
  return (
    <svg width="34" height="14" viewBox="0 0 34 14" className="shrink-0" aria-hidden="true">
      <line x1="1" y1="7" x2="26" y2="7" stroke="url(#sllgrad)" strokeWidth="2" />
      <path d="M25 2.5 L33 7 L25 11.5 Z" fill="#818cf8" />
      <defs>
        <linearGradient id="sllgrad" x1="0" x2="1">
          <stop offset="0" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function SllNode({ node, role, pointer, isHead, nextLabel }) {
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
      <div className="absolute -top-8 left-0 flex h-6 items-center">
        <AnimatePresence>
          {isHead && (
            <motion.span
              layoutId="sll-head"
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
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-md bg-mint-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950"
          >
            newNode
          </motion.span>
        )}
      </div>
      {pointer === "current" && (
        <motion.span
          layoutId="sll-cur"
          className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-md bg-brand-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white"
        >
          current
        </motion.span>
      )}
      {pointer === "prev" && (
        <motion.span
          layoutId="sll-prev"
          className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-md bg-slate-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950"
        >
          prev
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
        <span className="flex h-14 w-14 items-center justify-center bg-ink-800/90 text-base font-bold text-fg">{node.value}</span>
        <span className="flex h-14 w-16 flex-col items-center justify-center border-l border-slate-600/50 bg-ink-850/90">
          <span className="text-[8px] tracking-wider text-slate-500 uppercase">next</span>
          <span className={`text-[9px] ${nextLabel === "null" ? "text-slate-500" : "text-brand-300"}`}>{nextLabel}</span>
        </span>
      </motion.div>
      <span className="mt-1 block text-center font-mono text-[9px] text-slate-600">{node.addr}</span>
    </motion.div>
  );
}

function EndCap() {
  return (
    <span className="ml-2 rounded-md border border-line bg-ink-900/60 px-2 py-1 font-mono text-[10px] text-slate-500">
      null
    </span>
  );
}

function ListIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="9" width="6" height="6" rx="1.2" />
      <rect x="14.5" y="9" width="6" height="6" rx="1.2" />
      <path d="M8.5 12h6" strokeLinecap="round" />
      <path d="M15.5 14.5 L18.5 12 L15.5 9.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
