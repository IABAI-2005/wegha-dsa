import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell, { NoteCard } from "../components/PageShell.jsx";
import {
  ComplexityPill,
  Controls,
  DataEditor,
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
import { parseInteger, parseIntegerList } from "../lib/parse.js";
import {
  CIRCULAR_CAPACITY,
  CIRCULAR_CODE,
  circularDequeue,
  circularDisplay,
  circularEnqueue,
  createCircularQueue,
  tailIndex,
} from "../lib/dsa/queue.js";

const OPS = [
  ["enqueue", "Enqueue", "arrowIn"],
  ["dequeue", "Dequeue", "arrowOut"],
  ["display", "Display", "eye"],
];

const INIT_VALUES = [4, 8, 15];

export default function CircularQueuePage() {
  const stepper = useStepper();
  const [{ slots, head, count }, setData] = useState(() => createCircularQueue(INIT_VALUES));
  const [draft, setDraft] = useState(INIT_VALUES.join(", "));
  const [op, setOp] = useState("enqueue");
  const [value, setValue] = useState("16");
  const [formError, setFormError] = useState(null);

  const frame = stepper.frame;
  const view = frame?.state ?? { slots, head, count };
  const highlights = frame?.highlights ?? {};
  const pointers = frame?.pointers ?? {};
  const aux = frame?.aux ?? {};
  const capacity = view.slots.length;

  const onApplyDraft = () => {
    const parsed = parseIntegerList(draft, { maxItems: CIRCULAR_CAPACITY });
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }
    setData(createCircularQueue(parsed.values));
    setDraft(parsed.values.join(", "));
    stepper.clear();
    setFormError(null);
  };

  const run = () => {
    setFormError(null);
    let frames;
    if (op === "enqueue") {
      const parsed = parseInteger(value, { label: "Value" });
      if (!parsed.ok) {
        setFormError(parsed.error);
        return;
      }
      frames = circularEnqueue(slots, head, count, parsed.value);
    } else if (op === "dequeue") {
      frames = circularDequeue(slots, head, count);
    } else {
      frames = circularDisplay(slots, head, count);
    }

    const committed = commitState(frames);
    if (committed) setData(committed);
    stepper.run(frames);
  };

  const headAt = pointers.headAt ?? view.head;
  const tailAt = pointers.tailAt ?? tailIndex(view.head, view.count, capacity);
  const writeAt = pointers.writeAt;
  const tail = tailIndex(view.head, view.count, capacity);

  return (
    <PageShell
      topic="circular"
      icon={<CircularIcon />}
      title="Circular Queue"
      description="The array bends into a ring: indices advance with modulo and wrap back to 0, so slots freed at the front are reused at the back. Fixed capacity, no wasted space, every operation O(1)."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">enqueue · dequeue</span>
          <span className="text-slate-700">·</span>
          <span className="font-mono text-[11px] text-slate-500">count distinguishes full from empty</span>
        </>
      }
      codeTitle="circular-queue.js — ring buffer"
      code={CIRCULAR_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="Why a count?" icon={<Icon name="layers" size={12} />}>
            In a ring, head == tail could mean empty or full. Tracking <code>count</code> removes the ambiguity:
            empty ⇔ count = 0, full ⇔ count = capacity.
          </NoteCard>
          <NoteCard title="The wrap" icon={<Icon name="reverse" size={12} />}>
            The write position is (head + count) % capacity. Once it passes the last index it continues at 0 — exactly
            the space the linear queue throws away.
          </NoteCard>
        </>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <OpGroup>
          {OPS.map(([id, label, icon]) => (
            <OpButton key={id} groupId="circular-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
              {label}
            </OpButton>
          ))}
        </OpGroup>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          {op === "enqueue" && (
            <Field label="Value">
              <input className={inputCls} type="number" value={value} onChange={(event) => setValue(event.target.value)} />
            </Field>
          )}
          <RunButton onClick={run} label={`Run ${OPS.find(([id]) => id === op)[1]}`} gradient="from-flare-400 to-brand-500" glow="rgba(232,121,249,0.4)" />
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="head" value={view.head} />
            <Stat label="tail" value={tail < 0 ? "∅" : tail} />
            <Stat label="count" value={`${view.count}/${capacity}`} />
          </div>
        </div>
        <div className="mt-4 border-t border-line pt-4">
          <DataEditor
            label="Initial contents (front → rear)"
            value={draft}
            onChange={setDraft}
            onApply={onApplyDraft}
            applyLabel="Load"
            hint={`up to ${CIRCULAR_CAPACITY} whole numbers`}
            inputClass="w-56"
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="mx-auto aspect-square w-full max-w-[360px]">
          <div className="relative h-full w-full">
            <div className="absolute inset-[7%] rounded-full border border-dashed border-line" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">capacity</span>
              <span className="text-2xl font-bold text-fg">{capacity}</span>
              <span className={`mt-1 font-mono text-[11px] ${view.count === capacity ? "text-rose-300" : "text-mint-300"}`}>
                {view.count} / {capacity} {view.count === capacity ? "full" : view.count === 0 ? "empty" : "used"}
              </span>
              {aux.wrapped && <span className="mt-1 rounded bg-brand-500/20 px-2 py-0.5 font-mono text-[9.5px] text-brand-300">wrapped</span>}
            </div>

            {view.slots.map((cell, index) => {
              const angle = (index / capacity) * Math.PI * 2 - Math.PI / 2;
              const left = 50 + Math.cos(angle) * 41;
              const top = 50 + Math.sin(angle) * 41;
              const role = cell ? highlights[cell.key] : null;
              const isHead = index === headAt;
              const isTail = index === tailAt && view.count > 0;
              const isWrite = index === writeAt;
              return (
                <div key={index} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${left}%`, top: `${top}%` }}>
                  <div className="relative flex flex-col items-center">
                    <div className="absolute -top-5 flex h-4 items-center gap-0.5">
                      {isHead && <PointerBadge tone="flare">h</PointerBadge>}
                      {isTail && !isHead && <PointerBadge tone="mint">t</PointerBadge>}
                      {isWrite && <PointerBadge tone="brand">w</PointerBadge>}
                    </div>
                    <AnimatePresence initial={false}>
                      {cell ? (
                        <motion.div
                          key={cell.key}
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ type: "spring", stiffness: 420, damping: 28 }}
                          className={`flex h-12 w-12 items-center justify-center rounded-xl border font-mono text-[13px] font-bold sm:h-14 sm:w-14 ${
                            role === "target"
                              ? "border-mint-400/60 bg-mint-400/15 text-mint-300 cell-target"
                              : role
                              ? `border-brand-400/50 bg-brand-500/15 text-brand-300 cell-${role}`
                              : "border-line bg-ink-800 text-slate-100"
                          }`}
                        >
                          {cell.value}
                        </motion.div>
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-line font-mono text-xs text-slate-600 sm:h-14 sm:w-14">
                          {index}
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex min-h-[24px] flex-wrap items-center justify-center gap-4 border-t border-line pt-3">
          {aux.dequeued !== undefined && <Stat label="dequeued" value={aux.dequeued} tone="text-amber-300" />}
          {aux.enqueued !== undefined && <Stat label="enqueued" value={aux.enqueued} tone="text-mint-300" />}
          {aux.writeIndex !== undefined && <Stat label="write at" value={aux.writeIndex} tone="text-brand-300" />}
          {aux.out ? <Stat label="logical order" value={aux.out.join(" · ")} tone="text-mint-300" /> : null}
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function CircularIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 3v4h-4" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}
