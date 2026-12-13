import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell from "../components/PageShell.jsx";
import { Btn, ComplexityPill, Icon, SectionHeading, ease } from "../components/ui.jsx";
import { KIND_LABELS, QUESTIONS, QUIZ_LEVELS, buildQuiz } from "../lib/quiz.js";

const SIZE = 8;
const LETTERS = ["A", "B", "C", "D"];

function poolSize(level) {
  if (level === "mixed") return SIZE;
  return Math.min(SIZE, QUESTIONS.filter((question) => question.level === level).length);
}

export default function QuizPage() {
  const [stage, setStage] = useState("setup");
  const [level, setLevel] = useState("mixed");
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState([]);

  const start = () => {
    setQuestions(buildQuiz(level, SIZE));
    setIndex(0);
    setSelected(null);
    setSubmitted(false);
    setAnswers([]);
    setStage("run");
  };

  const question = questions[index];
  const score = answers.filter((answer) => answer.correct).length;

  const submit = () => {
    if (selected === null || submitted) return;
    setSubmitted(true);
    setAnswers((previous) => [
      ...previous,
      { id: question.id, prompt: question.prompt, selected, correct: selected === question.answer, answer: question.answer, explain: question.explain, level: question.level },
    ]);
  };

  const advance = () => {
    if (index + 1 >= questions.length) {
      setStage("done");
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setSubmitted(false);
  };

  const retry = () => {
    setStage("setup");
    setQuestions([]);
    setAnswers([]);
    setSelected(null);
    setSubmitted(false);
  };

  return (
    <PageShell
      icon={<Icon name="quiz" size={22} />}
      title="Quiz Mode"
      description="Concept checks, real-world scenarios, next-step predictions, structure identification, complexity questions and full traces. Nothing is revealed until you submit — then every option explains itself."
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-[11px] text-slate-500">instant feedback per question</span>
          <span className="text-slate-700">·</span>
          <span className="font-mono text-[11px] text-slate-500">up to {SIZE} questions per round</span>
        </>
      }
    >
      <AnimatePresence mode="wait">
        {stage === "setup" && (
          <motion.div key="setup" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}>
            <div className="glass rounded-2xl p-5 sm:p-7">
              <SectionHeading
                eyebrow="Choose difficulty"
                title="How deep do you want to go?"
                description="Beginner covers definitions and order. Intermediate mixes complexity and tracing. Advanced expects you to reason about trade-offs and scheduler timelines."
              />
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[["mixed", "Mixed", "All six question types across every level"], ...QUIZ_LEVELS.map(([id, label]) => [id, label, levelBlurb(id)])].map(([id, label, blurb]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLevel(id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      level === id
                        ? "border-brand-400/60 bg-brand-500/10"
                        : "border-line bg-ink-800/40 hover:border-brand-400/40"
                    }`}
                  >
                    <span className={`text-[13px] font-bold ${level === id ? "text-brand-300" : "text-fg"}`}>{label}</span>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">{blurb}</p>
                  </button>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Btn tone="brand" icon="play" onClick={start} size="md">
                  Start {poolSize(level)} questions
                </Btn>
                <span className="text-[11.5px] text-slate-500">Answers stay hidden until you press Submit.</span>
              </div>
            </div>
          </motion.div>
        )}

        {stage === "run" && question && (
          <motion.div key={`q-${question.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }} className="flex flex-col gap-4">
            <div className="glass rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-brand-400/30 bg-brand-500/10 px-2.5 py-0.5 font-mono text-[10px] text-brand-300">
                    {question.level}
                  </span>
                  <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] text-slate-400">{KIND_LABELS[question.kind]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    {index + 1} / {questions.length}
                  </span>
                  <span className="font-mono text-[11px] text-mint-300">score {score}</span>
                </div>
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-700">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-flare-400"
                  animate={{ width: `${((index + (submitted ? 1 : 0)) / questions.length) * 100}%` }}
                  transition={{ type: "spring", stiffness: 220, damping: 30 }}
                />
              </div>

              <h2 className="mt-5 text-[17px] font-semibold leading-relaxed text-fg sm:text-lg">{question.prompt}</h2>

              {question.context && (
                <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-ink-950/70 px-4 py-3 font-mono text-[11.5px] leading-6 text-slate-300">
                  {question.context}
                </pre>
              )}

              <div className="mt-5 grid gap-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const isCorrect = submitted && optionIndex === question.answer;
                  const isWrongPick = submitted && isSelected && optionIndex !== question.answer;
                  return (
                    <button
                      key={option.text}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelected(optionIndex)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        isCorrect
                          ? "border-mint-400/60 bg-mint-400/10"
                          : isWrongPick
                          ? "border-rose-400/60 bg-rose-400/10"
                          : isSelected
                          ? "border-brand-400/60 bg-brand-500/10"
                          : "border-line bg-ink-800/40 hover:border-brand-400/40 hover:bg-ink-800/70"
                      } ${submitted ? "cursor-default" : ""}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-bold ${
                          isCorrect
                            ? "border-mint-400/50 text-mint-300"
                            : isWrongPick
                            ? "border-rose-400/50 text-rose-300"
                            : isSelected
                            ? "border-brand-400/50 text-brand-300"
                            : "border-line text-slate-500"
                        }`}
                      >
                        {isCorrect ? <Icon name="check" size={13} /> : isWrongPick ? <Icon name="x" size={13} /> : LETTERS[optionIndex]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[13px] leading-relaxed ${isCorrect ? "text-mint-200" : isWrongPick ? "text-rose-200" : "text-slate-200"}`}>
                          {option.text}
                        </span>
                        {submitted && (
                          <span className={`mt-1 block text-[11.5px] leading-relaxed ${isCorrect ? "text-mint-300/80" : isWrongPick ? "text-rose-300/80" : "text-slate-500"}`}>
                            {option.why}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {!submitted ? (
                  <>
                    <Btn tone="brand" icon="check" onClick={submit} disabled={selected === null}>
                      Submit answer
                    </Btn>
                    <span className="text-[11.5px] text-slate-500">{selected === null ? "Pick one option to enable Submit." : "Submit to reveal the explanations."}</span>
                  </>
                ) : (
                  <>
                    <Btn tone={selected === question.answer ? "mint" : "rose"} icon="arrowRight" onClick={advance}>
                      {index + 1 >= questions.length ? "See results" : "Next question"}
                    </Btn>
                    <span className={`text-[12px] font-medium ${selected === question.answer ? "text-mint-300" : "text-rose-300"}`}>
                      {selected === question.answer ? "Correct" : `Not quite — the answer is ${LETTERS[question.answer]}`}
                    </span>
                  </>
                )}
              </div>
            </div>

            {submitted && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass-soft rounded-2xl p-4">
                <p className="mb-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                  <Icon name="sparkles" size={12} /> why it matters
                </p>
                <p className="text-[12.5px] leading-relaxed text-slate-400">{question.explain}</p>
              </motion.div>
            )}
          </motion.div>
        )}

        {stage === "done" && (
          <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }} className="flex flex-col gap-4">
            <div className="glass rounded-2xl p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-brand-400 uppercase">Round complete</p>
                  <h2 className="mt-1 text-2xl font-extrabold text-fg">
                    {score} / {answers.length} correct
                  </h2>
                  <p className="mt-1 text-[13px] text-slate-400">{verdict(score, answers.length)}</p>
                </div>
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-brand-500/30 bg-brand-500/10">
                  <span className="font-mono text-2xl font-bold text-brand-300">{Math.round((score / Math.max(answers.length, 1)) * 100)}%</span>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Btn tone="brand" icon="reset" onClick={retry}>
                  New round
                </Btn>
                <Btn icon="quiz" onClick={() => setStage("setup")}>
                  Change difficulty
                </Btn>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {answers.map((answer, answerIndex) => (
                <div key={answer.id} className={`glass-soft rounded-xl p-4 ${answer.correct ? "border-mint-400/25" : "border-rose-400/25"}`}>
                  <div className="flex items-start gap-2.5">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${answer.correct ? "bg-mint-400/20 text-mint-300" : "bg-rose-400/20 text-rose-300"}`}>
                      <Icon name={answer.correct ? "check" : "x"} size={12} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium text-slate-200">
                        {answerIndex + 1}. {answer.prompt}
                      </p>
                      <p className="mt-1 text-[11.5px] text-slate-400">
                        <span className="text-slate-500">Your answer:</span> {questions.find((entry) => entry.id === answer.id)?.options[answer.selected]?.text ?? "—"}
                      </p>
                      {!answer.correct && (
                        <p className="mt-0.5 text-[11.5px] text-mint-300">
                          <span className="text-slate-500">Correct:</span> {questions.find((entry) => entry.id === answer.id)?.options[answer.answer]?.text}
                        </p>
                      )}
                      <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{answer.explain}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}

function levelBlurb(id) {
  if (id === "beginner") return "Definitions, ordering, and one-step traces.";
  if (id === "intermediate") return "Complexity, circular-queue arithmetic, undo design.";
  return "Trade-offs, binary-search traces, scheduling timelines.";
}

function verdict(score, total) {
  if (total === 0) return "No answers recorded.";
  const ratio = score / total;
  if (ratio === 1) return "Perfect round — every explanation agreed with you.";
  if (ratio >= 0.75) return "Strong result. Read the misses below; they target the same traps the lab visualizes.";
  if (ratio >= 0.5) return "Halfway there. Replay the visualizers behind the missed questions, then try again.";
  return "Use the explanations below as a map: each missed question links back to a structure in the lab.";
}
