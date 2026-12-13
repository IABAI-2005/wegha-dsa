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
  PointerBadge,
  RunButton,
  Stat,
  inputCls,
} from "../components/ui.jsx";
import { useStepper } from "../lib/stepper.js";
import { commitState } from "../lib/frames.js";
import { parseToken, parseTokenList } from "../lib/parse.js";
import { STACK_CAPACITY, STACK_CODE, createStack, display, peek, pop, push, reverseString } from "../lib/dsa/stack.js";

const OPS = [
  ["push", "Push", "down"],
  ["pop", "Pop", "up"],
  ["peek", "Peek", "eye"],
  ["display", "Display", "list"],
  ["reverse", "Reverse String", "reverse"],
];

const INIT_VALUES = ["A", "U", "O"];

export default function StackPage() {
  const stepper = useStepper();
  const [{ cells, top }, setData] = useState(() => createStack(INIT_VALUES));
  const [draft, setDraft] = useState(INIT_VALUES.join(", "));
  const [op, setOp] = useState("push");
  const [value, setValue] = useState("H");
  const [word, setWord] = useState("DSA");
  const [formError, setFormError] = useState(null);

  const frame = stepper.frame;
  const view = frame?.state ?? { cells, top };
  const highlights = frame?.highlights ?? {};
  const pointers = frame?.pointers ?? {};
  const aux = frame?.aux ?? {};

  const onApplyDraft = () => {
    const parsed = parseTokenList(draft, { maxItems: STACK_CAPACITY, maxLength: 3 });
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }
    setData(createStack(parsed.values));
    setDraft(parsed.values.join(", "));
    stepper.clear();
    setFormError(null);
  };

  const run = () => {
    setFormError(null);
    let frames;

    if (op === "push") {
      const parsed = parseToken(value, { maxLength: 3, label: "Value" });
      if (!parsed.ok) {
        setFormError(parsed.error);
        return;
      }
      frames = push(cells, top, parsed.value);
    } else if (op === "pop") {
      frames = pop(cells, top);
    } else if (op === "peek") {
      frames = peek(cells, top);
    } else if (op === "display") {
      frames = display(cells, top);
    } else {
      const parsed = parseToken(word, { maxLength: STACK_CAPACITY, label: "Word" });
      if (!parsed.ok) {
        setFormError(parsed.error);
        return;
      }
      frames = reverseString(cells, top, parsed.value);
    }

    const committed = commitState(frames);
    if (committed) setData(committed);
    stepper.run(frames);
  };

  const topIndex = pointers.topIndex ?? view.top;
  const isEmpty = view.top < 0;

  return (
    <PageShell
      topic="stack"
      icon={<StackIcon />}
      title="Stack"
      description="LIFO — Last In, First Out. Like a stack of plates: push adds a plate on top, pop removes the top plate. Every operation touches only the top index, which is why each one is O(1)."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">push · pop · peek</span>
          <span className="text-slate-700">·</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">search</span>
        </>
      }
      codeTitle="stack.js — array implementation"
      code={STACK_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="Overflow & underflow" icon={<Icon name="x" size={12} />}>
            The array implementation has fixed capacity: pushing when top = capacity-1 overflows, popping when top = -1
            underflows. A linked-list stack never overflows.
          </NoteCard>
          <NoteCard title="Where stacks appear" icon={<Icon name="function" size={12} />}>
            Undo history, function-call stacks, expression evaluation, and reversing anything — try the Reverse String
            demo.
          </NoteCard>
        </>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <OpGroup>
          {OPS.map(([id, label, icon]) => (
            <OpButton key={id} groupId="stack-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
              {label}
            </OpButton>
          ))}
        </OpGroup>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          {op === "push" && (
            <Field label="Value">
              <input className={inputCls} value={value} maxLength={3} onChange={(event) => setValue(event.target.value)} />
            </Field>
          )}
          {op === "reverse" && (
            <Field label="Word to reverse">
              <input className={`${inputCls} w-36`} value={word} maxLength={STACK_CAPACITY} onChange={(event) => setWord(event.target.value)} />
            </Field>
          )}
          <RunButton
            onClick={run}
            label={`Run ${OPS.find(([id]) => id === op)[1]}`}
            gradient="from-mint-300 to-emerald-500"
            glow="rgba(16,185,129,0.5)"
            dark
          />
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="top" value={view.top} />
            <Stat label="size" value={view.top + 1} />
            <Stat label="capacity" value={STACK_CAPACITY} tone="text-slate-400" />
          </div>
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <DataEditor
            label="Your stack (bottom → top)"
            value={draft}
            onChange={setDraft}
            onApply={onApplyDraft}
            applyLabel="Load"
            hint={`up to ${STACK_CAPACITY} values`}
            inputClass="w-56"
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        {isEmpty && !frame ? (
          <EmptyHint>The stack is empty (top = -1). Push something to begin.</EmptyHint>
        ) : (
          <div className="mx-auto flex max-w-md flex-col-reverse gap-1.5">
            {view.cells.map((cell, index) => {
              const role = cell ? highlights[cell.key] : null;
              const isAboveTop = index > view.top;
              return (
                <div key={index} className={`flex items-center gap-3 ${isAboveTop ? "opacity-40" : ""}`}>
                  <span className="w-6 text-right font-mono text-[10px] text-slate-600">{index}</span>
                  <div className="relative h-11 flex-1">
                    <AnimatePresence initial={false}>
                      {cell ? (
                        <motion.div
                          key={cell.key}
                          layout
                          initial={{ opacity: 0, y: 26, scale: 0.85 }}
                          animate={{ opacity: role === "danger" ? 0.35 : 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -22, scale: 0.85 }}
                          transition={{ type: "spring", stiffness: 380, damping: 28 }}
                          className={`flex h-11 items-center justify-center rounded-lg border border-line bg-ink-800 font-mono text-sm font-bold text-slate-100 ${
                            role ? `cell-${role}` : ""
                          }`}
                        >
                          {cell.value}
                        </motion.div>
                      ) : (
                        <div key={`empty-${index}`} className="flex h-11 items-center justify-center rounded-lg border border-dashed border-line font-mono text-xs text-slate-600">
                          empty
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex w-20 items-center gap-1">
                    {index === topIndex && <PointerBadge tone="mint">top</PointerBadge>}
                    {pointers.walkIndex === index && <PointerBadge tone="brand">i</PointerBadge>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex min-h-[24px] flex-wrap items-center gap-4 border-t border-line pt-3">
          {aux.revOut !== undefined && <Stat label="output" value={`"${aux.revOut}"`} tone="text-mint-300" />}
          {aux.popped !== undefined && <Stat label="popped" value={aux.popped} tone="text-amber-300" />}
          {aux.peeked !== undefined && <Stat label="peek" value={aux.peeked} tone="text-mint-300" />}
          {aux.out ? <Stat label="top → bottom" value={aux.out.join(" · ")} tone="text-mint-300" /> : null}
          {isEmpty && <span className="font-mono text-[11px] text-slate-500">isEmpty() = true</span>}
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function StackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="5" y="15" width="14" height="4" rx="1" />
      <rect x="6.5" y="10" width="11" height="4" rx="1" />
      <rect x="8" y="5" width="8" height="4" rx="1" />
    </svg>
  );
}
