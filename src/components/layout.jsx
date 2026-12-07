export function PageHeader({ icon: Icon, title, description, children }) {
  return (
    <header className="mb-10 flex items-end justify-between gap-6 border-b border-olive-800 pb-6">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-3">
          {Icon && <Icon className="text-2xl text-olive-400" />}
          <h1 className="text-2xl font-bold text-white">{title}</h1>
        </div>
        {description && <p className="text-sm text-olive-500">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 items-center gap-3">{children}</div>}
    </header>
  );
}

export function SectionTitle({ icon: Icon, children }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      {Icon && <Icon className="text-xl text-olive-400" />}
      <h2 className="text-sm font-bold uppercase tracking-widest text-olive-300">{children}</h2>
    </div>
  );
}
