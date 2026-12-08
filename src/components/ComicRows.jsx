import { PiHeart, PiHeartFill, PiStarFill } from "react-icons/pi";
import { OFF, ON } from "./shelf/comicState";

export default function ComicRows({ entries, onOpen, onPatch, editable, letterOf }) {
  return (
    <ul className="-mx-4">
      {entries.map((entry) => {
        const { comic } = entry;
        return (
          <li key={comic.id} data-scroll-letter={letterOf?.(entry)} className="flex items-center gap-1 pr-1">
            <button
              type="button"
              onClick={() => onOpen(entry)}
              className="min-w-0 flex-1 py-3 pl-4 text-left transition-colors active:bg-base-800"
            >
              <span className="block truncate text-base text-olive-100">{comic.title}</span>
              <span className="block truncate text-sm text-olive-500">{comic.authors.join(", ") || "-"}</span>
            </button>

            <span className={`flex w-12 shrink-0 items-center justify-end gap-1 text-sm tabular-nums ${comic.rating ? ON : OFF}`}>
              <PiStarFill className="text-xs" />
              {comic.rating ? String(comic.rating).replace(".", ",") : "-"}
            </span>

            <button
              type="button"
              aria-label={comic.favorite ? "Tirar dos favoritos" : "Marcar como favorito"}
              aria-pressed={comic.favorite}
              disabled={!editable}
              onClick={() => onPatch(entry, { favorite: !comic.favorite })}
              className={`flex size-11 shrink-0 items-center justify-center text-xl transition-transform active:scale-90 disabled:active:scale-100 ${comic.favorite ? ON : OFF}`}
            >
              {comic.favorite ? <PiHeartFill /> : <PiHeart />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
