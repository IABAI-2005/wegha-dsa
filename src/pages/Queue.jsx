import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell, { NoteCard } from "../components/PageShell.jsx";
import {
  Btn,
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
import { parseInteger, parseIntegerList } from "../lib/parse.js";
import {
  QUEUE_BASE_ADDRESS,
  QUEUE_CAPACITY,
  QUEUE_CODE,
  QUEUE_ELEMENT_BYTES,
  createQueue,
  dequeue,
  display,
  enqueue,
  mergeQueues,
} from "../lib/dsa/queue.js";

const OPS = [
  ["enqueue", "Enqueue", "arrowIn"],
  ["dequeue", "Dequeue", "arrowOut"],
  ["display", "Display", "eye"],
  ["merge", "Merge Queues", "merge"],
];

const INIT_VALUES = [1, 2, 3];

export default function QueuePage({ go }) {
  const stepper = useStepper();
  const [{ slots, front, rear }, setData] = useState(() => createQueue(INIT_VALUES));
  const [draft, setDraft] = useState(INIT_VALUES.join(", "));
  const [other, setOther] = useState("11, 6");
  const [op, setOp] = useState("enqueue");
  const [value, setValue] = useState("5");
  const [formError, setFormError] = useState(null);

  const frame = stepper.frame;
  const view = frame?.state ?? { slots, front, rear };
  const highlights = frame?.highlights ?? {};
  const pointers = frame?.pointers ?? {};
  const aux = frame?.aux ?? {};

  const onApplyDraft = () => {
    const parsed = parseIntegerList(draft, { maxItems: QUEUE_CAPACITY });
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }
    setData(createQueue(parsed.values));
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
      frames = enqueue(slots, front, rear, parsed.value);
    } else if (op === "dequeue") {
      frames = dequeue(slots, front, rear);
    } else if (op === "display") {
      frames = display(slots, front, rear);
    } else {
      const parsedOther = parseIntegerList(other, { maxItems: QUEUE_CAPACITY });
      if (!parsedOther.ok) {
        setFormError(parsedOther.error);
        return;
      }
      frames = mergeQueues(slots, front, rear, parsedOther.values);
    }

    const committed = commitState(frames);
    if (committed) setData(committed);
    stepper.run(frames);
  };

  const frontAt = pointers.frontAt ?? view.front;
  const rearAt = pointers.rearAt ?? view.rear;
  const isEmpty = view.front === -1 || view.front > view.rear;
  const size = isEmpty ? 0 : view.rear - view.front + 1;

  return (
    <PageShell
      topic="queue"
      icon={<QueueIcon />}
      title="Queue"
      description="FIFO — First In, First Out. Enqueue enters at the rear, dequeue leaves from the front, and neither ever shifts the other elements. This linear implementation is O(1) — but it wastes the slots left behind."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">enqueue · dequeue</span>
          <span className="text-slate-700">·</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">search</span>
        </>
      }
      codeTitle="queue.js — linear array queue"
      code={QUEUE_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="front & rear" icon={<Icon name="pointer" size={12} />}>
            Initially front = rear = -1. The first enqueue sets both to 0; every dequeue only advances front. Watch the
            abandoned slots behind the front pointer.
          </NoteCard>
          <NoteCard title="Why circular queues exist" icon={<Icon name="reverse" size={12} />}>
            When rear hits the last index, enqueue fails even though the front-side slots are free.
            <Btn size="sm" tone="brand" className="mt-2" icon="arrowRight" onClick={() => go("circular")}>
              Open Circular Queue
            </Btn>
          </NoteCard>
        </>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <OpGroup>
          {OPS.map(([id, label, icon]) => (
            <OpButton key={id} groupId="queue-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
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
          {op === "merge" && (
            <Field label="Queue 2 (front → rear)">
              <input className={`${inputCls} w-32`} value={other} onChange={(event) => setOther(event.target.value)} />
            </Field>
          )}
          <RunButton
            onClick={run}
            label={`Run ${OPS.find(([id]) => id === op)[1]}`}
            gradient="from-amber-300 to-orange-500"
            glow="rgba(245,158,11,0.45)"
            dark
          />
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="front" value={view.front} />
            <Stat label="rear" value={view.rear} />
            <Stat label="size" value={size} />
          </div>
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <DataEditor
            label="Your queue (front → rear)"
            value={draft}
            onChange={setDraft}
            onApply={onApplyDraft}
            applyLabel="Load"
            hint={`up to ${QUEUE_CAPACITY} whole numbers`}
            inputClass="w-56"
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        {isEmpty && !aux.merging ? (
          <EmptyHint>The queue is empty (front &gt; rear) — enqueue something.</EmptyHint>
        ) : (
          <>
            <div className="mb-2 flex justify-between font-mono text-[10px] tracking-wider text-slate-500 uppercase">
              <span>← exit (front)</span>
              <span>entry (rear) →</span>
            </div>
            <div className="overflow-x-auto pb-3 pt-7">
              <div className="flex min-w-max gap-2 px-1">
                {view.slots.map((cell, index) => {
                  const role = cell ? highlights[cell.key] : null;
                  const consumed = cell?.consumed;
                  return (
                    <div key={index} className="relative flex flex-col items-center">
                      <div className="absolute -top-6 flex h-5 items-center gap-1">
                        <AnimatePresence>
                          {index === frontAt && (
                            <motion.span layoutId="q-front" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded bg-flare-400 px-1.5 font-mono text-[9.5px] font-bold text-white">
                              front
                            </motion.span>
                          )}
                          {index === rearAt && (
                            <motion.span layoutId="q-rear" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded bg-mint-400 px-1.5 font-mono text-[9.5px] font-bold text-ink-950">
                              rear
                            </motion.span>
                          )}
                          {pointers.walk === index && <PointerBadge tone="brand">i</PointerBadge>}
                        </AnimatePresence>
                      </div>

                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: consumed ? 0.3 : role === "danger" ? 0.4 : 1, scale: 1 }}
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                        className={`flex h-14 w-14 items-center justify-center rounded-lg border font-mono text-sm font-bold ${
                          !cell
                            ? "border-dashed border-line text-slate-600"
                            : consumed
                            ? "border-line bg-ink-950/40 text-slate-600 line-through"
                            : "border-line bg-ink-800 text-slate-100"
                        } ${role && !consumed ? `cell-${role}` : ""}`}
                      >
                        {cell ? cell.value : "·"}
                      </motion.div>

                      <span className="mt-1.5 font-mono text-[10px] text-slate-500">{index}</span>
                      <span className="font-mono text-[8.5px] text-slate-600">
                        {cell && !consumed ? "0x" + (QUEUE_BASE_ADDRESS + index * QUEUE_ELEMENT_BYTES).toString(16).toUpperCase() : "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {aux.merging && (
          <div className="mt-3 space-y-2 border-t border-line pt-3">
            <p className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">queue 2: {aux.q2?.join(" · ") || "empty"}</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">result:</span>
              <div className="flex flex-wrap gap-1.5">
                {(aux.result ?? []).map((v, index) => (
                  <motion.span
                    key={`${index}-${v}`}
                    initial={{ opacity: 0, y: 12, scale: 0.7 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/10 font-mono text-sm font-bold text-amber-300"
                  >
                    {v}
                  </motion.span>
                ))}
                {(aux.result ?? []).length === 0 && <span className="font-mono text-xs text-slate-600">empty</span>}
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex min-h-[24px] flex-wrap items-center gap-4 border-t border-line pt-3">
          {aux.dequeued !== undefined && <Stat label="dequeued" value={aux.dequeued} tone="text-amber-300" />}
          {aux.enqueued !== undefined && <Stat label="enqueued" value={aux.enqueued} tone="text-mint-300" />}
          {aux.out ? <Stat label="front → rear" value={aux.out.join(" · ")} tone="text-mint-300" /> : null}
          <span className="ml-auto font-mono text-[11px] text-slate-500">
            {isEmpty ? "empty" : `size = ${size} · wasted slots before front = ${view.front}`}
          </span>
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function QueueIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="9" width="4.5" height="6" rx="1" />
      <rect x="9.5" y="9" width="4.5" height="6" rx="1" />
      <rect x="16.5" y="9" width="4.5" height="6" rx="1" />
    </svg>
  );
}
