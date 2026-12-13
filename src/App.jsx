import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Layout from "./components/Layout.jsx";
import { ease } from "./components/ui.jsx";
import { useTheme } from "./lib/theme.js";
import HomePage from "./pages/Home.jsx";
import DataStructuresPage from "./pages/DataStructures.jsx";
import ArrayPage from "./pages/Array.jsx";
import SinglyListPage from "./pages/SinglyList.jsx";
import DoublyListPage from "./pages/DoublyList.jsx";
import StackPage from "./pages/Stack.jsx";
import QueuePage from "./pages/Queue.jsx";
import CircularQueuePage from "./pages/CircularQueue.jsx";
import AlgorithmsPage from "./pages/Algorithms.jsx";
import RealWorldPage from "./pages/RealWorld.jsx";
import ComparePage from "./pages/Compare.jsx";
import QuizPage from "./pages/Quiz.jsx";

const NAV = [
  {
    id: "learn",
    label: "Learn",
    items: [
      { id: "home", label: "Home", icon: "home" },
      {
        id: "data-structures",
        label: "Data Structures",
        icon: "layers",
        children: [
          { id: "array", label: "Array", tag: "O(1)" },
          { id: "singly", label: "Singly Linked List" },
          { id: "doubly", label: "Doubly Linked List" },
          { id: "stack", label: "Stack" },
          { id: "queue", label: "Queue" },
          { id: "circular", label: "Circular Queue" },
        ],
      },
      { id: "algorithms", label: "Algorithms", icon: "sort" },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    items: [
      { id: "real-world", label: "Real-World Apps", icon: "cpu" },
      { id: "compare", label: "Comparison Lab", icon: "compare" },
      { id: "quiz", label: "Quiz Mode", icon: "quiz" },
    ],
  },
];

const PAGES = {
  home: HomePage,
  "data-structures": DataStructuresPage,
  array: ArrayPage,
  singly: SinglyListPage,
  doubly: DoublyListPage,
  stack: StackPage,
  queue: QueuePage,
  circular: CircularQueuePage,
  algorithms: AlgorithmsPage,
  "real-world": RealWorldPage,
  compare: ComparePage,
  quiz: QuizPage,
};

function pageFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return Object.prototype.hasOwnProperty.call(PAGES, hash) ? hash : "home";
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [page, setPage] = useState(pageFromHash);

  useEffect(() => {
    const onHash = () => {
      setPage(pageFromHash());
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = (id) => {
    if (!Object.prototype.hasOwnProperty.call(PAGES, id)) return;
    window.location.hash = `/${id}`;
    setPage(id);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const Active = PAGES[page] ?? HomePage;

  return (
    <div className="app-backdrop app-grid relative min-h-screen">
      <Layout nav={NAV} page={page} go={go} theme={theme} onToggleTheme={toggleTheme}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.26, ease }}
          >
            <Active go={go} />
          </motion.div>
        </AnimatePresence>
      </Layout>
    </div>
  );
}
