import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell.jsx";
import { ComplexityPill, Icon, OpButton, OpGroup, Stat, ease } from "../components/ui.jsx";
import { COMPARISONS, runComparison } from "../lib/compare.js";

export default function ComparePage() {
  const [active, setActive] = useState(COMPARISONS[0].id);
  const comparison = useMemo(() => runComparison(active), [active]);

  return (
    <PageShell
      icon={<Icon name="compare" size={22} />}
      title="Comparison Lab"
      description="Two implementations, one operation sequence, both executed for real. The step counts below are produced by instrumenting the code as it runs — they are not copied from a complexity table."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">…versus</span>
          <ComplexityPill label="O(n)" />
          <span className="text-[11px] text-slate-500">measured on the same input</span>
        </>
      }
    >
      <OpGroup>
        {COMPARISONS.map((entry) => (
          <OpButton key={entry.id} groupId="compare-tabs" active={active === entry.id} icon="compare" onClick={() => setActive(entry.id)}>
            {entry.title}
          </OpButton>
        ))}
      </OpGroup>

      <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease }} className="flex flex-col gap-4">
        <div className="glass rounded-2xl p-4 sm:p-5">
          <h2 className="text-[15px] font-bold text-fg">{comparison.title}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{comparison.question}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {comparison.scenario.map((step, index) => (
              <span key={`${step}-${index}`} className="rounded-lg border border-line bg-ink-800/50 px-2.5 py-1 font-mono text-[10.5px] text-slate-400">
                {index + 1}. {step}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <SideCard side={comparison.result.left} tone="brand" />
          <SideCard side={comparison.result.right} tone="flare" />
        </div>

        <div className="glass rounded-2xl p-4 sm:p-5">
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-mint-300 uppercase">
            <Icon name="check" size={12} /> what the numbers actually say
          </p>
          <ul className="space-y-1.5">
            {comparison.result.verdict.map((line) => (
              <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-slate-400">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-mint-400" />
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-line pt-2 text-[10.5px] text-slate-500">
            Memory figures assume 4-byte values and 8-byte links — illustrative, but computed from the live node count, not guessed.
          </p>
        </div>
      </motion.div>
    </PageShell>
  );
}

function SideCard({ side, tone }) {
  const accent = tone === "brand" ? "text-brand-300" : "text-flare-300";
  const border = tone === "brand" ? "border-brand-400/30" : "border-flare-400/30";

  return (
    <div className={`glass flex flex-col rounded-2xl border ${border} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={`text-[13px] font-bold ${accent}`}>{side.name}</h3>
        <span className="font-mono text-[10px] text-slate-500">{side.totals.steps} steps</span>
      </div>

      <div className="mt-3 space-y-2">
        <div className="rounded-lg border border-line bg-ink-950/40 px-3 py-2">
          <p className="font-mono text-[9px] tracking-wider text-slate-500 uppercase">initial state</p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-300">{side.initial}</p>
        </div>

        <div className="overflow-hidden rounded-lg border border-line">
          <div className="flex items-center justify-between bg-ink-800/60 px-3 py-1.5">
            <span className="font-mono text-[9px] tracking-wider text-slate-500 uppercase">executed operations</span>
            <span className="font-mono text-[9px] text-slate-500">steps</span>
          </div>
          <ul>
            {side.ops.map((entry, index) => (
              <li key={`${entry.op}-${index}`} className="border-t border-line px-3 py-2 first:border-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-200">{entry.op}</span>
                  <span className={`font-mono text-[11px] ${entry.steps === 0 ? "text-rose-300" : "text-brand-300"}`}>
                    {entry.steps === 0 ? "blocked" : entry.steps}
                  </span>
                </div>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{entry.note}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-line bg-ink-950/40 px-3 py-2">
          <p className="font-mono text-[9px] tracking-wider text-slate-500 uppercase">final state</p>
          <p className="mt-0.5 font-mono text-[11px] text-mint-300">{side.final}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
        <Stat label="steps" value={side.totals.steps} tone={accent} />
        <Stat label="moves" value={side.totals.moves} />
        <Stat label="pointer writes" value={side.totals.pointers} />
        {side.totals.rejected !== undefined && <Stat label="rejected" value={side.totals.rejected} tone={side.totals.rejected ? "text-rose-300" : "text-mint-300"} />}
      </div>

      <p className="mt-2 font-mono text-[10px] text-slate-500">{side.memory}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {side.complexity.map((label) => (
          <span key={label} className="rounded-md border border-line bg-raised px-2 py-0.5 font-mono text-[10px] text-slate-400">
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
