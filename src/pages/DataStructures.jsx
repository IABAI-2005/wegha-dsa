import { motion } from "framer-motion";
import { Btn, ComplexityPill, Icon, Panel, SectionHeading, ease } from "../components/ui.jsx";
import { STRUCTURE_COLUMNS, STRUCTURE_MATRIX } from "../lib/structureMatrix.js";

const RULES = [
  {
    icon: "grid",
    title: "Need arr[i] in one step?",
    answer: "Array",
    detail: "Only contiguous memory gives O(1) random access. A linked list must walk from the head.",
  },
  {
    icon: "node",
    title: "Growing and shrinking constantly?",
    answer: "Linked List",
    detail: "No capacity limit and no shifting: inserting at the head is two pointer assignments.",
  },
  {
    icon: "swap",
    title: "Moving forwards and backwards?",
    answer: "Doubly Linked List",
    detail: "The prev pointer buys O(1) backward moves — the reason playlists and LRU caches use it.",
  },
  {
    icon: "layers",
    title: "Undo, nesting, or reverse order?",
    answer: "Stack",
    detail: "Anything that must unwind in the opposite order it arrived is a stack by nature.",
  },
  {
    icon: "arrowIn",
    title: "Fair, first-come-first-served?",
    answer: "Queue",
    detail: "Schedulers, buffers and BFS all require arrival order — that is exactly FIFO.",
  },
  {
    icon: "reverse",
    title: "Fixed buffer that must never waste space?",
    answer: "Circular Queue",
    detail: "The ring reuses slots freed at the front, keeping every enqueue and dequeue O(1).",
  },
];

export default function DataStructuresPage({ go }) {
  return (
    <div className="flex flex-col gap-6">
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
        <p className="font-mono text-[10px] tracking-[0.16em] text-brand-400 uppercase">Reference</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">Data Structures</h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-slate-400">
          Six structures, one question: which operations do you need to be fast? Every number below comes from the
          implementations in this lab — open any row to watch the algorithm run.
        </p>
      </motion.header>

      <Panel title="Complexity matrix" subtitle="Average case. “—” means the structure does not expose that operation.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line">
                <th className="sticky left-0 bg-ink-900/0 py-2 pr-3 text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                  Structure
                </th>
                {STRUCTURE_COLUMNS.map((column) => (
                  <th key={column.key} className="px-2 py-2 text-center text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STRUCTURE_MATRIX.map((row) => (
                <tr key={row.id} className="group border-b border-line last:border-0">
                  <td className="py-2.5 pr-3">
                    <button
                      onClick={() => go(row.id)}
                      className="flex flex-col items-start gap-0.5 text-left"
                      title={`Open the ${row.name} visualizer`}
                    >
                      <span className="text-[13px] font-semibold text-fg group-hover:text-brand-300">{row.name}</span>
                      <span className="text-[11px] text-slate-500">{row.tagline}</span>
                    </button>
                  </td>
                  {STRUCTURE_COLUMNS.map((column) => (
                    <td key={column.key} className="px-2 py-2.5 text-center">
                      {row[column.key] === "—" ? (
                        <span className="font-mono text-[11px] text-slate-600">—</span>
                      ) : (
                        <ComplexityPill label={row[column.key]} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 grid gap-2 border-t border-line pt-3 sm:grid-cols-2">
          <p className="text-[11.5px] text-slate-500">
            <span className="text-slate-400">Memory:</span> arrays are contiguous (cache-friendly); linked nodes are
            scattered and carry pointer overhead.
          </p>
          <p className="text-[11.5px] text-slate-500">
            <span className="text-slate-400">Growth:</span> arrays have fixed capacity, linked structures allocate on
            demand.
          </p>
        </div>
      </Panel>

      <SectionHeading
        eyebrow="Decision guide"
        title="Pick the structure from the operation you need"
        description="Start from the operation that must be fast, then accept the costs that come with it."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RULES.map((rule, index) => (
          <motion.div
            key={rule.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease, delay: index * 0.05 }}
            className="glass-soft rounded-2xl p-4"
          >
            <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-raised text-brand-300">
              <Icon name={rule.icon} size={15} />
            </span>
            <p className="text-[12.5px] font-medium text-slate-300">{rule.title}</p>
            <p className="mt-1 text-[15px] font-bold text-brand-300">{rule.answer}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">{rule.detail}</p>
          </motion.div>
        ))}
      </div>

      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div>
          <p className="text-[13px] font-semibold text-fg">Want the numbers from a real execution?</p>
          <p className="text-[12px] text-slate-400">The Comparison Lab runs both implementations and counts every step.</p>
        </div>
        <div className="flex gap-2">
          <Btn tone="brand" icon="compare" onClick={() => go("compare")}>
            Open Comparison Lab
          </Btn>
          <Btn icon="quiz" onClick={() => go("quiz")}>
            Take the quiz
          </Btn>
        </div>
      </div>
    </div>
  );
}
