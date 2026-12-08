import { useSyncExternalStore } from "react";

const wide = window.matchMedia("(min-width: 768px)");

const subscribe = (listener) => {
  wide.addEventListener("change", listener);
  return () => wide.removeEventListener("change", listener);
};

export function useWide() {
  return useSyncExternalStore(subscribe, () => wide.matches);
}
