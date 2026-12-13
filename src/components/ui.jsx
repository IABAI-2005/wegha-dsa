import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1];

/* ---------------------------------- panel ---------------------------------- */

export function Panel({ title, subtitle, children, className = "", right = null }) {
  return (
    <div className={`glass rounded-2xl p-5 sm:p-6 ${className}`}>
      {(title || right) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-[11px] font-semibold tracking-[0.12em] text-slate-300 uppercase">{title}</h3>}
            {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

/* ---------------------------------- icons ---------------------------------- */

const ICON_PATHS = {
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.5-4.5",
  eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM12 12h.01",
  chart: "M5 20v-7M10 20V4M15 20v-9M20 20V8",
  sort: "M4 6h16M4 12h10M4 18h6",
  merge: "M4 5h6a6 6 0 0 1 6 6v8M12 16l4 3 4-3M16 5v3",
  first: "M11 6 5 12l6 6M19 6l-6 6 6 6",
  end: "M5 6l6 6-6 6M13 6l6 6-6 6",
  node: "M4 12h6m4 0h6M10 9h4v6h-4z",
  down: "M12 4v14M6 13l6 6 6-6",
  up: "M12 20V6M6 11l6-6 6 6",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  swap: "M7 8h11l-3-3M17 16H6l3 3",
  reverse: "M4 12a8 8 0 1 1 3 6.2M4 12V7m0 5h5",
  arrowIn: "M3 12h12M11 7l5 5-5 5M20 5v14",
  arrowOut: "M21 12H9M13 7l-5 5 5 5M4 5v14",
  arrowRight: "M4 12h15M13 6l6 6-6 6",
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  sun: "M12 4v2M12 18v2M4 12H2M22 12h-2M6 6l-1.5-1.5M19.5 19.5 18 18M18 6l1.5-1.5M4.5 19.5 6 18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  book: "M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2zM8 3v16",
  layers: "M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5",
  quiz: "M9 9a3 3 0 1 1 4 2.8c-.7.4-1 .9-1 1.7M12 17h.01M4 4h16v16H4z",
  compare: "M12 3v18M8 7 4 12l4 5M16 7l4 5-4 5",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  check: "M4 12.5 9 17.5 20 6.5",
  x: "M6 6l12 12M18 6L6 18",
  play: "M7 4.5v15l13-7.5z",
  pause: "M7 5h4v14H7zM13 5h4v14h-4z",
  reset: "M3 12a9 9 0 1 0 3-6.7M3 4v5h5",
  prev: "M15 5v14L6 12z",
  next: "M9 5v14l9-7z",
  cpu: "M6 6h12v12H6zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  database: "M12 3c4.4 0 8 1.1 8 2.5S16.4 8 12 8 4 6.9 4 5.5 7.6 3 12 3zM4 5.5v13C4 19.9 7.6 21 12 21s8-1.1 8-2.5v-13M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5",
  function: "M9 4h3l-2 16H7M7 10h7M15 10l3 8M21 10l-4 8",
  undo: "M9 14 4 9l5-5M4 9h9a6 6 0 1 1 0 12H8",
  redo: "M15 14l5-5-5-5M20 9h-9a6 6 0 1 0 0 12h5",
  sparkles: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z",
  chevron: "M9 6l6 6-6 6",
  speed: "M12 20a8 8 0 1 1 8-8M12 12l5-4",
  timer: "M12 7v5l3 2M9 2h6M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z",
  layers2: "M4 7h16M4 12h16M4 17h10",
  pointer: "M4 3l7 17 2.4-6.6L20 11z",
};

export function Icon({ name, size = 14, className = "" }) {
  const path = ICON_PATHS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "play" || name === "pause" || name === "prev" || name === "next" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={name === "play" || name === "pause" || name === "prev" || name === "next" ? 0 : 1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {path ? <path d={path} /> : null}
    </svg>
  );
}

/* --------------------------------- buttons --------------------------------- */

const BTN_TONES = {
  neutral: "border-line bg-raised text-slate-300 hover:bg-slate-500/10 hover:text-slate-100",
  brand: "border-brand-400/40 bg-brand-500/15 text-brand-300 hover:bg-brand-500/25",
  mint: "border-mint-400/40 bg-mint-400/10 text-mint-300 hover:bg-mint-400/20",
  rose: "border-rose-400/40 bg-rose-400/10 text-rose-300 hover:bg-rose-400/20",
  amber: "border-amber-400/40 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20",
};

export function Btn({ children, icon, onClick, tone = "neutral", className = "", disabled = false, title, type = "button", size = "md" }) {
  const padding = size === "sm" ? "px-2.5 py-1.5 text-[12px]" : "px-3.5 py-2 text-[13px]";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border font-medium transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 ${padding} ${BTN_TONES[tone]} ${className}`}
    >
      {icon ? <Icon name={icon} size={13} /> : null}
      {children}
    </button>
  );
}

export function ThemeToggle({ theme, onToggle, className = "" }) {
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`relative flex h-9 w-[62px] shrink-0 items-center rounded-full border border-line bg-ink-800/80 px-1 transition-colors ${className}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-[0_2px_10px_rgba(79,70,229,0.45)] ${
          isDark ? "" : "ml-auto"
        }`}
      >
        <Icon name={isDark ? "moon" : "sun"} size={13} />
      </motion.span>
    </button>
  );
}

/* ------------------------------ operation tabs ----------------------------- */

export function OpGroup({ children, className = "" }) {
  return (
    <div className={`flex flex-wrap items-center gap-1 rounded-2xl border border-line bg-ink-950/50 p-1.5 ${className}`}>
      {children}
    </div>
  );
}

export function OpButton({ active, onClick, children, icon, groupId = "op" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`relative rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-200 active:scale-[0.97] ${
        active ? "text-slate-100" : "text-slate-400 hover:bg-slate-500/10 hover:text-slate-200"
      }`}
    >
      {active && (
        <motion.span
          layoutId={`op-pill-${groupId}`}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className="absolute inset-0 rounded-xl border border-brand-400/50 bg-brand-500/20 shadow-[0_0_18px_rgba(99,102,241,0.25)]"
        />
      )}
      <span className="relative flex items-center gap-1.5">
        {icon ? (
          <span className={active ? "text-brand-300" : "text-slate-500"}>
            <Icon name={icon} size={13} />
          </span>
        ) : null}
        {children}
      </span>
    </button>
  );
}

/* --------------------------------- run button ------------------------------ */

export function RunButton({ onClick, label = "Run", gradient = "from-brand-500 to-brand-600", glow = "rgba(99,102,241,0.55)", dark = false, disabled = false }) {
  const handleClick = (event) => {
    onClick?.(event);
    // Release focus so Space / ← → immediately drive the playback controls.
    event.currentTarget.blur();
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.03 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`btn-shimmer relative overflow-hidden rounded-xl bg-gradient-to-r ${gradient} px-5 py-2.5 text-sm font-bold transition disabled:opacity-50 ${
        dark ? "text-ink-950" : "text-white"
      }`}
      style={{ boxShadow: `0 8px 24px -10px ${glow}` }}
    >
      <span className="relative flex items-center gap-2">
        <Icon name="play" size={12} />
        {label}
      </span>
    </motion.button>
  );
}

/* ------------------------------- complexity pill --------------------------- */

const COMPLEXITY_COLORS = {
  "O(1)": "text-mint-300 border-mint-400/40 bg-mint-400/10",
  "O(log n)": "text-brand-300 border-brand-400/40 bg-brand-400/10",
  "O(n)": "text-amber-300 border-amber-400/40 bg-amber-400/10",
  "O(n log n)": "text-flare-300 border-flare-400/40 bg-flare-400/10",
  "O(n²)": "text-rose-300 border-rose-400/40 bg-rose-400/10",
  "O(n²) worst": "text-rose-300 border-rose-400/40 bg-rose-400/10",
};

export function ComplexityPill({ label, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
        COMPLEXITY_COLORS[label] ?? "text-slate-300 border-line bg-raised"
      } ${className}`}
    >
      {label}
    </span>
  );
}

/* --------------------------------- inputs ---------------------------------- */

export function Field({ label, children, className = "" }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-24 rounded-lg border border-line bg-ink-900 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/25";

export function DataEditor({ label = "Data", value, onChange, onApply, applyLabel = "Apply", hint, disabled = false, inputClass = "w-56" }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field label={label}>
        <input
          className={`${inputCls} ${inputClass}`}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onApply();
          }}
          spellCheck={false}
        />
      </Field>
      <Btn onClick={onApply} tone="brand" icon="check" disabled={disabled}>
        {applyLabel}
      </Btn>
      {hint ? <span className="pb-2 text-[11px] text-slate-500">{hint}</span> : null}
    </div>
  );
}

/* ------------------------------ narration box ------------------------------ */

export function Narration({ message, error, done }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`min-h-[56px] overflow-hidden rounded-xl border bg-ink-900/70 px-4 py-3 transition-colors duration-300 ${
        done ? "done-pulse" : error ? "border-rose-400/40" : "border-line"
      }`}
    >
      <motion.p
        key={message ?? "idle"}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className={`flex items-start gap-2 text-sm leading-relaxed ${
          error ? "text-rose-300" : done ? "text-mint-300" : "text-slate-200"
        }`}
      >
        {done && <Icon name="check" size={15} className="mt-0.5 shrink-0" />}
        {error && <Icon name="x" size={15} className="mt-0.5 shrink-0" />}
        {message || "Choose an operation, enter your own data, then press Run to watch the algorithm execute step by step."}
      </motion.p>
    </div>
  );
}

/* -------------------------------- code panel ------------------------------- */

export function CodePanel({ title, lines, activeLine }) {
  const activeRef = useRef(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeLine]);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-ink-950/80">
      <div className="flex items-center gap-2 border-b border-line bg-ink-900/80 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-mint-300/70" />
        <span className="ml-2 truncate font-mono text-[11px] text-slate-400">{title}</span>
      </div>
      <pre className="max-h-[420px] overflow-auto p-1 font-mono text-[12.5px] leading-6">
        {lines.map((line, i) => (
          <div
            key={i}
            ref={i === activeLine ? activeRef : null}
            className={`flex gap-3 whitespace-pre px-3 transition-colors duration-150 ${
              i === activeLine ? "code-line-active text-brand-300" : "text-slate-400"
            }`}
          >
            <span className="w-4 shrink-0 text-right text-slate-600 select-none">{i + 1}</span>
            <span>{line || " "}</span>
          </div>
        ))}
      </pre>
    </div>
  );
}

/* --------------------------------- controls -------------------------------- */

function ControlIconButton({ onClick, disabled, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-ink-800/70 text-slate-300 transition hover:border-brand-400/60 hover:text-brand-300 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function Controls({ stepper, disabled }) {
  const { playing, toggle, next, prev, reset, speed, setSpeed, index, frames, idle, atEnd } = stepper;
  const pct = frames.length ? ((index + 1) / frames.length) * 100 : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <ControlIconButton onClick={reset} disabled={disabled || idle} label="Restart this run">
            <Icon name="reset" size={14} />
          </ControlIconButton>
          <ControlIconButton onClick={prev} disabled={disabled || idle || index === 0} label="Previous step (←)">
            <Icon name="prev" size={14} />
          </ControlIconButton>
          <motion.button
            type="button"
            onClick={toggle}
            disabled={disabled || idle}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.92 }}
            aria-label={playing ? "Pause (Space)" : "Play (Space)"}
            title={playing ? "Pause (Space)" : "Play (Space)"}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-[0_6px_18px_-6px_rgba(79,70,229,0.7)] transition disabled:opacity-40"
          >
            <Icon name={playing ? "pause" : "play"} size={16} />
          </motion.button>
          <ControlIconButton onClick={next} disabled={disabled || idle || atEnd} label="Next step (→)">
            <Icon name="next" size={14} />
          </ControlIconButton>
        </div>

        <div className="relative flex min-w-[180px] flex-1 items-center">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 via-brand-400 to-flare-400"
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(frames.length - 1, 0)}
            value={index}
            onChange={(event) => stepper.seek(Number(event.target.value))}
            disabled={disabled || idle}
            className="step-range absolute inset-x-0 -top-0.5 w-full cursor-pointer opacity-0 disabled:cursor-default"
            style={{ height: "12px" }}
            aria-label="Seek step"
          />
          <span className="pointer-events-none absolute -top-6 right-0 font-mono text-[10px] text-slate-500">
            {frames.length ? `step ${index + 1} / ${frames.length}` : "no run yet"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {[0.5, 1, 1.5, 2].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSpeed(value)}
              className={`rounded-lg px-2 py-1.5 font-mono text-[11px] transition-all ${
                speed === value
                  ? "bg-brand-500/20 text-brand-300 shadow-[inset_0_0_0_1px_rgba(129,140,248,0.4)]"
                  : "text-slate-500 hover:bg-slate-500/10 hover:text-slate-300"
              }`}
            >
              {value}x
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
        <kbd>Space</kbd> play / pause
        <span className="text-slate-700">·</span>
        <kbd>←</kbd>
        <kbd>→</kbd> step through frames
        <span className="text-slate-700">·</span>
        <span>reset rewinds to the first frame</span>
      </div>
    </div>
  );
}

/* --------------------------------- misc ------------------------------------ */

export function PointerBadge({ children, tone = "brand", className = "" }) {
  const tones = {
    brand: "bg-brand-500 text-white",
    mint: "bg-mint-400 text-ink-950",
    rose: "bg-rose-400 text-white",
    amber: "bg-amber-300 text-ink-950",
    slate: "bg-slate-500 text-white",
    flare: "bg-flare-400 text-white",
  };
  return (
    <span className={`pointer-events-none rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-wide uppercase ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function EmptyHint({ children }) {
  return (
    <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-line px-4 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

export function Stat({ label, value, tone = "text-slate-200" }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 font-mono text-xs">
      <span className="text-[10px] tracking-wider text-slate-500 uppercase">{label}</span>
      <span className={tone}>{value}</span>
    </span>
  );
}

export function SectionHeading({ eyebrow, title, description, right }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow ? <p className="mb-1 font-mono text-[10px] tracking-[0.16em] text-brand-400 uppercase">{eyebrow}</p> : null}
        <h2 className="text-lg font-bold tracking-tight text-fg sm:text-xl">{title}</h2>
        {description ? <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-slate-400">{description}</p> : null}
      </div>
      {right}
    </div>
  );
}
