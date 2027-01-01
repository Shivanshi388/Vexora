import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { AlertTriangle, RefreshCw, ArrowUpRight } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { StatCard, StatusBadge, SectionHeading } from '../components/UIPrimitives';
import { ALLOCATION_SCENARIOS } from '../data/demoData';
import realCncPanel from '../assets/real-cnc-panel.jpg';

const PIE_COLORS = ['#DF8B4D', '#EBC899', '#5BC289', '#7E7266'];

export default function ProductionDashboard() {
  const [scenario, setScenario] = useState('normal');
  const data = ALLOCATION_SCENARIOS[scenario];
  const isDisrupted = scenario === 'disrupted';

  const comparisonData = data.allocations.map((row) => ({
    name: row.factory,
    Original: row.original,
    Revised: row.revised,
  }));

  return (
    <DashboardLayout
      title="Allocation Plan"
      subtitle="OR-Tools split for 5,000 Aluminium Components (ORD-5021)"
      actions={
        <button
          onClick={() =>
            setScenario((prev) => (prev === 'normal' ? 'disrupted' : 'normal'))
          }
          className={
            isDisrupted
              ? 'btn-espresso py-2 px-4 text-xs'
              : 'inline-flex items-center gap-2 rounded-full bg-vx-alert px-4 py-2 text-xs font-semibold text-vx-espresso transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0'
          }
        >
          {isDisrupted ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              Restore Original Plan
            </>
          ) : (
            <>
              <AlertTriangle className="h-3.5 w-3.5" />
              Simulate Breakdown
            </>
          )}
        </button>
      }
    >
      {/* Compact Dark Order Header with Small Machine Thumbnail */}
      <div className="mb-7 rounded-xl border border-vx-border bg-vx-espresso p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-editorial animate-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
          {/* Intentionally compact real machine photo with dark scrim */}
          <div className="relative h-24 w-full sm:h-24 sm:w-40 md:w-44 shrink-0 rounded-lg overflow-hidden border border-vx-border bg-vx-surface group">
            <img
              src={realCncPanel}
              alt="CNC production control panel"
              className="h-full w-full object-cover brightness-75 contrast-110 transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <span className="absolute bottom-2 left-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-vx-brass">
              ORD-5021
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[11px] uppercase tracking-[0.16em] text-vx-bronze font-semibold">
                {data.label}
              </span>
              <StatusBadge status={isDisrupted ? 'Recovered' : 'On Track'} />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-vx-ink leading-snug">
              5,000 Aluminium Components
            </h2>
            <p className="text-xs text-vx-muted mt-1 max-w-xl leading-relaxed">
              Toggle a Factory A spindle fault to compare the original schedule with the automatic standby recovery plan.
            </p>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-vx-border pt-3 sm:pt-0 sm:pl-5 tabular">
          <p className="text-[10px] uppercase tracking-[0.16em] text-vx-muted">
            Target Window
          </p>
          <p className="font-display text-2xl font-semibold text-vx-brass leading-none">
            {data.estDays} Days
          </p>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-vx-muted mt-0.5">
            Deadline: 15d <ArrowUpRight className="h-3 w-3 text-vx-bronze" />
          </span>
        </div>
      </div>

      {/* Breakdown Alert */}
      {isDisrupted && data.alert && (
        <div
          key="alert-banner"
          className="mb-7 rounded-xl bg-vx-alert/12 border border-vx-alert/45 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-slide-down animate-alert-pulse"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-vx-alert">
              Breakdown Alert · Recovery Plan Active
            </p>
            <h3 className="font-display text-lg font-semibold text-vx-ink mt-1">
              {data.alert.title}
            </h3>
            <p className="text-xs text-vx-muted mt-1 max-w-2xl leading-relaxed">
              {data.alert.detail}
            </p>
          </div>
          <div className="flex items-center gap-5 shrink-0 tabular">
            <div className="border-l border-vx-alert/35 pl-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-vx-muted">Rerouted</p>
              <p className="font-display text-xl font-semibold text-vx-ink mt-0.5">
                {data.alert.reallocatedUnits} units
              </p>
            </div>
            <div className="border-l border-vx-alert/35 pl-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-vx-muted">Cost Delta</p>
              <p className="font-display text-xl font-semibold text-vx-alert mt-0.5">
                {data.alert.costDelta}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div key={`kpis-${scenario}`} className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Units"
          value={data.totalUnits.toLocaleString('en-IN')}
          hint={data.label}
          dark
          className="animate-fade-up stagger-1"
        />
        <StatCard
          label="Estimated Cost"
          value={`₹${(data.totalCost / 100000).toFixed(2)}L`}
          hint={isDisrupted ? '+₹37,000 recovery delta' : 'Baseline quote'}
          className="animate-fade-up stagger-2"
        />
        <StatCard
          label="Delivery Estimate"
          value={`${data.estDays} days`}
          hint="Target: 15 days preserved"
          className="animate-fade-up stagger-3"
        />
        <StatCard
          label="Schedule Risk"
          value={data.riskLevel}
          hint={isDisrupted ? 'Factory D activated' : 'All units online'}
          className="animate-fade-up stagger-4"
        />
      </div>

      {/* Charts */}
      <section className="grid lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-7 card-editorial card-lift p-6 animate-fade-up stagger-2">
          <SectionHeading
            eyebrow="Distribution"
            title={
              isDisrupted
                ? 'Original vs Revised Allocation'
                : 'Factory Quantity Split'
            }
          />
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="#37302A" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#B4A89A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#B4A89A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(223, 139, 77, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0E0C0B',
                    border: '1px solid #37302A',
                    borderRadius: '8px',
                    color: '#F5EFE6',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#B4A89A' }} />
                <Bar
                  dataKey="Original"
                  fill="#EBC899"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive
                  animationDuration={650}
                />
                {isDisrupted && (
                  <Bar
                    dataKey="Revised"
                    fill="#DF8B4D"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive
                    animationDuration={650}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-editorial card-lift p-6 animate-fade-up stagger-3">
          <SectionHeading eyebrow="Budget" title="Cost Breakdown" />
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.costBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="none"
                  isAnimationActive
                  animationDuration={700}
                >
                  {data.costBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                  contentStyle={{
                    backgroundColor: '#0E0C0B',
                    border: '1px solid #37302A',
                    borderRadius: '8px',
                    color: '#F5EFE6',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 mt-3 text-xs tabular">
            {data.costBreakdown.map((item, idx) => (
              <div
                key={item.category}
                className="flex items-center justify-between rounded-md bg-vx-card/60 px-2.5 py-1.5 border border-vx-border/60"
              >
                <span className="inline-flex items-center gap-2 text-vx-muted">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx] }}
                  />
                  {item.category}
                </span>
                <span className="font-semibold text-vx-ink">
                  ₹{(item.amount / 1000).toFixed(0)}k
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Allocation Table */}
      <section className="card-editorial p-6 overflow-x-auto animate-fade-up stagger-4">
        <SectionHeading
          eyebrow="Execution"
          title="Factory-Wise Allocations"
          action={
            <span className="text-[11px] text-vx-muted">
              Illustrative demo figures
            </span>
          }
        />
        <table className="w-full text-left border-collapse text-xs min-w-[660px] tabular">
          <thead>
            <tr className="border-b border-vx-border text-[10px] uppercase tracking-[0.14em] text-vx-muted">
              <th className="py-3 pr-4">Factory Partner</th>
              <th className="py-3 px-3">Original</th>
              <th className="py-3 px-3">Active</th>
              <th className="py-3 px-3">Est. Cost</th>
              <th className="py-3 px-3">ETA</th>
              <th className="py-3 px-3 w-36">Progress</th>
              <th className="py-3 pl-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vx-border/60">
            {data.allocations.map((row) => (
              <tr
                key={`${scenario}-${row.factory}`}
                className="transition-colors duration-200 hover:bg-vx-card/70 animate-fade-in"
              >
                <td className="py-3.5 pr-4">
                  <p className="font-semibold text-vx-ink">
                    {row.factory} · {row.name}
                  </p>
                  <p className="text-[11px] text-vx-muted mt-0.5">{row.note}</p>
                </td>
                <td className="py-3.5 px-3 text-vx-muted">
                  {row.original.toLocaleString('en-IN')}
                </td>
                <td className="py-3.5 px-3 font-semibold text-vx-brass">
                  {row.revised.toLocaleString('en-IN')}
                </td>
                <td className="py-3.5 px-3 text-vx-ink">
                  ₹{row.cost.toLocaleString('en-IN')}
                </td>
                <td className="py-3.5 px-3 text-vx-muted">
                  {row.etaDays ? `Day ${row.etaDays}` : '—'}
                </td>
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-vx-sand overflow-hidden">
                      <div
                        className={`h-full rounded-full progress-fill ${
                          row.status === 'Disrupted'
                            ? 'bg-vx-alert'
                            : row.status === 'Activated'
                            ? 'bg-vx-amber'
                            : 'bg-vx-bronze'
                        }`}
                        style={{ width: `${row.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-vx-muted w-8">
                      {row.progress}%
                    </span>
                  </div>
                </td>
                <td className="py-3.5 pl-3">
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  );
}
