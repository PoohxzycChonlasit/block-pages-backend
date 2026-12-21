import { ui } from '../shared/ui.js';

export function AuthCard({ titleId, title, description, children, action }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-emerald-50/60 px-4 py-8 sm:py-12">
      <section
        className={ui.panel + ' grid w-full max-w-md gap-5 shadow-sm'}
        aria-labelledby={titleId}
      >
        <header className="grid gap-2">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 rounded-sm bg-emerald-700"
            />
            <p className={ui.eyebrow}>Block Pages</p>
          </div>
          <h1 id={titleId} className={ui.title}>
            {title}
          </h1>
          <p className={ui.muted}>{description}</p>
        </header>
        {children}
        <div className="grid border-t border-emerald-100 pt-4">{action}</div>
      </section>
    </main>
  );
}
