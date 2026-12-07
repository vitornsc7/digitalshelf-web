import { useRef } from "react";

export function useLongPress(onLongPress, onClick, delay = 480) {
  const timer = useRef(null);
  const fired = useRef(false);
  const start = useRef(null);

  const clear = () => {
    clearTimeout(timer.current);
    timer.current = null;
  };

  return {
    onPointerDown(event) {
      fired.current = false;
      start.current = { x: event.clientX, y: event.clientY };
      clear();
      timer.current = setTimeout(() => {
        fired.current = true;
        navigator.vibrate?.(15);
        onLongPress();
      }, delay);
    },
    onPointerMove(event) {
      if (!start.current) return;
      const dx = Math.abs(event.clientX - start.current.x);
      const dy = Math.abs(event.clientY - start.current.y);
      if (dx > 10 || dy > 10) clear();
    },
    onPointerUp: clear,
    onPointerCancel: () => {
      clear();
      start.current = null;
      fired.current = true;
    },
    onContextMenu(event) {
      event.preventDefault();
      if (!fired.current) {
        clear();
        fired.current = true;
        onLongPress();
      }
    },
    onClick() {
      if (fired.current) return;
      onClick?.();
    },
  };
}
