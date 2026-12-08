import { PiHeart, PiHeartFill, PiStarFill } from "react-icons/pi";
import { OFF, ON } from "./shelf/comicState";

export default function ComicRows({ entries, onOpen, letterOf }) {
  return (
    <ul className="-mx-4">
      {entries.map((entry) => {
        const { comic } = entry;
        return (
          <li key={comic.id} data-scroll-letter={letterOf?.(entry)}>
            <button
              type="button"
              onClick={() => onOpen(entry)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-base-800"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base text-olive-100">{comic.title}</span>
                <span className="block truncate text-sm text-olive-500">{comic.authors.join(", ") || "-"}</span>
              </span>
              <span className={`flex w-10 shrink-0 items-center justify-end gap-1 text-sm tabular-nums ${comic.rating ? ON : OFF}`}>
                <PiStarFill className="text-xs" />
                {comic.rating ? String(comic.rating).replace(".", ",") : "-"}
              </span>
              <span
                aria-label={comic.favorite ? "Favorito" : undefined}
                className={`flex w-6 shrink-0 justify-center text-xl ${comic.favorite ? ON : OFF}`}
              >
                {comic.favorite ? <PiHeartFill /> : <PiHeart />}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
