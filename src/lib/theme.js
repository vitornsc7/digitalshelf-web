import { getSettings, subscribeSettings } from "./settings";

export const THEME_OPTIONS = [
  { value: "dark", label: "Escuro" },
  { value: "light", label: "Claro" },
  { value: "system", label: "Automático" },
];

const BAR_COLORS = { dark: "#1b1a18", light: "#e9e7e3" };

const media = window.matchMedia?.("(prefers-color-scheme: dark)");

function resolvedTheme() {
  const preference = getSettings().appearance.theme;
  if (preference === "light" || preference === "dark") return preference;
  return media?.matches === false ? "light" : "dark";
}

function apply() {
  const theme = resolvedTheme();
  const root = document.documentElement;
  root.classList.toggle("theme-light", theme === "light");
  root.classList.toggle("theme-dark", theme === "dark");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR_COLORS[theme]);
}

media?.addEventListener("change", apply);
subscribeSettings(apply);
apply();
