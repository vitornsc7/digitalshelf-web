import { FROST } from "./surface";

export function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-40 desktop:h-6 desktop:w-10 ${checked
        ? "bg-primary desktop:hover:bg-primary-hover"
        : "bg-base-550 desktop:bg-olive-900 desktop:ring-1 desktop:ring-olive-800 desktop:hover:ring-olive-600"
        }`}
    >
      <span
        className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-snow transition-transform desktop:h-4 desktop:w-4 ${checked ? "translate-x-5 desktop:translate-x-4" : "desktop:bg-olive-300"
          }`}
      />
    </button>
  );
}

export function Segmented({ value, options, onChange, compact = false, columns }) {
  return (
    <div
      className={`${columns ? "grid" : "flex"} w-full gap-1 rounded-lg bg-base-800 p-1 desktop:w-auto desktop:gap-1 desktop:bg-transparent desktop:p-0`}
      style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
    >
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          onClick={() => onChange(option.value)}
          className={`${compact ? "flex-auto px-1.5 text-[11px] whitespace-nowrap" : "flex-1 px-2 text-xs"} rounded-md py-2 font-semibold transition-colors desktop:flex-none desktop:h-8 desktop:rounded-full desktop:px-4 desktop:py-0 desktop:text-sm desktop:font-normal desktop:outline-none desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300 ${value === option.value
            ? "bg-primary text-on-primary desktop:bg-olive-100 desktop:text-base-950 shadow-none"
            : "text-olive-200 active:bg-base-650 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100"
            }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SettingRow({ title, description, children, stacked = false }) {
  return (
    <div
      className={`py-3 ${stacked ? "space-y-2" : "flex items-center justify-between gap-4"}`}
    >
      <div className="min-w-0">
        <div className="text-sm font-medium text-white">{title}</div>
        {description && (
          <div className="text-xs text-olive-300/70 mt-0.5">{description}</div>
        )}
      </div>
      {children}
    </div>
  );
}

export function Section({ title, children, action }) {
  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-1 px-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-olive-400">
          {title}
        </h2>
        {action}
      </div>
      <div className={`rounded-xl bg-base-850 border border-base-700 px-4 divide-y divide-base-700 light:border-black/[0.07] ${FROST}`}>
        {children}
      </div>
    </section>
  );
}

export function ProgressBar({ value, className = "" }) {
  return (
    <div className={`h-1 w-full overflow-hidden rounded-full bg-track ${className}`}>
      <div
        className="h-full bg-olive-400 transition-[width]"
        style={{ width: `${Math.round(Math.min(Math.max(value, 0), 1) * 100)}%` }}
      />
    </div>
  );
}

export function Spinner({ className = "" }) {
  return (
    <span
      aria-hidden
      className={`inline-block size-[1em] shrink-0 animate-spin rounded-full border-2 border-current/25 border-t-current ${className}`}
    />
  );
}

export function Button({ variant = "primary", className = "", loading = false, disabled, children, ...props }) {
  const styles = {
    primary:
      "bg-primary text-on-primary active:bg-primary-hover desktop:bg-olive-100 desktop:text-base-950 desktop:hover:bg-white",
    secondary:
      "bg-secondary text-olive-100 ring-1 ring-inset ring-secondary-line active:bg-secondary-hover desktop:bg-transparent desktop:ring-0 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100",
    danger:
      "bg-red-900/40 text-red-300 active:bg-red-900/60 desktop:bg-olive-900/60 desktop:text-olive-100 desktop:hover:bg-olive-800 desktop:hover:text-white",
    ghost:
      "text-olive-200 active:bg-base-750 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-white",
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors desktop:h-8 desktop:rounded-full desktop:px-4 desktop:py-0 desktop:font-normal desktop:outline-none desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300 ${loading ? "cursor-progress!" : "disabled:opacity-40"
        } ${styles[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner className="text-base" />}
      {children}
    </button>
  );
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center text-center px-8 py-16">
      {Icon && <Icon className="h-12 w-12 text-olive-600 mb-4 desktop:h-10 desktop:w-10 desktop:text-olive-700" />}
      <h3 className="text-lg font-bold text-olive-100 mb-2 desktop:text-base desktop:font-semibold desktop:text-olive-200">{title}</h3>
      <div className="text-sm text-olive-300/80 max-w-sm desktop:text-olive-500">{children}</div>
    </div>
  );
}
