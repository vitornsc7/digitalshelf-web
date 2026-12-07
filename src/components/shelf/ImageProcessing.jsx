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
