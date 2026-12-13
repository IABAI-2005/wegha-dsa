/**
 * Frame primitives — deliberately free of React so algorithm modules and
 * Node-based tests can import them without pulling in the UI layer.
 *
 * A frame is an immutable snapshot of the structure plus everything the
 * player needs to explain it: narration, highlight roles, pointer positions,
 * auxiliary variables, the pseudocode line and an error flag.
 */

export function F(state, message, options = {}) {
  return {
    state,
    message,
    highlights: options.highlights ?? {},
    pointers: options.pointers ?? {},
    aux: options.aux ?? {},
    codeLine: options.codeLine ?? -1,
    error: options.error ?? false,
  };
}

export function uid() {
  return Math.random().toString(36).slice(2, 9);
}

/** Last frame wins: an operation with a trailing error frame has no commit. */
export function commitState(frames) {
  const last = frames[frames.length - 1];
  if (!last || last.error) return null;
  return last.state;
}

export function isErrorFrame(frame) {
  return Boolean(frame?.error);
}
