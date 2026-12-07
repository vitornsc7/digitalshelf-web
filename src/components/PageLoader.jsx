export default function PageLoader({ inline = false, className = "" }) {
  return (
    <div
      role="status"
      className={`${inline ? "flex py-10" : "pointer-events-none fixed inset-0 z-30 flex"} items-center justify-center animate-loader-in ${className}`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-olive-700 border-t-olive-400" />
        <span className="text-xs uppercase tracking-widest text-olive-500">Carregando</span>
      </div>
    </div>
  );
}

export function Reveal({ ready, ref, className = "", children }) {
  return (
    <>
      {!ready && <PageLoader />}
      <div
        ref={ref}
        aria-busy={!ready}
        className={`transition-opacity duration-300 ${ready ? "opacity-100" : "pointer-events-none opacity-0"} ${className}`}
      >
        {children}
      </div>
    </>
  );
}
