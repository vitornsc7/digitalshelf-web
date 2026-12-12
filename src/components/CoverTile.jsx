import { useRef } from "react";
import { useLongPress } from "../hooks/useLongPress";
import BookCover from "./BookCover";

const MAX_TILT = 7;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function CoverTile({ title, subtitle, meta, onOpen, onMenu, ...cover }) {
  const press = useLongPress(() => onMenu?.(), onOpen);
  const tilt = useRef(null);

  const onTilt = (event) => {
    const element = tilt.current;
    if (!element || event.pointerType !== "mouse" || !element.closest(".desktop") || reducedMotion()) return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    element.style.setProperty("--ry", `${(x * MAX_TILT * 2).toFixed(2)}deg`);
    element.style.setProperty("--rx", `${(-y * MAX_TILT * 2).toFixed(2)}deg`);
  };

  const resetTilt = () => {
    tilt.current?.style.removeProperty("--rx");
    tilt.current?.style.removeProperty("--ry");
  };

  return (
    <button
      type="button"
      className="group touch-ui block w-full min-w-0 text-left outline-none"
      {...press}
    >
      <div
        ref={tilt}
        onPointerMove={onTilt}
        onPointerLeave={resetTilt}
        className="transition-[scale] duration-150 active:scale-[0.96] desktop:[transform:perspective(700px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))_translateY(var(--lift,0px))_scale(var(--zoom,1))] desktop:transition-transform desktop:duration-300 desktop:ease-out desktop:will-change-transform desktop:group-hover:[--lift:-6px] desktop:group-hover:[--zoom:1.03] desktop:group-hover:duration-150 desktop:group-focus-visible:[--lift:-6px] desktop:group-focus-visible:[--zoom:1.03] motion-reduce:transform-none!"
      >
        <BookCover
          title={title}
          {...cover}
          className="desktop:isolate desktop:transform-gpu desktop:shadow-black/0 desktop:transition-shadow desktop:duration-300 desktop:group-hover:shadow-2xl desktop:group-hover:shadow-black/35 desktop:group-focus-visible:shadow-2xl desktop:group-focus-visible:shadow-black/35 desktop:light:[box-shadow:0_1px_2px_rgb(70_60_40/0.05)]! desktop:light:group-hover:[box-shadow:0_1px_3px_rgb(70_60_40/0.06),0_10px_20px_-10px_rgb(70_60_40/0.14)]! desktop:light:group-focus-visible:[box-shadow:0_1px_3px_rgb(70_60_40/0.06),0_10px_20px_-10px_rgb(70_60_40/0.14)]!"
        />
      </div>
      {meta ? (
        <>
          <div className="mt-2 truncate text-[13px] text-olive-200 desktop:mt-2.5 desktop:text-sm desktop:text-olive-300 desktop:transition-colors desktop:group-hover:text-olive-100 desktop:group-focus-visible:text-olive-100">
            {title}
          </div>
          <div className="mt-1">{meta}</div>
        </>
      ) : (
        <>
          <div className="mt-1.5 h-[2.5em] text-xs font-medium leading-[1.25em] text-olive-50 line-clamp-2 wrap-anywhere transition-colors desktop:mt-2 desktop:text-sm desktop:font-normal desktop:text-olive-500 desktop:group-hover:text-olive-100">
            {title}
          </div>
          {subtitle && (
            <div className="truncate text-[11px] leading-tight text-olive-400 desktop:text-xs desktop:text-olive-500">{subtitle}</div>
          )}
        </>
      )}
    </button>
  );
}
