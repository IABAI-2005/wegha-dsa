import { useState } from "react";
import { motion } from "framer-motion";
import { ComplexityPill, Icon } from "./ui.jsx";
import { LESSONS } from "../lib/lessons.js";

const TABS = [
  ["overview", "Overview"],
  ["tradeoffs", "Trade-offs"],
  ["complexity", "Complexity"],
  ["world", "Real world"],
  ["practice", "Practice"],
];

/** Tabbed lesson content shared by every structure page. */
export default function LearnPanel({ topic }) {
  const [tab, setTab] = useState("overview");
  const lesson = LESSONS[topic];
  if (!lesson) return null;

  return (
    <section className="glass rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-400/30 bg-brand-500/10 text-brand-300">
            <Icon name="book" size={15} />
          </span>
          <div>
            <h3 className="text-[13px] font-semibold text-fg">Learn {lesson.title}</h3>
            <p className="text-[11px] text-slate-500">{lesson.tagline}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-ink-950/50 p-1">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-2.5 py-1 text-[11.5px] font-medium transition ${
                tab === id ? "bg-brand-500/20 text-brand-300" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="mt-4">
        {tab === "overview" && <OverviewTab lesson={lesson} />}
        {tab === "tradeoffs" && <TradeoffsTab lesson={lesson} />}
        {tab === "complexity" && <ComplexityTab lesson={lesson} />}
        {tab === "world" && <WorldTab lesson={lesson} />}
        {tab === "practice" && <PracticeTab lesson={lesson} />}
      </motion.div>
    </section>
  );
}

function OverviewTab({ lesson }) {
  return (
    <div className="space-y-4">
      <p className="text-[13px] leading-relaxed text-slate-400">{lesson.what}</p>
      <div>
        <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">How it works</p>
        <ol className="space-y-1.5">
          {lesson.how.map((line, index) => (
            <li key={line} className="flex gap-2.5 text-[12.5px] leading-relaxed text-slate-400">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-500/20 font-mono text-[9px] font-bold text-brand-300">
                {index + 1}
              </span>
              {line}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function TradeoffsTab({ lesson }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-mint-300 uppercase">Use it when</p>
        <ul className="space-y-1.5">
          {lesson.use.map((line) => (
            <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-slate-400">
              <Icon name="check" size={13} className="mt-0.5 shrink-0 text-mint-300" />
              {line}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-rose-300 uppercase">Avoid it when</p>
        <ul className="space-y-1.5">
          {lesson.avoid.map((line) => (
            <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-slate-400">
              <Icon name="x" size={13} className="mt-0.5 shrink-0 text-rose-300" />
              {line}
            </li>
          ))}
        </ul>
      </div>
      <div className="sm:col-span-2">
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-mint-400/20 bg-mint-400/5 p-3">
            <p className="mb-1 text-[10px] font-semibold tracking-[0.14em] text-mint-300 uppercase">Strengths</p>
            {lesson.pros.map((line) => (
              <p key={line} className="text-[12px] leading-relaxed text-slate-400">
                · {line}
              </p>
            ))}
          </div>
          <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
            <p className="mb-1 text-[10px] font-semibold tracking-[0.14em] text-rose-300 uppercase">Costs</p>
            {lesson.cons.map((line) => (
              <p key={line} className="text-[12px] leading-relaxed text-slate-400">
                · {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ComplexityTab({ lesson }) {
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-line">
        <table className="w-full text-left text-[12.5px]">
          <thead className="bg-ink-800/60 text-[10px] tracking-[0.12em] text-slate-500 uppercase">
            <tr>
              <th className="px-3 py-2 font-semibold">Operation</th>
              <th className="px-3 py-2 text-right font-semibold">Time</th>
            </tr>
          </thead>
          <tbody>
            {lesson.complexity.map((row) => (
              <tr key={row.op} className="border-t border-line">
                <td className="px-3 py-2 text-slate-400">{row.op}</td>
                <td className="px-3 py-2 text-right">
                  <ComplexityPill label={row.time} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="font-mono text-[11px] text-slate-500">Auxiliary space: {lesson.space}</p>
    </div>
  );
}

function WorldTab({ lesson }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {lesson.realWorld.map((line) => (
        <li key={line} className="rounded-xl border border-line bg-raised p-3 text-[12.5px] leading-relaxed text-slate-400">
          {line}
        </li>
      ))}
    </ul>
  );
}

function PracticeTab({ lesson }) {
  return (
    <div className="rounded-xl border border-amber-400/25 bg-amber-400/5 p-4">
      <p className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-amber-300 uppercase">
        <Icon name="sparkles" size={12} /> Try it yourself
      </p>
      <p className="text-[13px] leading-relaxed text-slate-300">{lesson.challenge}</p>
      <p className="mt-2 text-[11px] text-slate-500">Use the visualizer above — enter your own data, run the operation, then scrub back through the frames.</p>
    </div>
  );
}
