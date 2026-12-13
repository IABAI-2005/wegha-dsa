import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Step player: walks an array of frames forward/backward at a configurable
 * speed. Frames are produced by the pure generators in `lib/dsa/*`, so the
 * player never computes algorithm state itself.
 */
export function useStepper({ keyboard = true } = {}) {
  const [frames, setFrames] = useState([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef(null);

  const run = useCallback((newFrames, autoplay = true) => {
    if (!newFrames || newFrames.length === 0) return;
    setFrames(newFrames);
    setIndex(0);
    setPlaying(autoplay && newFrames.length > 1);
  }, []);

  const stop = useCallback(() => setPlaying(false), []);
  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => setPlaying((p) => !p), []);

  const next = useCallback(() => {
    setPlaying(false);
    setIndex((i) => Math.min(i + 1, frames.length - 1));
  }, [frames.length]);

  const prev = useCallback(() => {
    setPlaying(false);
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);

  const seek = useCallback(
    (i) => {
      setPlaying(false);
      setIndex(Math.max(0, Math.min(i, frames.length - 1)));
    },
    [frames.length]
  );

  const clear = useCallback(() => {
    setPlaying(false);
    setFrames([]);
    setIndex(0);
  }, []);

  // auto-advance while playing
  useEffect(() => {
    if (!playing) return undefined;
    if (frames.length === 0) return undefined;
    if (index >= frames.length - 1) {
      setPlaying(false);
      return undefined;
    }
    timerRef.current = setTimeout(() => {
      setIndex((i) => Math.min(i + 1, frames.length - 1));
    }, 950 / speed);
    return () => clearTimeout(timerRef.current);
  }, [playing, index, frames.length, speed]);

  // Space = play/pause, ArrowLeft/Right = step. Space is left alone when a
  // button or link has focus (it should activate that control), but the arrow
  // keys keep working after pressing Run — otherwise focus would silently
  // swallow the playback shortcuts.
  useEffect(() => {
    if (!keyboard) return undefined;
    const onKey = (event) => {
      const tag = event.target?.tagName;
      if (["INPUT", "SELECT", "TEXTAREA"].includes(tag) || event.target?.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const controlFocused = tag === "BUTTON" || tag === "A";
      const isSpace = event.code === "Space" || event.key === " ";
      const isRight = event.code === "ArrowRight" || event.key === "ArrowRight";
      const isLeft = event.code === "ArrowLeft" || event.key === "ArrowLeft";
      if (controlFocused && isSpace) return;
      if (frames.length === 0) return;
      if (isSpace) {
        event.preventDefault();
        setPlaying((p) => !p);
      } else if (isRight) {
        event.preventDefault();
        setPlaying(false);
        setIndex((i) => Math.min(i + 1, frames.length - 1));
      } else if (isLeft) {
        event.preventDefault();
        setPlaying(false);
        setIndex((i) => Math.max(i - 1, 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [frames.length, keyboard]);

  const idle = frames.length === 0;

  return {
    frames,
    frame: frames[index] ?? null,
    index,
    total: frames.length,
    playing,
    speed,
    idle,
    atEnd: frames.length > 0 && index === frames.length - 1,
    run,
    stop,
    play,
    pause,
    toggle,
    next,
    prev,
    reset,
    clear,
    setSpeed,
    seek,
  };
}

export { F, uid } from "./frames.js";
