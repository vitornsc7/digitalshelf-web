import { INPUT } from "./styles";

export default function PagesInput({ value, onChange, disabled = false, className = "" }) {
  const filled = value !== null && value !== undefined && value !== "" && value !== 0;

  return (
    <div className={`relative ${className}`}>
      <input
        aria-label="Páginas"
        value={filled ? value : ""}
        disabled={disabled}
        inputMode="numeric"
        placeholder="Qtd. Páginas"
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
          onChange?.(digits ? Number(digits) : null);
        }}
        className={`${INPUT} disabled:opacity-60 ${filled ? "pr-11! text-right" : ""}`}
      />
      {filled && (
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-olive-500">
          pág.
        </span>
      )}
    </div>
  );
}
