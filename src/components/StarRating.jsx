import { useRef, useState } from "react";
import { PiStar, PiStarFill, PiStarHalfFill } from "react-icons/pi";

function nextTapValue(star, value) {
  if (value === star) return star - 0.5;
  if (value === star - 0.5) return star - 1 || null;
  return star;
}

export default function StarRating({
  value,
  onChange,
  size = "text-xl",
  className = "",
  onClass = "text-olive-200",
  offClass = "text-olive-700",
}) {
  const [hover, setHover] = useState(null);
  const pointerType = useRef("mouse");
  const shown = hover ?? value ?? 0;
  const interactive = Boolean(onChange);

  const halfAt = (event, star) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientX - rect.left < rect.width / 2 ? star - 0.5 : star;
  };

  return (
    <div
      className={`inline-flex items-center ${className}`}
      onMouseLeave={() => setHover(null)}
      role={interactive ? "radiogroup" : "img"}
      aria-label={value ? `${String(value).replace(".", ",")} de 5 estrelas` : "Sem nota"}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const Icon = shown >= star ? PiStarFill : shown >= star - 0.5 ? PiStarHalfFill : PiStar;
        const filled = shown >= star - 0.5;

        return (
          <span key={star} className={`relative ${size}`}>
            <Icon className={filled ? onClass : offClass} />
            {interactive && (
              <button
                type="button"
                aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
                className="absolute inset-0 touch-ui rounded-sm outline-none desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300"
                onPointerDown={(event) => {
                  pointerType.current = event.pointerType;
                }}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse") setHover(halfAt(event, star));
                }}
                onClick={(event) => {
                  if (pointerType.current === "mouse" && event.detail > 0) {
                    const half = halfAt(event, star);
                    onChange(value === half ? null : half);
                  } else {
                    setHover(null);
                    onChange(nextTapValue(star, value ?? null));
                  }
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
