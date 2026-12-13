import { motion } from "framer-motion";
import { ComplexityPill, Icon, ease } from "../components/ui.jsx";

const STRUCTURES = [
  {
    id: "array",
    title: "Array",
    desc: "Contiguous memory · insert · delete · search · sort · merge",
    icon: "grid",
    accent: "from-sky-400 to-indigo-500",
    tag: "O(1) access",
  },
  {
    id: "singly",
    title: "Singly Linked List",
    desc: "Nodes and pointers · insert first/end/after · delete by value",
    icon: "node",
    accent: "from-brand-400 to-flare-400",
    tag: "O(1) at head",
  },
  {
    id: "doubly",
    title: "Doubly Linked List",
    desc: "prev ⇄ next · insertFirst · append · insert at position",
    icon: "swap",
    accent: "from-flare-400 to-rose-400",
    tag: "O(1) at head",
  },
  {
    id: "stack",
    title: "Stack",
    desc: "LIFO · push · pop · peek · overflow and underflow",
    icon: "layers",
    accent: "from-mint-300 to-emerald-500",
    tag: "O(1) push/pop",
  },
  {
    id: "queue",
    title: "Queue",
    desc: "FIFO · enqueue · dequeue · front and rear · merge queues",
    icon: "arrowIn",
    accent: "from-amber-300 to-orange-500",
    tag: "O(1) enqueue/dequeue",
  },
  {
    id: "circular",
    title: "Circular Queue",
    desc: "Ring buffer · wrap-around · no wasted slots",
    icon: "reverse",
    accent: "from-cyan-400 to-brand-500",
    tag: "O(1) ring",
  },
  {
    id: "algorithms",
    title: "Algorithms",
    desc: "Bubble sort · linear search · binary search",
    icon: "sort",
    accent: "from-indigo-400 to-violet-500",
    tag: "O(n²) → O(log n)",
  },
];

const PRACTICE = [
  {
    id: "real-world",
    title: "Real-World Applications",
    desc: "An ML dataset manager, a music playlist, a function-call stack and a CPU scheduler — all built on the same structures.",
    icon: "cpu",
  },
  {
    id: "compare",
    title: "Comparison Lab",
    desc: "Run two implementations side by side and compare real operation counts, not hand-waved complexity claims.",
    icon: "compare",
  },
  {
    id: "quiz",
    title: "Quiz Mode",
    desc: "Beginner to advanced questions with instant explanations for every answer.",
    icon: "quiz",
  },
];

const BIG_O = [
  { name: "O(1)", label: "Constant", note: "Array access by index · push/pop on a stack", tone: "bg-mint-400" },
  { name: "O(log n)", label: "Logarithmic", note: "Binary search — the input is halved every step", tone: "bg-brand-400" },
  { name: "O(n)", label: "Linear", note: "Traversing a linked list · linear search", tone: "bg-amber-300" },
  { name: "O(n log n)", label: "Linearithmic", note: "Merge sort · quick sort", tone: "bg-flare-400" },
  { name: "O(n²)", label: "Quadratic", note: "Bubble sort — nested loops over the input", tone: "bg-rose-400" },
];

export default function Home({ go }) {
  return (
    <div className="flex flex-col gap-14">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden">
        <div className="blob absolute -top-20 left-[8%] h-72 w-72 rounded-full bg-brand-500/20" />
        <div className="blob absolute top-24 right-[12%] h-64 w-64 rounded-full bg-flare-400/15" style={{ animationDelay: "-5s" }} />
        <div className="blob absolute top-64 left-[45%] h-56 w-56 rounded-full bg-mint-300/10" style={{ animationDelay: "-9s" }} />
      </div>

      <section className="relative overflow-hidden pt-4 text-center sm:pt-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease }}
          className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 font-mono text-[11px] text-brand-300"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
          CSC313 · Data Structures — interactive edition
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease, delay: 0.08 }}
          className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-fg sm:text-6xl"
        >
          See how data structures{" "}
          <span className="bg-gradient-to-r from-brand-400 via-flare-400 to-mint-400 bg-clip-text text-transparent">
            actually think
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease, delay: 0.16 }}
          className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-400 sm:text-base"
        >
          Every structure from the course, implemented from the lecture algorithms and running live in your browser.
          Enter your own data, press Run, and watch each pointer move — with a narration line and the matching
          pseudocode highlighted at every step.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            onClick={() => go("array")}
            className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(79,70,229,0.7)] transition hover:brightness-110 active:scale-95"
          >
            Start with arrays
          </button>
          <button
            onClick={() => go("real-world")}
            className="rounded-xl border border-line bg-ink-800/60 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-brand-400/60 hover:text-brand-300 active:scale-95"
          >
            Try a real-world app
          </button>
          <button
            onClick={() => go("quiz")}
            className="rounded-xl border border-line px-6 py-3 text-sm font-semibold text-slate-300 transition hover:border-brand-400/60 hover:text-brand-300 active:scale-95"
          >
            Test yourself
          </button>
        </motion.div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[10.5px] text-slate-500">
          <span>7 visualizers</span>
          <span className="text-slate-700">·</span>
          <span>4 real-world simulators</span>
          <span className="text-slate-700">·</span>
          <span>custom input on every page</span>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-brand-400 uppercase">Learn</p>
            <h2 className="text-xl font-bold tracking-tight text-fg">The structures</h2>
          </div>
          <button onClick={() => go("data-structures")} className="text-[12px] font-medium text-brand-300 hover:underline">
            Compare them all →
          </button>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {STRUCTURES.map((structure, index) => (
            <motion.button
              key={structure.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, ease, delay: index * 0.05 }}
              whileHover={{ y: -6, transition: { type: "spring", stiffness: 300, damping: 22 } }}
              onClick={() => go(structure.id)}
              className="glass group relative overflow-hidden rounded-2xl p-5 text-left"
            >
              <div
                className={`absolute -top-14 -right-14 h-36 w-36 rounded-full bg-gradient-to-br ${structure.accent} opacity-[0.12] blur-2xl transition-all duration-300 group-hover:scale-125 group-hover:opacity-30`}
              />
              <div className="mb-3.5 flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${structure.accent} text-white shadow-sm`}>
                  <Icon name={structure.icon} size={19} />
                </span>
                <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-slate-500">{structure.tag}</span>
              </div>
              <h3 className="text-[15px] font-bold text-fg transition-colors group-hover:text-brand-300">{structure.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{structure.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-300">
                Open
                <Icon name="arrowRight" size={12} className="transition-transform group-hover:translate-x-1" />
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4">
          <p className="font-mono text-[10px] tracking-[0.16em] text-flare-300 uppercase">Practice</p>
          <h2 className="text-xl font-bold tracking-tight text-fg">Apply what you learned</h2>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-3">
          {PRACTICE.map((item, index) => (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease, delay: index * 0.07 }}
              whileHover={{ y: -5 }}
              onClick={() => go(item.id)}
              className="glass-soft group rounded-2xl p-5 text-left transition hover:border-brand-400/40"
            >
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-raised text-brand-300">
                <Icon name={item.icon} size={17} />
              </span>
              <h3 className="text-[14px] font-bold text-fg">{item.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{item.desc}</p>
            </motion.button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 text-center">
          <h2 className="text-xl font-bold text-fg sm:text-2xl">Time complexity, at a glance</h2>
          <p className="mx-auto mt-2 max-w-xl text-[13px] text-slate-400">
            Big-O describes the worst case: how the running time grows as the input scales up.
          </p>
        </div>
        <div className="glass overflow-hidden rounded-2xl">
          {BIG_O.map((row, index) => (
            <motion.div
              key={row.name}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease, delay: index * 0.06 }}
              className="flex items-center gap-4 border-b border-line px-5 py-3.5 last:border-0 sm:gap-6 sm:px-6"
            >
              <span className={`h-7 w-1.5 shrink-0 rounded-full ${row.tone}`} />
              <ComplexityPill label={row.name} className="w-24 shrink-0 justify-center" />
              <span className="hidden w-28 shrink-0 text-[11px] font-semibold tracking-wide text-slate-500 uppercase sm:block">{row.label}</span>
              <span className="text-[12.5px] text-slate-400">{row.note}</span>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="grid gap-3.5 sm:grid-cols-3">
        {[
          { n: "01", t: "Pick a structure", d: "Array, linked lists, stack, queues — each implemented from the course algorithms." },
          { n: "02", t: "Enter your own data", d: "Load any values you like, then choose an operation such as insert or delete." },
          { n: "03", t: "Watch every step", d: "Pointers, shifts and comparisons become animated frames with pseudocode sync." },
        ].map((step, index) => (
          <motion.div
            key={step.n}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease, delay: index * 0.08 }}
            className="glass-soft rounded-2xl p-5"
          >
            <span className="font-mono text-[13px] font-bold text-brand-400">{step.n}</span>
            <h3 className="mt-1.5 text-[14px] font-bold text-fg">{step.t}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{step.d}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
