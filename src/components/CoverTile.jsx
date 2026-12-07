import { useLongPress } from "../hooks/useLongPress";
import BookCover from "./BookCover";

export default function CoverTile({ title, subtitle, onOpen, onMenu, ...cover }) {
  const press = useLongPress(() => onMenu?.(), onOpen);

  return (
    <button
      type="button"
      className="group touch-ui block w-full min-w-0 text-left outline-none"
      {...press}
    >
      <BookCover
        title={title}
        {...cover}
        className="transition-all duration-200 desktop:group-hover:-translate-y-1 desktop:group-hover:ring-2 desktop:group-hover:ring-olive-400/70 desktop:group-focus-visible:ring-2 desktop:group-focus-visible:ring-olive-400"
      />
      <div className="mt-1.5 h-[2.5em] text-xs font-medium leading-[1.25em] text-olive-50 line-clamp-2 [overflow-wrap:anywhere] transition-colors desktop:mt-2 desktop:text-sm desktop:font-normal desktop:text-olive-200 desktop:group-hover:text-white">
        {title}
      </div>
      {subtitle && (
        <div className="truncate text-[11px] leading-tight text-olive-400 desktop:text-xs desktop:text-olive-500">{subtitle}</div>
      )}
    </button>
  );
}
