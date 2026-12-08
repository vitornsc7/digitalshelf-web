import { useEffect, useRef, useState } from "react";

const COUNT_MS = 1100;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function CountUp({ value, delay = 0 }) {
  const counting = !reducedMotion();
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (!counting) return undefined;
    let frame;
    let start;
    const origin = from.current;
    const step = (time) => {
      start ??= time;
      const progress = Math.min((time - start) / COUNT_MS, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = Math.round(origin + (value - origin) * eased);
      from.current = current;
      setShown(current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    const timer = setTimeout(() => {
      frame = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [value, counting, delay]);

  return (counting ? shown : value).toLocaleString("pt-BR");
}
