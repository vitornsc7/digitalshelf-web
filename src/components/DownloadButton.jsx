import { useEffect, useRef, useState } from "react";
import { PiDownloadSimple } from "react-icons/pi";
import { DOWNLOADS } from "../lib/downloads";
import { Spinner } from "./ui";

const CHIP =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-olive-100 px-5 text-sm text-base-950 outline-none transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 desktop:h-8 desktop:px-4";

export default function DownloadButton({ kind, info, children = "Baixar o app" }) {
  const link = useRef(null);
  const started = useRef(false);
  const [requested, setRequested] = useState(false);
  const waiting = requested && info === undefined;
  const unavailable = info === null;
  const target = DOWNLOADS[kind];

  useEffect(() => {
    if (!requested || !info || started.current) return;
    started.current = true;
    link.current?.click();
  }, [requested, info]);

  return (
    <a
      ref={link}
      href={info?.url || target.url}
      download={target.file}
      aria-busy={waiting || undefined}
      aria-disabled={unavailable || undefined}
      onClick={(event) => {
        if (info) return;
        event.preventDefault();
        if (!unavailable) setRequested(true);
      }}
      className={`${CHIP} ${unavailable ? "pointer-events-none opacity-40" : ""} ${waiting ? "cursor-progress" : ""}`}
    >
      {waiting ? <Spinner className="text-base" /> : <PiDownloadSimple className="text-base" />} {children}
    </a>
  );
}
