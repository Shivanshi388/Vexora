import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle, RefreshCw } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const EXAMPLE_SPLIT = {
  normal: {
    badge: 'Planned',
    rows: [
      { label: 'Factory A', role: 'CNC capacity', units: 2000, status: 'normal' },
      { label: 'Factory B', role: 'Second batch', units: 1500, status: 'normal' },
      { label: 'Factory C', role: 'Remaining units', units: 1500, status: 'normal' },
    ],
    note: 'Example from the VEXORA project brief: 5,000 aluminium components split across 3 partner units.',
  },
  disrupted: {
    badge: 'Revised Plan',
    rows: [
      { label: 'Factory A', role: 'Paused — breakdown', units: 0, status: 'down' },
      { label: 'Factory B', role: 'Expanded batch', units: 2500, status: 'shifted' },
      { label: 'Factory C', role: 'Expanded batch', units: 2500, status: 'shifted' },
    ],
    note: 'Illustrative recovery: when Factory A goes offline, remaining work is reassigned to partners with open capacity.',
  },
};

export default function InteractiveSplitShowcase() {
  const [mode, setMode] = useState('normal');
  const [ref, visible] = useScrollReveal();
  const data = EXAMPLE_SPLIT[mode];
  const isDisrupted = mode === 'disrupted';

  return (
    <section
      id="allocation"
      ref={ref}
      className={`max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24 reveal ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="rounded-[2rem] bg-vx-espresso text-vx-ink border border-vx-border overflow-hidden p-8 sm:p-12 lg:p-16 grid lg:grid-cols-12 gap-12 items-center shadow-editorial relative">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-vx-bronze/15 blur-[95px]" />
        <div className="lg:col-span-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-vx-brass font-semibold mb-4">
            Concept Walkthrough
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.08] tracking-tight">
            One order, split across
            <span className="block relative w-fit mt-1.5 italic font-normal text-vx-brass">
              multiple factories.
              <svg
                viewBox="0 0 300 18"
                fill="none"
                className="w-full h-3.5 -mt-1 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M4 12C80 3 210 2 296 10"
                  stroke="#D9A773"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className={visible ? 'animate-draw-stroke' : ''}
                />
              </svg>
            </span>
          </h2>

          <p className="mt-6 text-sm sm:text-[15px] text-vx-ink/75 leading-relaxed max-w-md">
            Toggle a breakdown on Factory A to preview how VEXORA re-checks remaining capacity and suggests a revised plan.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMode(isDisrupted ? 'normal' : 'disrupted')}
              className={
                isDisrupted
                  ? 'inline-flex items-center gap-2 rounded-full bg-vx-ink px-5 py-3 text-xs font-semibold text-vx-espresso hover:-translate-y-0.5 transition-all'
                  : 'inline-flex items-center gap-2 rounded-full bg-vx-bronze px-5 py-3 text-xs font-semibold text-vx-espresso hover:bg-vx-bronze-dark hover:-translate-y-0.5 transition-all'
              }
            >
              {isDisrupted ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Restore Original Split
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Simulate Breakdown
                </>
              )}
            </button>

            <Link
              to="/production"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-xs font-medium text-white hover:border-vx-brass hover:text-vx-brass transition-colors"
            >
              Open Production View
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Floating Interactive Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end relative z-10">
          <div className="w-full max-w-md rounded-2xl bg-vx-surface text-vx-ink border border-vx-border p-6 sm:p-7 shadow-[0_35px_80px_-20px_rgba(0,0,0,0.75)] transition-transform duration-500 ease-out lg:rotate-[2deg] hover:rotate-0 animate-float-slow">
            <div className="flex items-center justify-between pb-4 border-b border-vx-border">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-vx-bronze font-semibold">
                  Brief Example
                </p>
                <p className="font-display text-lg font-semibold mt-0.5">
                  5,000 Aluminium Components
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                  isDisrupted
                    ? 'bg-vx-alert/12 text-vx-alert'
                    : 'bg-vx-sage/12 text-vx-sage'
                }`}
              >
                {data.badge}
              </span>
            </div>

            <div className="mt-5 space-y-4 tabular">
              {data.rows.map((row) => {
                const pct = Math.round((row.units / 2500) * 100);
                return (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-vx-ink">
                        {row.label}{' '}
                        <span className="text-vx-muted font-normal">· {row.role}</span>
                      </span>
                      <span className="font-semibold">
                        {row.units.toLocaleString('en-IN')} units
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-vx-sand overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          row.status === 'down'
                            ? 'bg-vx-alert'
                            : row.status === 'shifted'
                            ? 'bg-vx-brass'
                            : 'bg-vx-bronze'
                        }`}
                        style={{ width: `${row.units > 0 ? Math.max(pct, 15) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-6 pt-4 border-t border-vx-border text-[11px] text-vx-muted leading-relaxed">
              {data.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
