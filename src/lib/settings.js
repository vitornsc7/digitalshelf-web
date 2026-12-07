import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "./storage";

const STORAGE_KEY = "digitalshelf-web:settings";

const DEFAULT_SETTINGS = {
  appearance: {
    theme: "dark",
  },
};

let current = {
  appearance: { ...DEFAULT_SETTINGS.appearance, ...readJson(STORAGE_KEY)?.appearance },
};
const listeners = new Set();

export function getSettings() {
  return current;
}

export function updateSettings(section, changes) {
  current = { ...current, [section]: { ...current[section], ...changes } };
  writeJson(STORAGE_KEY, current);
  for (const listener of listeners) listener();
}

export function subscribeSettings(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSettings() {
  return useSyncExternalStore(subscribeSettings, getSettings);
}
