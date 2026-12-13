import { motion } from "framer-motion";
import { ease } from "./ui.jsx";
import LearnPanel from "./LearnPanel.jsx";

/** Shared layout for every visualizer page. */
export default function PageShell({ icon, title, description, chips, codeTitle, code, activeLine, notes, topic, children }) {
  return (
    <div className="flex flex-col gap-5">
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/12 text-brand-300">
            {icon}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-fg sm:text-[28px]">{title}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">{chips}</div>
          </div>
        </div>
        <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-slate-400">{description}</p>
      </motion.header>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">{children}</div>
        <aside className="flex flex-col gap-4 xl:sticky xl:top-[72px]">
          {code ? <CodeCard title={codeTitle} code={code} activeLine={activeLine} /> : null}
          {notes}
        </aside>
      </div>

      {topic ? <LearnPanel topic={topic} /> : null}
    </div>
  );
}

function CodeCard({ title, code, activeLine }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-ink-950/80">
      <div className="flex items-center gap-2 border-b border-line bg-ink-900/80 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-mint-300/70" />
        <span className="ml-2 truncate font-mono text-[11px] text-slate-400">{title}</span>
      </div>
      <pre className="max-h-[420px] overflow-auto p-1.5 font-mono text-[12px] leading-6">
        {code.map((line, i) => (
          <div
            key={i}
            className={`flex gap-3 whitespace-pre px-2.5 transition-colors duration-150 ${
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

export function NoteCard({ title, children, icon }) {
  return (
    <div className="glass-soft rounded-2xl p-4">
      <h4 className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
        {icon}
        {title}
      </h4>
      <div className="text-[12.5px] leading-relaxed text-slate-400">{children}</div>
    </div>
  );
}
