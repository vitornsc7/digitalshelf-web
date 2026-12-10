import { useLayoutEffect, useRef, useState } from "react";
import { SHELF_FILTERS } from "../../lib/shelf";

const CHIP =
  "relative z-10 flex h-8 shrink-0 items-center rounded-full px-4 text-sm whitespace-nowrap transition-colors duration-300 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300";
const ACTIVE = "text-base-950";
const IDLE = "text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100";

export default function FilterChips({ filter, onFilter, options = SHELF_FILTERS, compact = false }) {
  const container = useRef(null);
  const chips = useRef(new Map());
  const [pill, setPill] = useState(null);
  const shownFilter = useRef(filter);

  useLayoutEffect(() => {
    const measure = () => {
      const chip = chips.current.get(filter);
      if (!chip) return;
      setPill((previous) => ({
        left: chip.offsetLeft,
        top: chip.offsetTop,
        width: chip.offsetWidth,
        height: chip.offsetHeight,
        animate: previous !== null,
      }));
    };
    measure();
    if (shownFilter.current !== filter) {
      shownFilter.current = filter;
      const chip = chips.current.get(filter);
      const box = container.current;
      if (chip && box.scrollWidth > box.clientWidth) {
        box.scrollTo({ left: chip.offsetLeft - (box.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
      }
    }
    const observer = new ResizeObserver(measure);
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [filter]);

  return (
    <div
      ref={container}
      className={`no-scrollbar relative -mx-4 flex items-center gap-1 overflow-x-auto px-4 desktop:mx-0 desktop:flex-wrap desktop:overflow-visible desktop:px-0 ${compact ? "mb-2 desktop:mb-3" : "mb-5 desktop:mb-8"}`}
    >
      {pill && (
        <span
          aria-hidden="true"
          className={`absolute rounded-full bg-olive-100 ${pill.animate ? "transition-[left,top,width] duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)] motion-reduce:transition-none" : ""}`}
          style={{ left: pill.left, top: pill.top, width: pill.width, height: pill.height }}
        />
      )}
      {options.map((option) => (
        <button
          key={option.value}
          ref={(element) => {
            if (element) chips.current.set(option.value, element);
            else chips.current.delete(option.value);
          }}
          type="button"
          onClick={() => onFilter(option.value)}
          className={`${CHIP} ${filter === option.value ? ACTIVE : IDLE}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
