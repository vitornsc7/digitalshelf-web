import { PiBooksDuotone, PiBooksLight } from "react-icons/pi";

export default function Logo({ className = "", minimal = false }) {
  if (minimal) {
    return (
      <div className={`flex items-center gap-1.5 ${className}`}>
        <PiBooksLight className="text-xl text-olive-400" aria-hidden="true" />
        <span className="text-xl tracking-tight">
          <span className="font-light text-olive-500">digital</span>
          <span className="font-normal text-olive-200">shelf</span>
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <PiBooksDuotone className="h-7 w-7 text-olive-400" aria-hidden="true" />
      <span className="text-olive-300 font-bold text-xl tracking-tighter">DigitalShelf</span>
    </div>
  );
}
