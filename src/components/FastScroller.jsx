import { useCallback, useEffect, useRef, useState } from "react";

const TOP_OFFSET = 56;
const MIN_THUMB = 36;
const BUBBLE_SIZE = 56;
const BUBBLE_MARGIN = 8;
const HIDE_AFTER_MS = 1000;
const MIN_SCROLL = 24;
const LETTER_REFERENCE_TOP = TOP_OFFSET + 16;

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

function letterAt(ratio) {
  const items = document.querySelectorAll("[data-scroll-letter]");
  if (!items.length) return null;
  const reference = LETTER_REFERENCE_TOP + (window.innerHeight - LETTER_REFERENCE_TOP) * ratio;
  if (items[0].getBoundingClientRect().top > reference) return null;
  let low = 0;
  let high = items.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (items[middle].getBoundingClientRect().bottom > reference) high = middle;
    else low = middle + 1;
  }
  return items[low].dataset.scrollLetter || null;
}

function thumbHeight() {
  const track = window.innerHeight - TOP_OFFSET;
  const ratio = window.innerHeight / document.documentElement.scrollHeight;
  return Math.max(MIN_THUMB, Math.min(track, track * ratio));
}

export default function FastScroller() {
  const trackRef = useRef(null);
  const hideTimer = useRef(null);
  const frame = useRef(0);
  const dragging = useRef(false);
  const hovering = useRef(false);
  const grab = useRef(0);
  const [state, setState] = useState({
    visible: false,
    active: false,
    dragging: false,
    ratio: 0,
    thumb: MIN_THUMB,
    letter: null,
  });

  const update = useCallback(() => {
    frame.current = 0;
    const max = maxScroll();
    if (max < MIN_SCROLL) {
      setState((current) => (current.visible ? { ...current, visible: false } : current));
      return;
    }

    const ratio = Math.min(1, Math.max(0, window.scrollY / max));

    setState({
      visible: true,
      active: dragging.current || hovering.current,
      dragging: dragging.current,
      ratio,
      thumb: thumbHeight(),
      letter: dragging.current ? letterAt(ratio) : null,
    });

    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (dragging.current || hovering.current) return;
      setState((current) => ({ ...current, visible: false }));
    }, HIDE_AFTER_MS);
  }, []);

  useEffect(() => {
    const schedule = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame.current);
      clearTimeout(hideTimer.current);
    };
  }, [update]);

  const scrollToPointer = (clientY) => {
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = (clientY - rect.top - grab.current) / (rect.height - state.thumb);
    window.scrollTo(0, Math.min(1, Math.max(0, ratio)) * maxScroll());
  };

  const handlers = {
    onPointerEnter() {
      hovering.current = true;
      update();
    },
    onPointerLeave() {
      hovering.current = false;
      update();
    },
    onPointerDown(event) {
      if (event.button !== 0 || maxScroll() < MIN_SCROLL) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);

      const rect = trackRef.current.getBoundingClientRect();
      const thumbTop = rect.top + state.ratio * (rect.height - state.thumb);
      const onThumb = event.clientY >= thumbTop && event.clientY <= thumbTop + state.thumb;
      grab.current = onThumb ? event.clientY - thumbTop : state.thumb / 2;

      dragging.current = true;
      scrollToPointer(event.clientY);
      update();
    },
    onPointerMove(event) {
      if (dragging.current) scrollToPointer(event.clientY);
    },
    onPointerUp(event) {
      if (!dragging.current) return;
      dragging.current = false;
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      update();
    },
  };
  handlers.onPointerCancel = handlers.onPointerUp;

  return (
    <div
      ref={trackRef}
      aria-hidden
      className="fixed right-0 bottom-[calc(var(--safe-bottom)+4.25rem)] z-40 w-6 touch-none select-none md:bottom-0 md:w-3"
      style={{ top: `calc(var(--safe-top) + ${TOP_OFFSET}px)` }}
      {...handlers}
    >
      <div
        className={`absolute right-1 rounded-full transition-[opacity,width,background-color] duration-200 ${state.visible ? "opacity-100" : "opacity-0"
          } ${state.active ? "w-1.5" : "w-1"} ${state.dragging ? "bg-olive-200" : state.active ? "bg-olive-400/60" : "bg-olive-500/40"
          }`}
        style={{
          height: state.thumb,
          top: `calc(${state.ratio} * (100% - ${state.thumb}px))`,
        }}
      />
      {state.dragging && state.letter && (
        <span
          className="absolute right-7 flex size-14 items-center justify-center rounded-full bg-olive-900/85 text-2xl font-light text-olive-50 shadow-lg shadow-black/10 backdrop-blur-md animate-fade-in light:[box-shadow:0_1px_3px_rgb(70_60_40/0.06),0_10px_20px_-10px_rgb(70_60_40/0.14)]!"
          style={{
            top: `clamp(${BUBBLE_MARGIN}px, calc(${state.ratio} * (100% - ${state.thumb}px) + ${state.thumb / 2 - BUBBLE_SIZE / 2}px), calc(100% - ${BUBBLE_SIZE + BUBBLE_MARGIN}px))`,
          }}
        >
          {state.letter}
        </span>
      )}
    </div>
  );
}
