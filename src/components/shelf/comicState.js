import { PiBooks, PiBooksDuotone, PiBooksFill, PiCheckCircleFill, PiCircle, PiCircleHalfFill } from "react-icons/pi";
import { isComicRead, ownedStatus, volumesRead } from "../../lib/shelf";

export const ON = "text-olive-300";
export const OFF = "text-olive-700";

export function owned(comic) {
  const status = ownedStatus(comic);
  if (status === "all") return [PiBooksFill, ON, "Na estante"];
  if (status === "partial") return [PiBooksDuotone, ON, "Estante incompleta"];
  return [PiBooks, OFF, "Não tenho"];
}

export function read(comic) {
  if (isComicRead(comic)) return [PiCheckCircleFill, ON, "Lido"];
  if (comic.items.length && volumesRead(comic) > 0) return [PiCircleHalfFill, ON, "Lendo"];
  return [PiCircle, OFF, "Não lido"];
}
