export const NO_INITIAL = "—";

export function initialOf(text) {
  const first = String(text || "")
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .charAt(0)
    .toUpperCase();
  if (!first) return NO_INITIAL;
  return /[A-Z0-9]/.test(first) ? first : "#";
}
