export function PageHeader({ title, children }) {
  return (
    <header className="mb-10 flex h-10 items-center justify-between gap-6">
      <h1 className="text-2xl font-light tracking-tight text-white">{title}</h1>
      {children && <div className="-mr-2 flex shrink-0 items-center">{children}</div>}
    </header>
  );
}

export function SectionTitle({ children }) {
  return <h2 className="mb-3 text-base text-olive-200">{children}</h2>;
}
