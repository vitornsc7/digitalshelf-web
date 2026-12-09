import { PiArrowRight, PiHeart, PiHeartFill } from "react-icons/pi";
import StarRating from "../components/StarRating";
import { volumesRead } from "../lib/shelf";
import { OFF, ON, owned, read } from "../components/shelf/comicState";

const COLUMNS = "grid grid-cols-[minmax(0,1fr)_5rem_9rem_4.5rem_4.5rem] items-center gap-x-4 px-4";

function volumesText(comic) {
  const total = comic.items.length;
  if (!total) return "-";
  const done = volumesRead(comic);
  return done > 0 && done < total ? `${done}/${total}` : String(total);
}

function StateIcon({ state }) {
  const [Icon, className, label] = state;
  return (
    <span className="flex justify-center text-xl">
      <Icon aria-label={label} className={className} />
    </span>
  );
}

export default function DesktopComicList({ entries, onOpen, onPatch, letterOf, itemRef, enterDelay }) {
  return (
    <div>
      <div className={`${COLUMNS} pb-3 text-sm text-olive-600`} aria-hidden>
        <span>Título</span>
        <span className="text-center">Volumes</span>
        <span>Nota</span>
        <span className="text-center">Estante</span>
        <span className="text-center">Lido</span>
      </div>

      <ul>
        {entries.map((entry, index) => {
          const { comic } = entry;
          return (
            <li
              key={comic.id}
              data-scroll-letter={letterOf?.(entry)}
              ref={(element) => itemRef?.(entry, element)}
              style={enterDelay?.(index)}
              className={`${COLUMNS} scroll-my-24 py-3 animate-[tile-in_450ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none`}
            >
              <button
                type="button"
                onClick={() => onOpen(entry)}
                className="group/title block min-w-0 cursor-pointer rounded-sm text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-base text-olive-200 decoration-olive-300 underline-offset-4 transition-colors group-hover/title:text-white group-hover/title:underline group-focus-visible/title:text-white group-focus-visible/title:underline">
                    {comic.title}
                  </span>
                  <PiArrowRight className="shrink-0 -translate-x-1 text-lg text-olive-300 opacity-0 transition-[opacity,translate] group-hover/title:translate-x-0 group-hover/title:opacity-100 group-focus-visible/title:translate-x-0 group-focus-visible/title:opacity-100" />
                </span>
                <span className="block truncate text-sm text-olive-600">{comic.authors.join(", ") || "-"}</span>
              </button>

              <span className="text-center text-base tabular-nums text-olive-500">{volumesText(comic)}</span>

              <span className="flex items-center gap-3">
                <StarRating
                  value={comic.rating}
                  onChange={(rating) => onPatch(entry, { rating })}
                  size="text-xl"
                  onClass="text-olive-300"
                  offClass="text-olive-700"
                />
                <button
                  type="button"
                  aria-label={comic.favorite ? "Tirar dos favoritos" : "Marcar como favorito"}
                  aria-pressed={comic.favorite}
                  onClick={() => onPatch(entry, { favorite: !comic.favorite })}
                  className={`text-xl outline-none transition-transform active:scale-90 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 ${comic.favorite ? ON : OFF}`}
                >
                  {comic.favorite ? <PiHeartFill /> : <PiHeart />}
                </button>
              </span>

              <StateIcon state={owned(comic)} />
              <StateIcon state={read(comic)} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
