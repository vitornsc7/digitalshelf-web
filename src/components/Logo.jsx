import { PiBooksDuotone } from "react-icons/pi";

export default function Logo({ className = "" }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <PiBooksDuotone className="h-7 w-7 text-olive-400" aria-hidden="true" />
      <span className="text-olive-300 font-bold text-xl tracking-tighter">DigitalShelf</span>
    </div>
  );
}
