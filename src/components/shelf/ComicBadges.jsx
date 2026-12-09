import { PiBooksDuotone, PiBooksFill, PiHeartFill } from "react-icons/pi";
import { ownedStatus } from "../../lib/shelf";

export default function ComicBadges({ comic }) {
  const owned = ownedStatus(comic);
  if (!comic.favorite && owned === "none") return null;

  return (
    <div className="theme-dark flex gap-1">
      {comic.favorite && (
        <span className="rounded-full bg-black/70 p-1" aria-label="Favorito">
          <PiHeartFill className="h-3.5 w-3.5 text-olive-200" />
        </span>
      )}
      {owned !== "none" && (
        <span
          className="rounded-full bg-black/70 p-1"
          aria-label={owned === "all" ? "Na estante" : "Estante incompleta"}
        >
          {owned === "all" ? (
            <PiBooksFill className="h-3.5 w-3.5 text-olive-200" />
          ) : (
            <PiBooksDuotone className="h-3.5 w-3.5 text-olive-300" />
          )}
        </span>
      )}
    </div>
  );
}
