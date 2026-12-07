import { useState } from "react";
import { PiCheckCircleFill } from "react-icons/pi";
import { useBlobUrl } from "../hooks/useBlobUrl";
import { FORMAT_LABELS } from "../lib/formats";
import { ProgressBar } from "./ui";

function placeholderColor(title = "") {
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  const hue = 60 + (Math.abs(hash) % 50);
  return `hsl(${hue} var(--cover-saturation) var(--cover-lightness))`;
}

export default function BookCover({
  title,
  format,
  cover,
  coverUrl,
  progress,
  finished,
  badge,
  compact = false,
  className = "",
}) {
  const blobUrl = useBlobUrl(cover);
  const [failed, setFailed] = useState(false);
  const src = blobUrl || (!failed && coverUrl) || null;

  return (
    <div
      className={`relative aspect-2/3 w-full overflow-hidden rounded-lg bg-base-800 ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col justify-between ${compact ? "items-center justify-end p-1" : "p-3"}`}
          style={{ backgroundColor: placeholderColor(title) }}
        >
          {!compact && (
            <span className={`text-[13px] font-bold leading-tight text-olive-50 line-clamp-5 wrap-break-word ${badge ? "pr-6" : ""}`}>
              {title}
            </span>
          )}
          <span
            className={`font-bold tracking-wider text-olive-200/70 ${compact ? "text-[9px]" : "text-[10px]"}`}
          >
            {FORMAT_LABELS[format] || ""}
          </span>
        </div>
      )}

      {badge && <div className="absolute top-1.5 right-1.5">{badge}</div>}

      {finished ? (
        <div className="theme-dark absolute bottom-1.5 right-1.5 rounded-full bg-black/70 p-0.5">
          <PiCheckCircleFill className="h-4 w-4 text-olive-400" />
        </div>
      ) : (
        progress > 0 && (
          <div className="theme-dark absolute inset-x-1.5 bottom-1.5">
            <ProgressBar value={progress} />
          </div>
        )
      )}
    </div>
  );
}
