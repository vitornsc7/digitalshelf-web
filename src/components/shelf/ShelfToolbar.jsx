import { FROST } from "../surface";
import { SHELF_FILTERS } from "../../lib/shelf";

export default function ShelfToolbar({ filter, onFilter, counts, options = SHELF_FILTERS }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="no-scrollbar -mx-4 flex w-[calc(100%+2rem)] gap-1.5 overflow-x-auto px-4 desktop:mx-0 desktop:w-auto desktop:flex-1 desktop:flex-wrap desktop:px-0">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onFilter(option.value)}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors desktop:rounded desktop:font-normal ${filter === option.value
              ? "border-primary bg-primary text-on-primary desktop:border-primary/60 desktop:bg-primary/20 desktop:font-medium desktop:text-white shadow-none"
              : `border-base-600 text-olive-300 light:border-black/[0.08] light:bg-base-850 ${FROST} desktop:border-olive-800 desktop:text-olive-400 desktop:hover:border-olive-600 desktop:hover:text-olive-200`
              }`}
          >
            {option.label}
            {counts?.[option.value] !== undefined && (
              <span className="ml-1 opacity-60">{counts[option.value]}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
