import { useEffect } from "react";

const RELEASE_DELAY_MS = 5000;
const entries = new WeakMap();

function scheduleRelease(blob, entry) {
  setTimeout(() => {
    if (entry.users > 0 || entries.get(blob) !== entry) return;
    URL.revokeObjectURL(entry.url);
    entries.delete(blob);
  }, RELEASE_DELAY_MS);
}

function entryFor(blob) {
  let entry = entries.get(blob);
  if (!entry) {
    entry = { url: URL.createObjectURL(blob), users: 0 };
    entries.set(blob, entry);
    scheduleRelease(blob, entry);
  }
  return entry;
}

export function useBlobUrl(blob) {
  const url = blob ? entryFor(blob).url : null;

  useEffect(() => {
    if (!blob) return undefined;
    const entry = entryFor(blob);
    entry.users += 1;
    return () => {
      entry.users -= 1;
      scheduleRelease(blob, entry);
    };
  }, [blob]);

  return url;
}
