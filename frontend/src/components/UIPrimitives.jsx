export function StatusBadge({ status }) {
  const styles = {
    Online: 'text-vx-sage border-vx-sage/40 bg-vx-sage/12',
    'On Track': 'text-vx-sage border-vx-sage/40 bg-vx-sage/12',
    Completed: 'text-vx-sage border-vx-sage/40 bg-vx-sage/14',
    Accepted: 'text-vx-sage border-vx-sage/40 bg-vx-sage/14',
    Recovered: 'text-vx-brass border-vx-bronze/45 bg-vx-bronze/15',
    Activated: 'text-vx-amber border-vx-amber/45 bg-vx-amber/15',
    'Idle Ready': 'text-vx-ink border-vx-border bg-vx-card',
    Standby: 'text-vx-muted border-vx-border bg-vx-card',
    'In Production': 'text-vx-brass border-vx-bronze/45 bg-vx-bronze/15',
    Matching: 'text-vx-amber border-vx-amber/40 bg-vx-amber/12',
    Pending: 'text-vx-amber border-vx-amber/40 bg-vx-amber/12',
    Review: 'text-vx-ink border-vx-border bg-vx-card',
    Disrupted: 'text-vx-alert border-vx-alert/50 bg-vx-alert/15',
    Breakdown: 'text-vx-alert border-vx-alert/50 bg-vx-alert/15',
    Declined: 'text-vx-alert border-vx-alert/40 bg-vx-alert/12',
  };

  const dotStyles = {
    Online: 'bg-vx-sage',
    'On Track': 'bg-vx-sage',
    Completed: 'bg-vx-sage',
    Accepted: 'bg-vx-sage',
    Recovered: 'bg-vx-brass',
    Activated: 'bg-vx-amber',
    Disrupted: 'bg-vx-alert animate-live-dot',
    Breakdown: 'bg-vx-alert animate-live-dot',
    'In Production': 'bg-vx-bronze animate-live-dot',
    Matching: 'bg-vx-amber',
    Pending: 'bg-vx-amber',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.02em] whitespace-nowrap transition-colors duration-200 ${
        styles[status] || 'bg-vx-card text-vx-muted border-vx-border'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dotStyles[status] || 'bg-vx-muted'}`}
      />
      {status}
    </span>
  );
}

export function StatCard({ label, value, hint, dark = false, className = '' }) {
  return (
    <div
      className={`rounded-xl border p-5 transition-all duration-300 ease-out hover:-translate-y-1 ${
        dark
          ? 'bg-vx-espresso border-vx-bronze/45 text-vx-ink shadow-glow hover:border-vx-bronze'
          : 'bg-vx-surface border-vx-border text-vx-ink shadow-card hover:border-vx-bronze/50 hover:shadow-editorial'
      } ${className}`}
    >
      <p
        className={`text-[11px] uppercase tracking-[0.14em] font-semibold ${
          dark ? 'text-vx-brass' : 'text-vx-muted'
        }`}
      >
        {label}
      </p>
      <p className="font-display text-3xl font-semibold mt-2 tracking-tight tabular text-vx-ink">
        {value}
      </p>
      {hint && (
        <p className={`text-xs mt-2 ${dark ? 'text-vx-ink/70' : 'text-vx-muted'}`}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-3 mb-5 border-b border-vx-border">
      <div>
        {eyebrow && (
          <p className="text-[11px] uppercase tracking-[0.16em] text-vx-bronze font-semibold mb-1">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl font-semibold text-vx-ink tracking-tight">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 animate-fade-up">
      <div className="flex items-center gap-3 rounded-full bg-vx-espresso px-5 py-3 text-xs font-medium text-vx-ink border border-vx-bronze/50 shadow-editorial">
        <span className="h-2 w-2 rounded-full bg-vx-bronze animate-live-dot" />
        {toast.message}
      </div>
    </div>
  );
}

export function DemoBanner({ mode = 'demo' }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-vx-border bg-vx-surface px-3 py-1 text-[11px] font-medium text-vx-brass">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          mode === 'live' ? 'bg-vx-sage animate-live-dot' : 'bg-vx-bronze'
        }`}
      />
      {mode === 'live' ? 'API Connected' : 'Sample Data'}
    </span>
  );
}
