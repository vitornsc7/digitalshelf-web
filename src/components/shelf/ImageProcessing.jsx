import { Spinner } from "../ui";

export default function ImageProcessing({ className = "" }) {
  return (
    <span
      role="status"
      aria-label="Processando imagem"
      className={`theme-dark absolute inset-0 flex items-center justify-center bg-black/60 text-olive-400 animate-fade-in ${className}`}
    >
      <Spinner />
    </span>
  );
}

export const UPLOAD_IMAGE =
  "transition-[filter,scale,opacity] duration-700 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none";
export const UPLOAD_PENDING = "scale-[0.97] opacity-80 blur-[3px]";

export function UploadSpinner({ className = "" }) {
  return (
    <span
      role="status"
      aria-label="Enviando imagem"
      className={`theme-dark pointer-events-none absolute inset-0 flex items-center justify-center text-olive-100 animate-fade-in ${className}`}
    >
      <Spinner />
    </span>
  );
}
