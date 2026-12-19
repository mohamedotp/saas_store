export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm ${
        hover
          ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60 dark:hover:shadow-slate-950/60 hover:border-emerald-500/40'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
