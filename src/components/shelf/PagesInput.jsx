import { INPUT } from "./styles";

export default function PagesInput({ value, onChange, disabled = false, placeholder = "Qtd. Páginas", className = "" }) {
  const filled = value !== null && value !== undefined && value !== "" && value !== 0;

  return (
    <div className={`relative ${className}`}>
      <input
        aria-label="Páginas"
        value={filled ? value : ""}
        disabled={disabled}
        inputMode="numeric"
        placeholder={placeholder}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
          onChange?.(digits ? Number(digits) : null);
        }}
        className={`${INPUT} disabled:opacity-60 ${filled ? "pr-9! text-right" : ""}`}
      />
      {filled && (
        <span className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 text-sm text-olive-600">
          pág.
        </span>
      )}
    </div>
  );
}
