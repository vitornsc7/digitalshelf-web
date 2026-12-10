export const ENTER = "animate-[tile-in_450ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none";

const ENTER_STEP_MS = 22;
const ENTER_MAX_STEPS = 24;

export const enterDelay = (index) => ({ animationDelay: `${Math.min(index, ENTER_MAX_STEPS) * ENTER_STEP_MS}ms` });
