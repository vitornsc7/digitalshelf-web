import { PiHeart, PiHeartFill, PiStar, PiStarFill } from "react-icons/pi";
import { OFF, ON, owned, read } from "./comicState";

export default function CoverMeta({ comic }) {
  const [OwnedIcon, ownedClass, ownedLabel] = owned(comic);
  const [ReadIcon, readClass, readLabel] = read(comic);
  const RatingIcon = comic.rating ? PiStarFill : PiStar;

  return (
    <div className="flex h-5 items-center text-base leading-none desktop:h-6 desktop:text-lg desktop:opacity-60 desktop:transition-opacity desktop:group-hover:opacity-100 desktop:group-focus-visible:opacity-100">
      <span className={`flex items-center gap-1 ${comic.rating ? ON : OFF}`}>
        <RatingIcon />
        {comic.rating > 0 && (
          <span className="text-xs tabular-nums desktop:text-sm">{String(comic.rating).replace(".", ",")}</span>
        )}
      </span>
      <span className="ml-auto flex items-center gap-2 desktop:gap-2.5">
        {comic.favorite ? (
          <PiHeartFill aria-label="Favorito" className={ON} />
        ) : (
          <PiHeart aria-label="Não favorito" className={OFF} />
        )}
        <OwnedIcon aria-label={ownedLabel} className={ownedClass} />
        <ReadIcon aria-label={readLabel} className={readClass} />
      </span>
    </div>
  );
}
