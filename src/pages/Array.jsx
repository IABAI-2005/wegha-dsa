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
  RunButton,
  Stat,
  inputCls,
} from "../components/ui.jsx";
import { useStepper } from "../lib/stepper.js";
import { commitState } from "../lib/frames.js";
import { parseInteger, parseIntegerList, formatNumberList } from "../lib/parse.js";
import {
  ARRAY_BASE_ADDRESS,
  ARRAY_CAPACITY,
  ARRAY_CODE,
  ARRAY_ELEMENT_BYTES,
  bubbleSort,
  createArray,
  deleteAt,
  insertAt,
  linearSearch,
  mergeArrays,
  statistic,
  traverse,
} from "../lib/dsa/array.js";

const OPS = [
  ["insert", "Insert", "plus"],
  ["delete", "Delete", "trash"],
  ["search", "Search", "search"],
  ["traverse", "Traverse", "eye"],
  ["stats", "Max / Min / Sum", "chart"],
  ["sort", "Bubble Sort", "sort"],
  ["merge", "Merge", "merge"],
];

const INIT_VALUES = [12, 5, 27, 9, 34];

const liveValues = (cells, size) => cells.slice(0, size).map((cell) => cell.value);

export default function ArrayPage() {
  const stepper = useStepper();
  const [{ cells, size }, setData] = useState(() => createArray(INIT_VALUES));
  const [draft, setDraft] = useState(formatNumberList(INIT_VALUES));
  const [second, setSecond] = useState("7, 1, 9");
  const [op, setOp] = useState("insert");
  const [value, setValue] = useState("42");
  const [pos, setPos] = useState("2");
  const [stat, setStat] = useState("max");
  const [formError, setFormError] = useState(null);

  const frame = stepper.frame;
  const view = frame?.state ?? { cells, size };
  const aux = frame?.aux ?? {};
  const highlights = frame?.highlights ?? {};
  const pointers = frame?.pointers ?? {};

  const applyData = (list) => {
    const next = createArray(list);
    setData(next);
    setDraft(formatNumberList(list));
    stepper.clear();
    setFormError(null);
  };

  const onApplyDraft = () => {
    const parsed = parseIntegerList(draft, { maxItems: ARRAY_CAPACITY });
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }
    applyData(parsed.values);
  };

  const run = () => {
    setFormError(null);
    let frames;

    if (op === "insert" || op === "search") {
      const parsedValue = parseInteger(value, { label: "Value" });
      if (!parsedValue.ok) {
        setFormError(parsedValue.error);
        return;
      }
      if (op === "insert") {
        const parsedPosition = parseInteger(pos, { min: 0, max: ARRAY_CAPACITY, label: "Position" });
        if (!parsedPosition.ok) {
          setFormError(parsedPosition.error);
          return;
        }
        frames = insertAt(cells, size, parsedPosition.value, parsedValue.value);
      } else {
        frames = linearSearch(cells, size, parsedValue.value);
      }
    } else if (op === "delete") {
      const parsedPosition = parseInteger(pos, { min: 0, max: ARRAY_CAPACITY - 1, label: "Position" });
      if (!parsedPosition.ok) {
        setFormError(parsedPosition.error);
        return;
      }
      frames = deleteAt(cells, size, parsedPosition.value);
    } else if (op === "traverse") {
      frames = traverse(cells, size);
    } else if (op === "stats") {
      frames = statistic(cells, size, stat);
    } else if (op === "sort") {
      frames = bubbleSort(cells, size);
    } else {
      const parsedSecond = parseIntegerList(second, { maxItems: ARRAY_CAPACITY });
      if (!parsedSecond.ok) {
        setFormError(parsedSecond.error);
        return;
      }
      frames = mergeArrays(cells, size, parsedSecond.values);
    }

    const committed = commitState(frames);
    if (committed) {
      setData(committed);
      setDraft(formatNumberList(liveValues(committed.cells, committed.size)));
    }
    stepper.run(frames);
  };

  const showValueInput = op === "insert" || op === "search";
  const showPositionInput = op === "insert" || op === "delete";

  return (
    <PageShell
      topic="array"
      icon={<ArrayIcon />}
      title="Array"
      description="A fixed-size, contiguous block of memory. Every element sits next to the previous one, so access by index is instant — but inserting or deleting in the middle means shifting everything after it."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">access by index</span>
          <span className="text-slate-700">·</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">insert · delete · search</span>
        </>
      }
      codeTitle="array.js — pseudocode"
      code={ARRAY_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="Static vs dynamic" icon={<Icon name="layers" size={12} />}>
            An array reserves all of its memory up front (<b>static</b>). When capacity is reached you cannot add more —
            try inserting into a full array to see the rejection. A linked list grows on demand.
          </NoteCard>
          <NoteCard title="Memory layout" icon={<Icon name="database" size={12} />}>
            address(arr[i]) = base + i × element size. That single formula is what makes random access O(1).
          </NoteCard>
        </>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <OpGroup>
          {OPS.map(([id, label, icon]) => (
            <OpButton key={id} groupId="array-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
              {label}
            </OpButton>
          ))}
        </OpGroup>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          {showValueInput && (
            <Field label="Value">
              <input className={inputCls} type="number" value={value} onChange={(event) => setValue(event.target.value)} />
            </Field>
          )}
          {showPositionInput && (
            <Field label="Position">
              <input className={inputCls} type="number" value={pos} onChange={(event) => setPos(event.target.value)} />
            </Field>
          )}
          {op === "stats" && (
            <Field label="Statistic">
              <select className={`${inputCls} w-28`} value={stat} onChange={(event) => setStat(event.target.value)}>
                <option value="max">Max</option>
                <option value="min">Min</option>
                <option value="sum">Sum</option>
              </select>
            </Field>
          )}
          {op === "merge" && (
            <Field label="Second array">
              <input className={`${inputCls} w-32`} value={second} onChange={(event) => setSecond(event.target.value)} />
            </Field>
          )}
          <RunButton onClick={run} label={`Run ${OPS.find(([id]) => id === op)[1]}`} />
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="size" value={view.size} />
            <Stat label="capacity" value={ARRAY_CAPACITY} tone="text-slate-400" />
          </div>
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <DataEditor
            label="Your array (comma separated)"
            value={draft}
            onChange={setDraft}
            onApply={onApplyDraft}
            applyLabel="Load"
            hint={`up to ${ARRAY_CAPACITY} whole numbers`}
            inputClass="w-64"
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max items-stretch gap-2 px-1 py-7">
            <AnimatePresence initial={false}>
              {view.cells.map((cell, i) => {
                const role = cell ? highlights[cell.key] : null;
                const shown = pointers.shiftTo === i || pointers.insertAt === i || pointers.deleteAt === i || pointers.probe === i || pointers.compare === i || pointers.mergeWrite === i;
                const isSorted = aux.sorted?.includes(i);
                return (
                  <motion.div
                    key={cell?.key ?? `slot-${i}`}
                    layout
                    initial={{ opacity: 0, scale: 0.7, y: -18 }}
                    animate={{ opacity: role === "danger" ? 0.35 : 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="relative flex flex-col items-center"
                  >
                    <div className="absolute -top-6 flex h-5 items-center">
                      <AnimatePresence>
                        {shown && (
                          <motion.span
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded bg-brand-500 px-1.5 font-mono text-[10px] font-bold text-white"
                          >
                            {pointerLabel(pointers, i)}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-lg border font-mono text-sm font-bold transition-shadow duration-200 sm:h-16 sm:w-16 ${
                        cell
                          ? isSorted
                            ? "border-mint-400/40 bg-mint-400/10 text-mint-300"
                            : "border-line bg-ink-800 text-slate-100"
                          : "border-dashed border-line bg-transparent text-slate-600"
                      } ${role ? `cell-${role}` : ""} ${aux.swappedAt === i ? "bg-flare-400/25" : ""}`}
                    >
                      {cell ? cell.value : "·"}
                    </div>

                    <span className="mt-1.5 font-mono text-[10px] text-slate-500">{i}</span>
                    <span className="font-mono text-[8.5px] text-slate-600">
                      {cell ? "0x" + (ARRAY_BASE_ADDRESS + i * ARRAY_ELEMENT_BYTES).toString(16).toUpperCase() : "—"}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-3 flex min-h-[24px] flex-wrap items-center gap-4 border-t border-line pt-3">
          {aux.runningSum !== undefined && <Stat label="sum" value={aux.runningSum} tone="text-mint-300" />}
          {aux.best !== undefined && <Stat label={op === "stats" ? stat : "best"} value={aux.best} tone="text-mint-300" />}
          {aux.comparisons !== undefined && <Stat label="comparisons" value={aux.comparisons} tone="text-brand-300" />}
          {aux.second && (
            <span className="flex items-center gap-2 font-mono text-xs text-slate-500">
              second:
              <span className="flex gap-1">
                {aux.second.map((v, i) => (
                  <span key={i} className="rounded bg-ink-800 px-1.5 py-0.5 text-slate-200">
                    {v}
                  </span>
                ))}
              </span>
            </span>
          )}
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function pointerLabel(pointers, index) {
  if (pointers.insertAt === index) return "new";
  if (pointers.deleteAt === index) return "del";
  if (pointers.mergeWrite === index) return "write";
  if (pointers.compare === index) return "i, i+1";
  if (pointers.shiftTo === index) return "→";
  if (pointers.probe === index) return "i";
  return "";
}

function ArrayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="9" width="4" height="6" rx="1" />
      <rect x="10" y="9" width="4" height="6" rx="1" />
      <rect x="17" y="9" width="4" height="6" rx="1" />
    </svg>
  );
}
