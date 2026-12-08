export function PageHeader({ icon: Icon, title, description, children }) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-olive-800 pb-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pb-6">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-3">
          {Icon && <Icon className="text-2xl text-olive-400" />}
          <h1 className="text-xl font-bold text-white sm:text-2xl">{title}</h1>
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
