import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell from "../components/PageShell.jsx";
import {
  Btn,
  ComplexityPill,
  Controls,
  EmptyHint,
  Field,
  Icon,
  Narration,
  OpButton,
  OpGroup,
  RunButton,
  SectionHeading,
  Stat,
  inputCls,
} from "../components/ui.jsx";
import { useStepper } from "../lib/stepper.js";
import { commitState } from "../lib/frames.js";
import { parseInteger, parseIntegerList } from "../lib/parse.js";
import {
  DATASET_LABELS,
  TRACK_TITLES,
  createDataset,
  createPlaylist,
  createSchedulerProcesses,
  createUndoState,
  datasetAdd,
  datasetFind,
  datasetRemove,
  datasetScale,
  schedulerRingValues,
  simulateCalls,
  simulateSchedule,
  undoRedo,
  undoType,
  undoUndo,
} from "../lib/dsa/apps.js";
import {
  createList,
  dllAppend,
  dllDeleteLast,
  dllInsertFirst,
  dllTraverseBackward,
  dllTraverseForward,
  listValues,
  orderedNodes,
  sllInsertEnd,
  sllInsertFirst,
  sllTraverse,
} from "../lib/dsa/list.js";

const TABS = [
  ["dataset", "ML Dataset", "database"],
  ["playlist", "Music Playlist", "music"],
  ["stack", "Call Stack & Undo", "function"],
  ["scheduler", "CPU Scheduler", "cpu"],
];

export default function RealWorldPage() {
  const [tab, setTab] = useState("dataset");

  return (
    <PageShell
      icon={<Icon name="sparkles" size={22} />}
      title="Real-World Applications"
      description="The same structures, doing the job they were invented for. Each simulator is driven by the same frame engine as the classroom pages — same playback, same pseudocode discipline, real state."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">where the right structure makes it constant</span>
          <span className="text-slate-700">·</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">where it still does not</span>
        </>
      }
    >
      <OpGroup>
        {TABS.map(([id, label, icon]) => (
          <OpButton key={id} groupId="rw-tabs" active={tab === id} icon={icon} onClick={() => setTab(id)}>
            {label}
          </OpButton>
        ))}
      </OpGroup>

      {tab === "dataset" && <DatasetManager />}
      {tab === "playlist" && <PlaylistManager />}
      {tab === "stack" && <StackApps />}
      {tab === "scheduler" && <CpuScheduler />}
    </PageShell>
  );
}

/* ------------------------------ ML dataset -------------------------------- */

const DATASET_OPS = [
  ["add", "Add sample", "plus"],
  ["remove", "Drop row", "trash"],
  ["scale", "Normalize", "chart"],
  ["filter", "Filter class", "search"],
];

function DatasetManager() {
  const stepper = useStepper();
  const [dataset, setDataset] = useState(createDataset);
  const [op, setOp] = useState("add");
  const [x, setX] = useState("5.4");
  const [y, setY] = useState("3.4");
  const [label, setLabel] = useState("setosa");
  const [index, setIndex] = useState("0");
  const [factor, setFactor] = useState("0.5");
  const [formError, setFormError] = useState(null);

  const frame = stepper.frame;
  const view = frame?.state ?? dataset;
  const aux = frame?.aux ?? {};
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};

  const run = () => {
    setFormError(null);
    let frames;

    if (op === "add") {
      const featureX = Number(x);
      const featureY = Number(y);
      if (!Number.isFinite(featureX) || !Number.isFinite(featureY)) {
        setFormError("Both feature values must be numbers.");
        return;
      }
      frames = datasetAdd(dataset.rows, { x: featureX, y: featureY, label });
    } else if (op === "remove") {
      const parsed = parseInteger(index, { min: 0, max: Math.max(dataset.rows.length - 1, 0), label: "Row index" });
      if (!parsed.ok) return setFormError(parsed.error);
      frames = datasetRemove(dataset.rows, parsed.value);
    } else if (op === "scale") {
      const parsed = Number(factor);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        setFormError("The factor must be a positive number.");
        return;
      }
      frames = datasetScale(dataset.rows, parsed);
    } else {
      frames = datasetFind(dataset.rows, label);
    }

    const committed = commitState(frames);
    if (committed?.rows) setDataset(committed);
    stepper.run(frames);
  };

  return (
    <>
      <div className="glass rounded-2xl p-4 sm:p-5">
        <OpGroup>
          {DATASET_OPS.map(([id, text, icon]) => (
            <OpButton key={id} groupId="dataset-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
              {text}
            </OpButton>
          ))}
        </OpGroup>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          {op === "add" && (
            <>
              <Field label="Feature x">
                <input className={inputCls} value={x} onChange={(event) => setX(event.target.value)} />
              </Field>
              <Field label="Feature y">
                <input className={inputCls} value={y} onChange={(event) => setY(event.target.value)} />
              </Field>
            </>
          )}
          {op === "remove" && (
            <Field label="Row index">
              <input className={inputCls} type="number" value={index} onChange={(event) => setIndex(event.target.value)} />
            </Field>
          )}
          {op === "scale" && (
            <Field label="Factor">
              <input className={inputCls} value={factor} onChange={(event) => setFactor(event.target.value)} />
            </Field>
          )}
          {(op === "add" || op === "filter") && (
            <Field label="Class label">
              <select className={`${inputCls} w-32`} value={label} onChange={(event) => setLabel(event.target.value)}>
                {DATASET_LABELS.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <RunButton onClick={run} label="Run" />
          <div className="ml-auto flex items-center gap-3 pb-1">
            <Stat label="rows" value={view.rows.length} />
            <Stat label="capacity" value={7} tone="text-slate-400" />
          </div>
        </div>
      </div>

      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">feature matrix — rows in contiguous memory</p>
          <span className="font-mono text-[10px] text-slate-500">x · y · class</span>
        </div>
        <div className="overflow-x-auto p-4">
          <div className="flex min-w-max gap-2">
            <AnimatePresence initial={false}>
              {view.rows.map((row, rowIndex) => (
                <motion.div
                  key={row.key}
                  layout
                  initial={{ opacity: 0, scale: 0.8, y: -14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className={`w-[112px] rounded-xl border p-2.5 text-center ${
                    hl[row.key] ? `cell-${hl[row.key]} border-transparent` : "border-line bg-ink-800/50"
                  } ${aux.matches?.includes(rowIndex) ? "border-mint-400/60" : ""}`}
                >
                  <span className="block font-mono text-[9px] text-slate-500">#{rowIndex}</span>
                  <span className="mt-1 block font-mono text-[12px] text-slate-200">
                    {row.x} · {row.y}
                  </span>
                  <span className="mt-1.5 inline-block rounded-full bg-raised px-2 py-0.5 font-mono text-[9px] text-brand-300">{row.label}</span>
                  {(ptr.probe === rowIndex || ptr.write === rowIndex || ptr.deleteAt === rowIndex || ptr.shiftTo === rowIndex) && (
                    <span className="mt-1 block rounded bg-brand-500 px-1.5 font-mono text-[9px] font-bold text-white">
                      {ptr.probe === rowIndex ? "scan" : ptr.write === rowIndex ? "append" : ptr.shiftTo === rowIndex ? "shift" : "drop"}
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {view.rows.length === 0 && <span className="px-2 py-8 text-sm text-slate-500">The dataset is empty.</span>}
          </div>
        </div>
        <div className="flex min-h-[26px] flex-wrap items-center gap-4 border-t border-line px-4 py-2">
          {aux.comparisons !== undefined && <Stat label="comparisons" value={aux.comparisons} tone="text-brand-300" />}
          {aux.matches && <Stat label="matches" value={aux.matches.length} tone="text-mint-300" />}
          {aux.factor !== undefined && <Stat label="factor" value={aux.factor} tone="text-flare-300" />}
          <span className="ml-auto text-[11px] text-slate-500">Appending is O(1); dropping a row shifts the tail → O(n).</span>
        </div>
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </>
  );
}

/* ------------------------------- playlist --------------------------------- */

const PLAYLIST_OPS = [
  ["add", "Add to end", "end"],
  ["front", "Insert at front", "first"],
  ["removeLast", "Remove last", "trash"],
  ["play", "Play forward", "play"],
  ["rewind", "Play backward", "reverse"],
];

function PlaylistManager() {
  const stepper = useStepper();
  const [doubly, setDoubly] = useState(true);
  const [state, setState] = useState(() => createPlaylist(3, true));
  const [op, setOp] = useState("add");
  const [formError, setFormError] = useState(null);

  const frame = stepper.frame;
  const view = frame?.state ?? state;
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};
  const ordered = orderedNodes(view.nodes, view.head);
  const aux = frame?.aux ?? {};

  const used = new Set(listValues(state));
  const nextTrack = TRACK_TITLES.findIndex((_, i) => !used.has(i + 1)) + 1;
  const title = (id) => TRACK_TITLES[id - 1] ?? `Track ${id}`;

  const toggleMode = (nextDoubly) => {
    setDoubly(nextDoubly);
    setState((current) => createList(listValues(current), { doubly: nextDoubly }));
    stepper.clear();
    setFormError(null);
  };

  const run = () => {
    setFormError(null);
    let frames;

    if (op === "add") {
      if (nextTrack === 0) return setFormError("All six demo tracks are already in the playlist.");
      frames = doubly ? dllAppend(state, nextTrack) : sllInsertEnd(state, nextTrack);
    } else if (op === "front") {
      if (nextTrack === 0) return setFormError("All six demo tracks are already in the playlist.");
      frames = doubly ? dllInsertFirst(state, nextTrack) : sllInsertFirst(state, nextTrack);
    } else if (op === "removeLast") {
      if (!doubly) return setFormError("A singly list cannot remove the tail cheaply — it has no prev pointer, so it would walk the whole list first. Switch to DLL to see the O(1) unlink.");
      frames = dllDeleteLast(state);
    } else if (op === "rewind") {
      if (!doubly) return setFormError("Backward playback requires a prev pointer. A singly linked playlist can only move forward — switch to DLL to hear the previous track.");
      frames = dllTraverseBackward(state);
    } else {
      frames = doubly ? dllTraverseForward(state) : sllTraverse(state);
    }

    const committed = commitState(frames);
    if (committed?.nodes) setState(committed);
    stepper.run(frames);
  };

  return (
    <>
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-line bg-ink-950/50 p-1">
            {[
              [true, "Doubly (prev + next)"],
              [false, "Singly (next only)"],
            ].map(([value, label]) => (
              <button
                key={String(value)}
                type="button"
                onClick={() => toggleMode(value)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition ${
                  doubly === value ? "bg-brand-500/20 text-brand-300" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="font-mono text-[10px] text-slate-500">{ordered.length} tracks · {doubly ? "bidirectional" : "forward only"}</p>
        </div>

        <div className="mt-4">
          <OpGroup>
            {PLAYLIST_OPS.map(([id, text, icon]) => (
              <OpButton key={id} groupId="playlist-ops" active={op === id} icon={icon} onClick={() => setOp(id)}>
                {text}
              </OpButton>
            ))}
          </OpGroup>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <RunButton onClick={run} label="Run" gradient="from-flare-400 to-brand-500" glow="rgba(232,121,249,0.4)" />
          <span className="text-[11.5px] text-slate-500">
            {op === "add" && nextTrack !== 0 ? `next track: “${title(nextTrack)}”` : ""}
            {op === "front" && nextTrack !== 0 ? `next track: “${title(nextTrack)}”` : ""}
          </span>
          <div className="ml-auto flex items-center gap-3">
            <Stat label="head" value={view.head && ordered[0] ? title(ordered[0].value) : "null"} />
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        {ordered.length === 0 ? (
          <EmptyHint>The playlist is empty.</EmptyHint>
        ) : (
          <div className="overflow-x-auto pb-8 pt-8">
            <div className="flex min-w-max items-center gap-1 px-1">
              {ordered.map((node, index) => (
                <div key={node.key} className="flex items-center">
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`w-[132px] rounded-xl border p-3 ${
                      hl[node.key] ? `cell-${hl[node.key]} border-transparent` : "border-line bg-ink-800/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] text-slate-500">{String(index + 1).padStart(2, "0")}</span>
                      <Icon name={doubly ? "music" : "arrowRight"} size={12} className="text-flare-300" />
                    </div>
                    <p className="mt-1 truncate text-[12px] font-semibold text-fg">{title(node.value)}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-slate-500">{node.value % 2 === 0 ? "3:42" : "4:05"}</p>
                    {ptr.current === node.key && (
                      <span className="mt-1 block rounded bg-brand-500 px-1.5 py-0.5 text-center font-mono text-[9px] font-bold text-white">now playing</span>
                    )}
                  </motion.div>
                  {index < ordered.length - 1 && (
                    <span className="px-1 font-mono text-[11px] text-brand-400">{doubly ? "⇄" : "→"}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {aux.out && (
          <div className="border-t border-line pt-3 font-mono text-[11.5px] text-slate-400">
            {frame?.aux?.direction === "backward" ? "backward: " : "play order: "}
            <span className="text-mint-300">{aux.out.map(title).join(" → ") || "—"}</span>
          </div>
        )}
      </div>

      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <Controls stepper={stepper} />
    </>
  );
}

/* --------------------------- call stack & undo ----------------------------- */

function StackApps() {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <CallStackDemo />
      <UndoRedoDemo />
    </div>
  );
}

function CallStackDemo() {
  const stepper = useStepper();
  const [depth, setDepth] = useState("4");
  const [formError, setFormError] = useState(null);
  const frame = stepper.frame;
  const calls = frame?.state?.calls ?? [];
  const aux = frame?.aux ?? {};

  const run = () => {
    const parsed = parseInteger(depth, { min: 1, max: 8, label: "Recursion depth" });
    if (!parsed.ok) return setFormError(parsed.error);
    setFormError(null);
    stepper.run(simulateCalls(parsed.value));
  };

  return (
    <div className="glass flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-mint-400/30 bg-mint-400/10 text-mint-300">
          <Icon name="function" size={15} />
        </span>
        <div>
          <h3 className="text-[13px] font-semibold text-fg">Function call stack</h3>
          <p className="text-[11px] text-slate-500">Recursion is a stack you cannot see — until now.</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-2.5">
        <Field label="Depth">
          <input className={`${inputCls} w-20`} type="number" value={depth} onChange={(event) => setDepth(event.target.value)} />
        </Field>
        <Btn tone="mint" icon="play" onClick={run}>
          Call fact()
        </Btn>
      </div>

      <div className="mt-4 flex min-h-[220px] flex-col justify-end gap-1.5 rounded-xl border border-line bg-ink-950/40 p-3">
        <AnimatePresence initial={false}>
          {calls.length === 0 ? (
            <p className="py-10 text-center text-[12px] text-slate-500">Stack empty — run to push call frames.</p>
          ) : (
            calls.map((label, index) => (
              <motion.div
                key={`${label}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-[12px] ${
                  index === calls.length - 1
                    ? "border-mint-400/50 bg-mint-400/10 text-mint-300"
                    : "border-line bg-ink-800/60 text-slate-300"
                }`}
              >
                <span>{label}</span>
                <span className="text-[9px] text-slate-500">{index === calls.length - 1 ? "active frame · top" : "waiting"}</span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex min-h-[20px] flex-wrap items-center gap-3">
        {aux.depth !== undefined && <Stat label="depth" value={aux.depth} tone="text-mint-300" />}
        {aux.returned && <Stat label="returned" value={aux.returned} tone="text-amber-300" />}
        <span className="ml-auto font-mono text-[10px] text-slate-500">push = call · pop = return</span>
      </div>

      <p className="mt-3 min-h-[40px] text-[12px] leading-relaxed text-rose-300">{formError}</p>
      <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <div className="mt-3">
        <Controls stepper={stepper} />
      </div>
    </div>
  );
}

function UndoRedoDemo() {
  const stepper = useStepper({ keyboard: false });
  const [state, setState] = useState(() => createUndoState("Hello"));
  const [text, setText] = useState("Hello world");
  const [formError, setFormError] = useState(null);
  const frame = stepper.frame;
  const view = frame?.state ?? state;

  const run = (kind) => {
    if (kind === "type" && !text.trim()) {
      setFormError("Type something before saving a new version.");
      return;
    }
    const frames = kind === "type" ? undoType(state, text) : kind === "undo" ? undoUndo(state) : undoRedo(state);
    const committed = commitState(frames);
    if (committed) setState(committed);
    stepper.run(frames);
    setFormError(null);
  };

  return (
    <div className="glass flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 text-amber-300">
          <Icon name="undo" size={15} />
        </span>
        <div>
          <h3 className="text-[13px] font-semibold text-fg">Undo / Redo</h3>
          <p className="text-[11px] text-slate-500">Two stacks, one document.</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-ink-950/50 p-3">
        <p className="font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">document</p>
        <p className="mt-1 min-h-[24px] font-mono text-[13px] text-fg">{view.current || "—"}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-2">
        <Field label="New text">
          <input className={`${inputCls} w-40`} value={text} onChange={(event) => setText(event.target.value)} />
        </Field>
        <Btn tone="brand" icon="check" onClick={() => run("type")}>
          Type
        </Btn>
        <Btn icon="undo" onClick={() => run("undo")}>
          Undo
        </Btn>
        <Btn icon="redo" onClick={() => run("redo")}>
          Redo
        </Btn>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-2 gap-3">
        <StackColumn label="undo stack" items={view.undo} tone="brand" />
        <StackColumn label="redo stack" items={view.redo} tone="flare" />
      </div>

      <p className="mt-2 min-h-[16px] text-[11px] text-rose-300">{formError}</p>
      <Narration message={frame?.message} error={Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
      <div className="mt-3">
        <Controls stepper={stepper} />
      </div>
    </div>
  );
}

function StackColumn({ label, items, tone }) {
  const border = tone === "brand" ? "border-brand-400/30" : "border-flare-400/30";
  const text = tone === "brand" ? "text-brand-300" : "text-flare-300";
  return (
    <div>
      <p className="mb-1.5 font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">{label} ({items.length})</p>
      <div className={`flex min-h-[110px] flex-col-reverse gap-1 rounded-xl border ${border} bg-ink-950/30 p-2`}>
        {items.length === 0 && <p className="py-8 text-center text-[11px] text-slate-600">empty</p>}
        {items.map((item, index) => (
          <motion.p
            key={`${item}-${index}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`truncate rounded-md border border-line bg-ink-800/60 px-2 py-1 font-mono text-[11px] ${text}`}
          >
            {item}
          </motion.p>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ CPU scheduler ------------------------------ */

function CpuScheduler() {
  const stepper = useStepper();
  const [bursts, setBursts] = useState(createSchedulerProcesses().map((p) => p.burst).join(", "));
  const [mode, setMode] = useState("fcfs");
  const [quantum, setQuantum] = useState("2");
  const [formError, setFormError] = useState(null);
  const frame = stepper.frame;
  const view = frame?.state;
  const aux = frame?.aux ?? {};

  const run = () => {
    const parsed = parseIntegerList(bursts, { maxItems: 6, min: 1, max: 12 });
    if (!parsed.ok) return setFormError(parsed.error);
    const parsedQuantum = parseInteger(quantum, { min: 1, max: 12, label: "Time quantum" });
    if (mode === "rr" && !parsedQuantum.ok) return setFormError(parsedQuantum.error);
    setFormError(null);
    const processes = parsed.values.map((burst, index) => ({ pid: `P${index + 1}`, burst }));
    stepper.run(simulateSchedule(processes, mode, parsedQuantum.ok ? parsedQuantum.value : 2));
  };

  const ring = view?.ring ? schedulerRingValues(view) : [];
  const total = view?.gantt?.length ? view.gantt[view.gantt.length - 1].end : 0;

  return (
    <>
      <div className="glass rounded-2xl p-4 sm:p-5">
        <SectionHeading
          eyebrow="Operating systems"
          title="Ready queue + CPU"
          description="The ready queue is a circular queue, not a plain FIFO array: Round Robin puts a preempted process back at the rear, and the ring reuses the slot it left."
          right={
            <div className="flex items-center gap-1 rounded-xl border border-line bg-ink-950/50 p-1">
              {[
                ["fcfs", "FCFS"],
                ["rr", "Round Robin"],
              ].map(([id, text]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition ${
                    mode === id ? "bg-brand-500/20 text-brand-300" : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
          }
        />

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <Field label="Burst times (P1…Pn)">
            <input className={`${inputCls} w-44`} value={bursts} onChange={(event) => setBursts(event.target.value)} />
          </Field>
          {mode === "rr" && (
            <Field label="Quantum">
              <input className={`${inputCls} w-20`} type="number" value={quantum} onChange={(event) => setQuantum(event.target.value)} />
            </Field>
          )}
          <RunButton onClick={run} label="Schedule" gradient="from-amber-300 to-orange-500" glow="rgba(245,158,11,0.45)" dark />
          <span className="pb-1 text-[11px] text-slate-500">
            {mode === "fcfs" ? "First-Come First-Served — arrival order, no preemption." : "Round Robin — each slice is limited by the quantum."}
          </span>
        </div>
      </div>

      {!view ? (
        <EmptyHint>Press Schedule to dispatch the processes.</EmptyHint>
      ) : (
        <>
          <div className="glass rounded-2xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">ready queue — circular buffer</p>
              <div className="flex items-center gap-3">
                <Stat label="time" value={view.time} tone="text-amber-300" />
                <Stat label="in queue" value={ring.length} />
                <Stat label="quantum" value={view.mode === "rr" ? view.quantum : "—"} />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-1.5">
                {view.ring.slots.map((slot, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <span className={`mb-1 h-4 font-mono text-[9px] ${index === view.ring.head ? "text-flare-300" : "text-slate-600"}`}>
                      {index === view.ring.head && view.ring.count > 0 ? "head" : ""}
                    </span>
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-[12px] font-bold ${
                        index === view.ring.head && view.ring.count > 0
                          ? "border-flare-400/60 bg-flare-400/15 text-flare-300"
                          : slot
                          ? "border-line bg-ink-800 text-slate-200"
                          : "border-dashed border-line text-slate-600"
                      }`}
                    >
                      {slot ? slot.value : "·"}
                    </div>
                    <span className="mt-1 font-mono text-[9px] text-slate-600">{index}</span>
                  </div>
                ))}
              </div>

              <div className="mx-2 flex items-center gap-2">
                <Icon name="arrowRight" size={18} className="text-slate-600" />
                <div className="rounded-xl border border-mint-400/40 bg-mint-400/10 px-4 py-2 text-center">
                  <p className="font-mono text-[9px] tracking-wider text-mint-300 uppercase">CPU</p>
                  <p className="font-mono text-lg font-bold text-mint-300">{view.running ?? "idle"}</p>
                </div>
              </div>

              <div className="min-w-[160px] flex-1 rounded-xl border border-line bg-ink-950/40 px-3 py-2">
                <p className="font-mono text-[9px] tracking-wider text-slate-500 uppercase">waiting order</p>
                <p className="mt-0.5 font-mono text-[12px] text-slate-300">{ring.length ? ring.join(" → ") : "empty"}</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-1.5 font-mono text-[9px] tracking-wider text-slate-500 uppercase">Gantt chart</p>
              <div className="flex h-10 w-full overflow-hidden rounded-lg border border-line">
                {view.gantt.map((slice, index) => (
                  <div
                    key={`${slice.pid}-${index}`}
                    title={`${slice.pid}: t${slice.start}–${slice.end}`}
                    style={{ width: `${(slice.end - slice.start) / Math.max(total, 1) * 100}%` }}
                    className={`flex items-center justify-center border-r border-ink-950/40 font-mono text-[10px] font-bold last:border-0 ${
                      slice.pid === view.running ? "bg-mint-400/30 text-mint-200" : "bg-brand-500/25 text-brand-200"
                    }`}
                  >
                    {slice.pid}
                  </div>
                ))}
              </div>
              <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-500">
                <span>t0</span>
                <span>t{total}</span>
              </div>
            </div>

            <div className="mt-4 grid gap-2 border-t border-line pt-3 sm:grid-cols-2">
              {view.processes.map((process) => (
                <div key={process.pid} className="flex items-center justify-between rounded-lg border border-line bg-ink-800/40 px-3 py-1.5 font-mono text-[11px]">
                  <span className="text-slate-300">{process.pid}</span>
                  <span className="text-slate-500">burst {process.burst}</span>
                  <span className={process.remaining === 0 ? "text-mint-300" : "text-amber-300"}>
                    {process.remaining === 0 ? "done" : `${process.remaining} left`}
                  </span>
                </div>
              ))}
            </div>

            {aux.average !== undefined && (
              <div className="mt-3 flex flex-wrap gap-4 border-t border-line pt-3">
                <Stat label="avg waiting" value={aux.average.toFixed(2)} tone="text-amber-300" />
                {aux.waits?.map((entry) => (
                  <Stat key={entry.pid} label={entry.pid} value={`wait ${entry.waiting}`} />
                ))}
              </div>
            )}
          </div>

          <Narration message={formError ?? frame?.message} error={Boolean(formError) || Boolean(frame?.error)} done={stepper.atEnd && !frame?.error} />
          <Controls stepper={stepper} />
        </>
      )}

      {!view && <Narration message={formError} error={Boolean(formError)} />}
    </>
  );
}
