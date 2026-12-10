import { useLayoutEffect, useRef, useState } from "react";
import {
  PiArrowDownBold,
  PiArrowUpBold,
  PiBooks,
  PiBooksFill,
  PiCheckCircleFill,
  PiCircle,
  PiDotsThreeVerticalBold,
  PiImageBold,
  PiTrashBold,
  PiXBold,
} from "react-icons/pi";
import { Button } from "../ui";
import ImageProcessing, { UPLOAD_IMAGE, UPLOAD_PENDING, UploadSpinner } from "./ImageProcessing";
import PagesInput from "./PagesInput";

const ICON =
  "touch-ui rounded-full p-2.5 text-lg text-olive-500 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 active:bg-olive-900/60 desktop:p-2 desktop:hover:bg-olive-900/60 desktop:hover:text-white";

export function ToggleIcon({ active, onChange, onIcon: On, offIcon: Off, label, activeClass }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={() => onChange(!active)}
      className={`touch-ui rounded-full p-2.5 text-xl transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 active:bg-olive-900/60 desktop:p-2 desktop:hover:bg-olive-900/60 ${active ? activeClass : "text-olive-700 desktop:hover:text-olive-300"
        }`}
    >
      {active ? <On /> : <Off />}
    </button>
  );
}

const MIN_COVER_HEIGHT = 66;

function useContentHeight() {
  const ref = useRef(null);
  const [height, setHeight] = useState(MIN_COVER_HEIGHT);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => setHeight(Math.max(MIN_COVER_HEIGHT, Math.round(element.offsetHeight)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, height];
}

export default function VolumeRow({
  item,
  index,
  count,
  coverSrc,
  processingCover = false,
  uploadState,
  onPickCover,
  onRemoveCover,
  onChange,
  onMove,
  onRemove,
  titlePlaceholder = "Título",
}) {
  const [open, setOpen] = useState(false);
  const set = (changes) => onChange({ ...item, ...changes });
  const [contentRef, coverHeight] = useContentHeight();

  return (
    <li className="border-b border-olive-900 py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onPickCover}
          aria-label={coverSrc ? "Trocar capa do volume" : "Escolher capa do volume"}
          style={{ height: coverHeight }}
          className="relative aspect-[2/3] shrink-0 overflow-hidden rounded-md bg-olive-900/60 text-olive-700 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 active:text-olive-300 desktop:hover:text-olive-300"
        >
          {coverSrc ? (
            <img
              src={coverSrc}
              alt=""
              className={`h-full w-full object-cover ${UPLOAD_IMAGE} ${uploadState && uploadState !== "done" ? UPLOAD_PENDING : ""}`}
            />
          ) : (
            <PiImageBold className="absolute inset-0 m-auto text-lg" />
          )}
          {uploadState === "uploading" && <UploadSpinner className="text-base" />}
          {processingCover && <ImageProcessing className="text-base" />}
        </button>

        <div ref={contentRef} className="min-w-0 flex-1 space-y-1.5 sm:flex sm:items-center sm:gap-2 sm:space-y-0">
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <span className="w-5 shrink-0 text-center text-sm text-olive-700">{index + 1}</span>
            <input
              value={item.title}
              aria-label="Título do volume"
              placeholder={titlePlaceholder}
              onChange={(event) => set({ title: event.target.value })}
              className="w-full min-w-0 rounded-md bg-transparent px-2 py-2 text-base text-olive-200 outline-none transition-colors placeholder:text-olive-700 focus:bg-olive-900/60 focus:text-white desktop:hover:bg-olive-900/40"
            />
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <PagesInput value={item.pages} onChange={(pages) => set({ pages })} className="w-24 shrink-0 sm:w-28" />
            <span className="flex-1 sm:hidden" />
            <ToggleIcon
              active={item.read}
              onChange={(read) => set({ read })}
              onIcon={PiCheckCircleFill}
              offIcon={PiCircle}
              label={item.read ? "Lido" : "Não lido"}
              activeClass="text-olive-200"
            />
            <ToggleIcon
              active={item.owned}
              onChange={(owned) => set({ owned })}
              onIcon={PiBooksFill}
              offIcon={PiBooks}
              label={item.owned ? "Tenho na estante" : "Não tenho na estante"}
              activeClass="text-olive-200"
            />
            <button
              type="button"
              aria-label="Mais opções do volume"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className={`${ICON} ${open ? "bg-olive-900/60 text-white!" : ""}`}
            >
              <PiDotsThreeVerticalBold />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-3 flex flex-wrap items-center gap-2 sm:pl-14">
          <Button small variant="secondary" onClick={onPickCover} disabled={processingCover}>
            <PiImageBold /> {coverSrc ? "Trocar capa" : "Escolher capa"}
          </Button>
          {onRemoveCover && !processingCover && (
            <Button small variant="ghost" onClick={onRemoveCover}>
              <PiXBold /> Tirar capa
            </Button>
          )}
          <span className="flex-1" />
          <button
            type="button"
            aria-label="Subir"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className={`${ICON} disabled:opacity-30`}
          >
            <PiArrowUpBold />
          </button>
          <button
            type="button"
            aria-label="Descer"
            disabled={index === count - 1}
            onClick={() => onMove(1)}
            className={`${ICON} disabled:opacity-30`}
          >
            <PiArrowDownBold />
          </button>
          <Button small variant="danger" onClick={onRemove}>
            <PiTrashBold /> Tirar volume
          </Button>
        </div>
      )}
    </li>
  );
}
