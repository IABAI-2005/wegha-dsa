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
import { F } from "../lib/frames.js";
import { parseInteger, parseIntegerList } from "../lib/parse.js";
import { bubbleSortTrace, binarySearchTrace, linearSearchTrace, shuffled } from "../lib/dsa/search.js";

const BUBBLE_CODE = [
  "for pass = 0 to n - 2:",
  "  swapped = false",
  "  for i = 0 to n - 2 - pass:",
  "    if arr[i] > arr[i + 1]:",
  "      swap(arr[i], arr[i + 1])",
  "      swapped = true",
  "  if not swapped: break        // early exit",
];

const LINEAR_CODE = [
  "linearSearch(arr, target):",
  "  for i = 0 to n - 1:",
  "    if arr[i] == target:",
  "      return i                 // found",
  "  return -1                    // not found",
];

const BINARY_CODE = [
  "binarySearch(sortedArr, target):   // sorted input required",
  "  low = 0, high = n - 1",
  "  while low <= high:",
  "    mid = floor((low + high) / 2)",
  "    if arr[mid] == target: return mid",
  "    if arr[mid] < target: low = mid + 1",
  "    else:                 high = mid - 1",
  "  return -1",
];

const TABS = [
  ["bubble", "Bubble Sort", "sort"],
  ["linear", "Linear Search", "search"],
  ["binary", "Binary Search", "chart"],
];

const BAR_VALUES = [29, 10, 37, 5, 22, 14, 33, 8];
const LINEAR_VALUES = [24, 7, 41, 13, 7, 30, 19];
const BINARY_VALUES = [3, 8, 12, 19, 25, 31, 40, 47, 55, 62];

/* --------------------------- trace → frame mapping -------------------------- */

function bubbleFrames(values) {
  const { steps, comparisons, swaps } = bubbleSortTrace(values);
  return steps.map((step) => {
    const base = { aux: { compare: step.compare, sortedFrom: step.sortedFrom, comparisons, swaps } };
    if (step.phase === "start") {
      return F({ arr: step.array }, `Bubble sort ${values.length} values — each pass pushes the largest remaining value to the end.`, { ...base, codeLine: 0 });
    }
    if (step.phase === "compare") {
      const [left, right] = step.compare;
      return F({ arr: step.array }, `Compare arr[${left}] = ${step.array[left]} with arr[${right}] = ${step.array[right]}.`, { ...base, codeLine: 3 });
    }
    if (step.phase === "swap") {
      const [left, right] = step.compare;
      return F({ arr: step.array }, `Out of order → swap arr[${left}] and arr[${right}].`, { ...base, aux: { ...base.aux, swapped: step.compare }, codeLine: 4 });
    }
    if (step.phase === "pass-end") {
      return F({ arr: step.array }, `Pass ${step.pass + 1} finished — the largest remaining value is locked at index ${values.length - 1 - step.pass}.`, { ...base, codeLine: 6 });
    }
    if (step.phase === "early-exit") {
      return F({ arr: step.array }, "No swaps in this pass — the array is sorted, so we exit early. Best case O(n).", { ...base, codeLine: 6 });
    }
    return F({ arr: step.array }, `Sorted in ascending order after ${comparisons} comparisons and ${swaps} swaps.`, { ...base, codeLine: 6 });
  });
}

function linearFrames(values, target) {
  const { steps, comparisons } = linearSearchTrace(values, target);
  const intro = F({ arr: [...values] }, `Linear search for ${target} — check every element from index 0. O(n).`, {
    codeLine: 0,
    aux: { comparisons: 0 },
  });
  const mapped = steps.map((step) => {
    if (step.phase === "found") {
      return F({ arr: [...values] }, `arr[${step.index}] = ${step.value} — found after ${step.comparisons} comparison${step.comparisons === 1 ? "" : "s"}.`, {
        codeLine: 3,
        aux: { probe: step.index, found: true, comparisons: step.comparisons },
      });
    }
    if (step.phase === "compare") {
      return F({ arr: [...values] }, `arr[${step.index}] = ${step.value} ≠ ${target} — move to the next index.`, {
        codeLine: 1,
        aux: { probe: step.index, comparisons: step.comparisons },
      });
    }
    return F({ arr: [...values] }, `${target} is not in the array → return -1. Worst case O(n), ${comparisons} comparisons.`, {
      codeLine: 4,
      aux: { failed: true, comparisons },
    });
  });
  return [intro, ...mapped];
}

function binaryFrames(values, target) {
  const { steps, comparisons } = binarySearchTrace(values, target);
  const intro = F({ arr: [...values] }, `Binary search for ${target} — the array is sorted, so each probe discards half the range. O(log n).`, {
    codeLine: 0,
    aux: { low: 0, high: values.length - 1, comparisons: 0 },
  });
  const mapped = steps.map((step) => {
    if (step.phase === "found") {
      return F({ arr: [...values] }, `arr[${step.mid}] = ${target} — found at index ${step.mid} in ${step.comparisons} probe${step.comparisons === 1 ? "" : "s"}.`, {
        codeLine: 4,
        aux: { low: step.low, high: step.high, mid: step.mid, found: true, comparisons: step.comparisons },
      });
    }
    if (step.phase === "right") {
      return F({ arr: [...values] }, `mid = ${step.mid}: arr[${step.mid}] = ${values[step.mid]} < ${target} → discard the left half, low = ${step.mid + 1}.`, {
        codeLine: 5,
        aux: { low: step.mid + 1, high: step.high, mid: step.mid, comparisons: step.comparisons },
      });
    }
    if (step.phase === "left") {
      return F({ arr: [...values] }, `mid = ${step.mid}: arr[${step.mid}] = ${values[step.mid]} > ${target} → discard the right half, high = ${step.mid - 1}.`, {
        codeLine: 6,
        aux: { low: step.low, high: step.mid - 1, mid: step.mid, comparisons: step.comparisons },
      });
    }
    return F({ arr: [...values] }, `low > high — the range is empty. ${target} is not present → return -1 after ${comparisons} probes.`, {
      codeLine: 7,
      aux: { failed: true, comparisons },
    });
  });
  return [intro, ...mapped];
}

/* ----------------------------------- page ----------------------------------- */

export default function AlgorithmsPage() {
  const [tab, setTab] = useState("bubble");
  return (
    <div className="flex flex-col gap-5">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-extrabold tracking-tight text-fg sm:text-[28px]">Algorithms</h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-slate-400">
          Sorting and searching from the course calendar. Compare the two searches: linear checks everything (O(n)),
          binary halves the range every step (O(log n)) — but only works on sorted data.
        </p>
      </motion.div>
      <OpGroup className="w-fit" >
        {TABS.map(([id, label, icon]) => (
          <OpButton key={id} groupId="algo-tabs" active={tab === id} icon={icon} onClick={() => setTab(id)}>
            {label}
          </OpButton>
        ))}
      </OpGroup>
      {tab === "bubble" && <BubbleTab />}
      {tab === "linear" && <LinearTab />}
      {tab === "binary" && <BinaryTab />}
    </div>
  );
}

function useArrayInput(initial) {
  const [values, setValues] = useState(initial);
  const [draft, setDraft] = useState(initial.join(", "));
  const [formError, setFormError] = useState(null);

  const apply = (transform = (list) => list) => {
    const parsed = parseIntegerList(draft, { maxItems: 16 });
    if (!parsed.ok) {
      setFormError(parsed.error);
      return null;
    }
    const next = transform(parsed.values);
    setValues(next);
    setDraft(next.join(", "));
    setFormError(null);
    return next;
  };

  return { values, setValues, draft, setDraft, formError, setFormError, apply };
}

/* --------------------------------- bubble tab ------------------------------- */

function BubbleTab() {
  const stepper = useStepper();
  const { values, setValues, draft, setDraft, formError, setFormError, apply } = useArrayInput(BAR_VALUES);
  const frame = stepper.frame;
  const view = frame?.state?.arr ?? values;
  const max = Math.max(...view, 1);

  const run = () => {
    const list = apply();
    if (!list) return;
    stepper.run(bubbleFrames(list));
  };

  const shuffle = () => {
    const next = shuffled(values);
    setValues(next);
    setDraft(next.join(", "));
    stepper.clear();
  };

  return (
    <PageShell
      topic="algorithms"
      icon={<SortIcon />}
      title="Bubble Sort"
      description="Repeatedly walk the array, compare neighbouring pairs and swap when out of order. After pass k, the last k positions are final. The green tail is the sorted region."
      chips={
        <>
          <ComplexityPill label="O(n²)" />
          <span className="text-[11px] text-slate-500">average / worst</span>
          <span className="text-slate-700">·</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">best, with early exit</span>
        </>
      }
      codeTitle="bubble sort — pseudocode"
      code={BUBBLE_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <NoteCard title="Why quadratic?" icon={<Icon name="timer" size={12} />}>
          Two nested loops produce roughly n²/2 comparisons. For n = 1,000,000 that is ~500 billion steps — the reason
          O(n log n) algorithms (merge sort, quick sort) exist.
        </NoteCard>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-3">
          <RunButton onClick={run} label="Sort" />
          <button
            type="button"
            onClick={shuffle}
            className="flex items-center gap-2 rounded-xl border border-line bg-ink-800/60 px-4 py-2.5 text-[13px] font-medium text-slate-300 transition hover:border-brand-400/60 active:scale-95"
          >
            <Icon name="swap" size={13} /> Shuffle
          </button>
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="elements" value={view.length} />
            <Stat label="comparisons" value={frame?.aux?.comparisons ?? 0} tone="text-brand-300" />
            <Stat label="swaps" value={frame?.aux?.swaps ?? 0} tone="text-flare-300" />
          </div>
        </div>
        <div className="mt-4 border-t border-line pt-4">
          <DataEditor label="Your array" value={draft} onChange={setDraft} onApply={() => apply() && stepper.clear()} applyLabel="Load" hint="up to 16 whole numbers" inputClass="w-72" />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex h-56 items-end justify-center gap-1.5 sm:gap-2.5">
          {view.map((value, index) => {
            const isCompare = frame?.aux?.compare?.includes(index);
            const isSwap = frame?.aux?.swapped?.includes(index);
            const isSorted = frame?.aux?.sortedFrom !== undefined && index >= frame.aux.sortedFrom;
            return (
              <div key={index} className="relative flex w-full max-w-14 flex-col items-center">
                {isCompare && (
                  <motion.span layoutId="bubble-badge" className="absolute -top-6 rounded bg-brand-500 px-1.5 font-mono text-[10px] font-bold text-white">
                    {isSwap ? "swap" : "cmp"}
                  </motion.span>
                )}
                <motion.div
                  animate={{
                    height: `${(value / max) * 160 + 20}px`,
                    backgroundColor: isSwap ? "#e879f9" : isCompare ? "#818cf8" : isSorted ? "rgba(16,185,129,0.7)" : "rgba(148,163,184,0.35)",
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="w-full rounded-t-md"
                />
                <span className={`mt-1 font-mono text-[10px] ${isSorted ? "text-mint-300" : "text-slate-500"}`}>{value}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
      <span className="sr-only">{setFormError ? "" : ""}</span>
    </PageShell>
  );
}

/* --------------------------------- linear tab ------------------------------- */

function LinearTab() {
  const stepper = useStepper();
  const { values, draft, setDraft, formError, apply } = useArrayInput(LINEAR_VALUES);
  const [target, setTarget] = useState("30");
  const [runError, setRunError] = useState(null);
  const frame = stepper.frame;
  const view = frame?.state?.arr ?? values;

  const run = () => {
    const list = apply();
    if (!list) return;
    const parsedTarget = parseInteger(target, { label: "Target" });
    if (!parsedTarget.ok) {
      setRunError(parsedTarget.error);
      return;
    }
    setRunError(null);
    stepper.run(linearFrames(list, parsedTarget.value));
  };

  return (
    <PageShell
      topic="algorithms"
      icon={<SearchIcon />}
      title="Linear Search"
      description="The simplest search: start at index 0 and check every element until you find the target or run out. Works on any array — sorted or not."
      chips={
        <>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">worst case</span>
          <span className="text-slate-700">·</span>
          <span className="text-[11px] text-slate-500">best case O(1)</span>
        </>
      }
      codeTitle="linear search — pseudocode"
      code={LINEAR_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <NoteCard title="Best vs worst case" icon={<Icon name="timer" size={12} />}>
          Best case O(1) — the first element matches. Worst case O(n) — the target is last or missing.
        </NoteCard>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Target">
            <input className={inputCls} type="number" value={target} onChange={(event) => setTarget(event.target.value)} />
          </Field>
          <RunButton onClick={run} label="Search" gradient="from-mint-300 to-emerald-500" glow="rgba(16,185,129,0.45)" dark />
          <div className="ml-auto pb-1">
            <Stat label="comparisons" value={frame?.aux?.comparisons ?? 0} tone="text-brand-300" />
          </div>
        </div>
        <div className="mt-4 border-t border-line pt-4">
          <DataEditor label="Your array" value={draft} onChange={setDraft} onApply={() => apply() && stepper.clear()} applyLabel="Load" inputClass="w-72" />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex min-w-max justify-center gap-2 overflow-x-auto px-1 py-9">
          {view.map((value, index) => {
            const probing = frame?.aux?.probe === index;
            const found = probing && frame?.aux?.found;
            return (
              <div key={index} className="relative flex flex-col items-center">
                {probing && (
                  <motion.span layoutId="linear-badge" className="absolute -top-7 rounded bg-brand-500 px-1.5 font-mono text-[10px] font-bold text-white">
                    i = {index}
                  </motion.span>
                )}
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-lg border font-mono text-sm font-bold transition-all ${
                    found ? "border-mint-400/60 bg-mint-400/15 text-mint-300 cell-target" : probing ? "border-brand-400/60 bg-brand-500/15 text-brand-300 cell-active" : "border-line bg-ink-800 text-slate-100"
                  }`}
                  style={{ transform: probing ? "scale(1.08)" : "scale(1)" }}
                >
                  {value}
                </div>
                <span className="mt-1.5 font-mono text-[10px] text-slate-500">{index}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Narration message={formError ?? runError ?? frame?.message} error={Boolean(formError || runError || frame?.aux?.failed)} done={stepper.atEnd && !frame?.aux?.failed} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

/* --------------------------------- binary tab ------------------------------- */

function BinaryTab() {
  const stepper = useStepper();
  const sortedAscending = (list) => [...list].sort((a, b) => a - b);
  const { values, draft, setDraft, formError, apply } = useArrayInput(BINARY_VALUES);
  const [target, setTarget] = useState("25");
  const [runError, setRunError] = useState(null);
  const frame = stepper.frame;
  const view = frame?.state?.arr ?? values;

  const inRange = (index) => frame?.aux?.low === undefined || (index >= frame.aux.low && index <= frame.aux.high);

  const load = () => {
    const list = apply(sortedAscending);
    if (list) stepper.clear();
  };

  const run = () => {
    const list = apply(sortedAscending);
    if (!list) return;
    const parsedTarget = parseInteger(target, { label: "Target" });
    if (!parsedTarget.ok) {
      setRunError(parsedTarget.error);
      return;
    }
    setRunError(null);
    stepper.run(binaryFrames(list, parsedTarget.value));
  };

  return (
    <PageShell
      topic="algorithms"
      icon={<SearchIcon />}
      title="Binary Search"
      description="Look at the middle element. Too big? Throw away the right half. Too small? Throw away the left half. Every probe halves the remaining range — 1,000,000 elements need only about 20 probes."
      chips={
        <>
          <ComplexityPill label="O(log n)" />
          <span className="text-[11px] text-slate-500">worst case</span>
          <span className="text-slate-700">·</span>
          <span className="text-[11px] text-slate-500">requires sorted input</span>
        </>
      }
      codeTitle="binary search — pseudocode"
      code={BINARY_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <NoteCard title="The catch" icon={<Icon name="x" size={12} />}>
          Binary search needs sorted input. Sorting first costs O(n log n), so it pays off when you search the same data
          many times.
        </NoteCard>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Target">
            <input className={inputCls} type="number" value={target} onChange={(event) => setTarget(event.target.value)} />
          </Field>
          <RunButton onClick={run} label="Search" gradient="from-amber-300 to-orange-500" glow="rgba(245,158,11,0.4)" dark />
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="probes" value={frame?.aux?.comparisons ?? 0} tone="text-brand-300" />
            <Stat label="elements" value={view.length} />
          </div>
        </div>
        <div className="mt-4 border-t border-line pt-4">
          <DataEditor
            label="Your array (sorted automatically)"
            value={draft}
            onChange={setDraft}
            onApply={load}
            applyLabel="Load"
            hint="binary search needs ascending order"
            inputClass="w-72"
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex min-w-max justify-center gap-2 overflow-x-auto px-1 py-9">
          {view.map((value, index) => {
            const isMid = frame?.aux?.mid === index;
            const active = inRange(index);
            return (
              <div key={index} className="relative flex flex-col items-center">
                <div className="absolute -top-7 flex h-5 items-center gap-1">
                  {index === frame?.aux?.low && <PointerBadge tone="brand">low</PointerBadge>}
                  {isMid && <PointerBadge tone="amber">mid</PointerBadge>}
                  {index === frame?.aux?.high && <PointerBadge tone="flare">high</PointerBadge>}
                </div>
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-lg border font-mono text-sm font-bold transition-all ${
                    isMid ? "border-amber-400/70 bg-amber-400/15 text-amber-300 cell-warn" : active ? "border-line bg-ink-800 text-slate-100" : "border-line bg-ink-950/40 text-slate-600"
                  }`}
                  style={{ opacity: active ? 1 : 0.35, transform: isMid ? "scale(1.08)" : "scale(1)" }}
                >
                  {value}
                </div>
                <span className="mt-1.5 font-mono text-[10px] text-slate-500">{index}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Narration message={formError ?? runError ?? frame?.message} error={Boolean(formError || runError || frame?.aux?.failed)} done={stepper.atEnd && !frame?.aux?.failed} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function SortIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M5 20V10M10 20V4M15 20v-7M20 20V7" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.5-4.5" />
    </svg>
  );
}
