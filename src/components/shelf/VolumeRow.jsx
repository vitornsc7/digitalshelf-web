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
import ImageProcessing from "./ImageProcessing";
import PagesInput from "./PagesInput";

const ICON =
  "rounded-lg p-2 text-lg text-olive-300 transition-colors active:bg-base-750 desktop:rounded-full desktop:text-olive-500 desktop:outline-none desktop:hover:bg-olive-900/60 desktop:hover:text-white desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300";

export function ToggleIcon({ active, onChange, onIcon: On, offIcon: Off, label, activeClass }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={() => onChange(!active)}
      className={`rounded-lg p-2 text-xl transition-colors active:bg-base-750 desktop:rounded-full desktop:outline-none desktop:hover:bg-olive-900/60 desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300 ${active ? activeClass : "text-olive-600 desktop:text-olive-700 desktop:hover:text-olive-300"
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
    <li className="rounded-xl border border-base-700 bg-base-850 p-2 transition-colors desktop:rounded-none desktop:border-0 desktop:border-b desktop:border-olive-900 desktop:bg-transparent desktop:px-0 desktop:py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onPickCover}
          aria-label={coverSrc ? "Trocar capa do volume" : "Escolher capa do volume"}
          style={{ height: coverHeight }}
          className="relative aspect-[2/3] shrink-0 overflow-hidden rounded-md border border-base-600 bg-base-800 text-olive-500 transition-colors active:border-olive-500 desktop:border-0 desktop:bg-olive-900/60 desktop:text-olive-700 desktop:outline-none desktop:hover:text-olive-300 desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300"
        >
          {coverSrc ? (
            <img src={coverSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <PiImageBold className="absolute inset-0 m-auto text-lg" />
          )}
          {processingCover && <ImageProcessing className="text-base" />}
        </button>

        <div ref={contentRef} className="min-w-0 flex-1 space-y-1.5 sm:flex sm:items-center sm:gap-2 sm:space-y-0">
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <span className="w-5 shrink-0 text-center text-xs font-bold text-olive-500 desktop:text-sm desktop:font-normal desktop:text-olive-700">{index + 1}</span>
            <input
              value={item.title}
              aria-label="Título do volume"
              placeholder={titlePlaceholder}
              onChange={(event) => set({ title: event.target.value })}
              className="w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 py-2 text-sm font-medium text-white outline-none transition-colors placeholder:text-olive-600 focus:border-olive-500 focus:bg-base-800 desktop:text-base desktop:font-normal desktop:text-olive-200 desktop:hover:bg-olive-900/40 desktop:focus:border-transparent desktop:focus:bg-olive-900/60 desktop:focus:text-white"
            />
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <PagesInput value={item.pages} onChange={(pages) => set({ pages })} className="w-28 shrink-0 sm:w-32" />
            <span className="flex-1 sm:hidden" />
            <ToggleIcon
              active={item.read}
              onChange={(read) => set({ read })}
              onIcon={PiCheckCircleFill}
              offIcon={PiCircle}
              label={item.read ? "Lido" : "Não lido"}
              activeClass="text-olive-400 desktop:text-olive-200"
            />
            <ToggleIcon
              active={item.owned}
              onChange={(owned) => set({ owned })}
              onIcon={PiBooksFill}
              offIcon={PiBooks}
              label={item.owned ? "Tenho na estante" : "Não tenho na estante"}
              activeClass="text-sky-300 desktop:text-olive-200"
            />
            <button
              type="button"
              aria-label="Mais opções do volume"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className={`${ICON} ${open ? "bg-base-750 text-white! desktop:bg-olive-900/60" : ""}`}
            >
              <PiDotsThreeVerticalBold />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-base-700 pt-2 desktop:mt-3 desktop:border-0 desktop:pt-0 desktop:pl-14">
          <Button variant="secondary" onClick={onPickCover} disabled={processingCover}>
            <PiImageBold /> {coverSrc ? "Trocar capa" : "Escolher capa"}
          </Button>
          {onRemoveCover && !processingCover && (
            <Button variant="ghost" onClick={onRemoveCover}>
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
          <Button variant="danger" onClick={onRemove}>
            <PiTrashBold /> Tirar volume
          </Button>
        </div>
      )}
    </li>
  );
}
