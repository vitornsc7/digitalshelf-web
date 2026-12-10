import { useEffect, useState } from "react";

const STEP = 24;
const STEP_DELAY_MS = 40;

export function useProgressive(total, resetKey, initial = STEP) {
  const [state, setState] = useState({ key: resetKey, count: initial });
  let count = state.count;

  if (state.key !== resetKey) {
    count = initial;
    setState({ key: resetKey, count: initial });
  }

  useEffect(() => {
    if (count >= total) return undefined;
    const grow = () => setState((current) => ({ ...current, count: current.count + STEP }));
    if (window.requestIdleCallback) {
      const idle = window.requestIdleCallback(grow, { timeout: STEP_DELAY_MS * 4 });
      return () => window.cancelIdleCallback(idle);
    }
    const timer = setTimeout(grow, STEP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [count, total]);

  return Math.min(count, total);
}
