import { useEffect, useState } from "react";
import { formatSize } from "./text";

export const DOWNLOADS = {
  android: {
    info: "/apk.json",
    url: "/DigitalShelf.apk",
    file: "DigitalShelf.apk",
    page: "/download",
  },
  pc: {
    info: "/exe.json",
    url: "/DigitalShelf.exe",
    file: "DigitalShelf.exe",
    page: "/download/pc",
  },
};

export function useDownloadInfo(kind) {
  const [info, setInfo] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    fetch(DOWNLOADS[kind].info, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((value) => !cancelled && setInfo(value));
    return () => {
      cancelled = true;
    };
  }, [kind]);

  return info;
}

export function downloadDetails(info) {
  return [
    info?.version && `Versão ${info.version}`,
    info?.size && formatSize(info.size),
    info?.builtAt && new Date(info.builtAt).toLocaleDateString("pt-BR"),
  ]
    .filter(Boolean)
    .join(" · ");
}
