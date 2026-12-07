import { useEffect, useState } from "react";
import { formatSize } from "./text";

export const APK_URL = "/DigitalShelf.apk";

export function useApkInfo() {
  const [info, setInfo] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    fetch("/apk.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((value) => !cancelled && setInfo(value));
    return () => {
      cancelled = true;
    };
  }, []);

  return info;
}

export function apkDetails(info) {
  return [
    info?.version && `Versão ${info.version}`,
    info?.size && formatSize(info.size),
    info?.builtAt && new Date(info.builtAt).toLocaleDateString("pt-BR"),
  ]
    .filter(Boolean)
    .join(" · ");
}
