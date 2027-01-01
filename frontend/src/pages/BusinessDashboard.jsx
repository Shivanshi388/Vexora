import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PlusSquare, Check, ArrowRight } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { StatCard, StatusBadge, SectionHeading } from '../components/UIPrimitives';
import { useAppData } from '../context/AppDataContext';
import realEngineers from '../assets/real-engineers.jpg';

export default function BusinessDashboard() {
  const { orders, factories } = useAppData();
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.id);
  const [compareIds, setCompareIds] = useState(['FAC-A', 'FAC-B', 'FAC-C']);

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0];

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const comparedFactories = factories.filter((f) => compareIds.includes(f.id));
  const chartData = comparedFactories.map((f) => ({
    name: f.code,
    score: f.matchScore,
    cost: f.costPerUnit,
  }));

  const totalUnits = orders.reduce((acc, o) => acc + Number(o.quantity || 0), 0);

  return (
    <DashboardLayout
      title="Business Dashboard"
      subtitle="Manage orders, compare partner factories, and follow batch progress"
      actions={
        <Link to="/business/orders/new" className="btn-bronze py-2 px-4 text-xs">
          <PlusSquare className="h-3.5 w-3.5" />
          New Order
        </Link>
      }
    >
      {/* Editorial Planning Header Strip */}
      <div className="mb-7 overflow-hidden rounded-xl border border-vx-border bg-vx-espresso p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-editorial animate-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
          <div className="relative h-24 w-full sm:w-44 shrink-0 rounded-lg overflow-hidden border border-vx-border group">
            <img
              src={realEngineers}
              alt="Manufacturing engineers coordinating orders"
              className="h-full w-full object-cover brightness-80 contrast-105 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-vx-bronze font-semibold">
              Buyer Control Desk
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-vx-ink mt-1">
              Track active batches across matched units.
            </h2>
            <p className="text-xs text-vx-muted mt-1 max-w-lg">
              Compare cost per unit, tolerance fit, and delivery windows side by side before confirming an allocation.
            </p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Active Orders"
          value={orders.length}
          hint={`${totalUnits.toLocaleString('en-IN')} total units`}
          dark
          className="animate-fade-up stagger-1"
        />
        <StatCard
          label="Matched Partners"
          value={factories.length}
          hint="Available within window"
          className="animate-fade-up stagger-2"
        />
        <StatCard
          label="Avg. Lead Time"
          value="14 days"
          hint="Sample schedule"
          className="animate-fade-up stagger-3"
        />
        <StatCard
          label="Est. Order Value"
          value="₹7.18L"
          hint="5,000-unit baseline"
          className="animate-fade-up stagger-4"
        />
      </div>

      {/* Orders & Milestones */}
      <section className="grid lg:grid-cols-12 gap-6 mb-10">
        <div className="lg:col-span-7 card-editorial p-6">
          <SectionHeading
            eyebrow="Requests"
            title="Active Orders"
            action={
              <Link
                to="/production"
                className="text-xs font-medium text-vx-bronze hover:underline inline-flex items-center gap-1"
              >
                Allocation view
                <ArrowRight className="h-3 w-3" />
              </Link>
            }
          />

          <div className="divide-y divide-vx-border border-t border-vx-border">
            {orders.map((order) => {
              const active = order.id === selectedOrder?.id;
              return (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full text-left py-4 px-3 -mx-3 rounded-sm transition-colors ${
                    active ? 'bg-vx-card' : 'hover:bg-vx-card/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-medium text-vx-bronze tabular">
                        {order.id}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-vx-ink">
                        {order.title}
                      </h3>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-vx-muted mt-1.5 tabular">
                    <span>{order.material}</span>
                    <span>{Number(order.quantity).toLocaleString('en-IN')} units</span>
                    <span>{order.deadlineDays} days</span>
                    <span className="font-medium text-vx-ink">
                      ₹{Number(order.estimatedCost || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-vx-sand overflow-hidden">
                    <div
                      className="h-full rounded-full bg-vx-bronze progress-fill transition-all duration-500"
                      style={{ width: `${order.progress}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 card-editorial p-6 flex flex-col justify-between">
          <div>
            <SectionHeading
              eyebrow="Milestones"
              title={selectedOrder?.title || 'Order Progress'}
            />
            <p className="text-xs text-vx-muted -mt-2 mb-5">
              {selectedOrder?.drawingFile} · {selectedOrder?.matchedFactories} units matched
            </p>

            <div className="space-y-3">
              {selectedOrder?.milestones.map((ms, idx) => (
                <div
                  key={ms.label}
                  className="flex items-center justify-between gap-3 py-2 border-b border-vx-border/60"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-5 w-5 rounded-sm flex items-center justify-center border text-[10px] tabular ${
                        ms.done
                          ? 'bg-vx-bronze border-vx-bronze text-vx-ink'
                          : 'border-vx-border text-vx-muted'
                      }`}
                    >
                      {ms.done ? <Check className="h-3 w-3" /> : idx + 1}
                    </span>
                    <span
                      className={`text-sm ${
                        ms.done ? 'font-medium text-vx-ink' : 'text-vx-muted'
                      }`}
                    >
                      {ms.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-vx-muted tabular">{ms.date}</span>
                </div>
              ))}
            </div>
          </div>

          <Link to="/production" className="btn-espresso w-full mt-6 text-xs">
            Open Split & Cost Breakdown
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Recommended Factories */}
      <section className="mb-10">
        <SectionHeading
          eyebrow="Shortlist"
          title="Recommended Factories"
          action={
            <span className="text-xs text-vx-muted">
              Click any card to toggle comparison
            </span>
          }
        />

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {factories.map((fac) => {
            const selected = compareIds.includes(fac.id);
            return (
              <button
                type="button"
                key={fac.id}
                onClick={() => toggleCompare(fac.id)}
                className={`text-left card-editorial card-lift p-5 flex flex-col justify-between ${
                  selected ? 'border-vx-bronze bg-vx-card ring-1 ring-vx-bronze' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-vx-bronze font-medium">
                        {fac.code} · {fac.city}
                      </p>
                      <h3 className="font-display text-lg font-semibold leading-snug mt-0.5">
                        {fac.name}
                      </h3>
                    </div>
                    <span className="font-display text-xl font-semibold tabular">
                      {fac.matchScore}%
                    </span>
                  </div>
                  <p className="text-xs text-vx-muted leading-relaxed mt-2 mb-4">
                    {fac.explanation}
                  </p>
                </div>

                <div className="pt-3 border-t border-vx-border flex items-center justify-between text-xs tabular">
                  <span className="font-medium text-vx-ink">₹{fac.costPerUnit}/u</span>
                  <span className="text-vx-muted">{fac.leadTimeDays}d</span>
                  <StatusBadge status={fac.status} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Comparison Matrix & Chart */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-editorial p-6 overflow-x-auto">
          <SectionHeading eyebrow="Comparison" title="Decision Matrix" />
          <table className="w-full text-left border-collapse text-xs min-w-[480px] tabular">
            <thead>
              <tr className="border-b border-vx-border text-[10px] uppercase tracking-[0.14em] text-vx-muted">
                <th className="py-2.5 pr-4">Factory</th>
                <th className="py-2.5 px-3">Match</th>
                <th className="py-2.5 px-3">Rate</th>
                <th className="py-2.5 px-3">Lead</th>
                <th className="py-2.5 px-3">Capacity</th>
                <th className="py-2.5 pl-3">Cert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vx-border/60">
              {comparedFactories.map((fac) => (
                <tr key={fac.id}>
                  <td className="py-3 pr-4 font-medium text-vx-ink">
                    {fac.code} · {fac.city}
                  </td>
                  <td className="py-3 px-3 font-semibold text-vx-bronze">
                    {fac.matchScore}%
                  </td>
                  <td className="py-3 px-3">₹{fac.costPerUnit}</td>
                  <td className="py-3 px-3">{fac.leadTimeDays}d</td>
                  <td className="py-3 px-3">
                    {fac.availableCapacity.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 pl-3 text-vx-muted">{fac.certification}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 card-editorial p-6">
          <SectionHeading eyebrow="Chart" title="Score vs Unit Rate" />
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={6}>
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
                <Bar dataKey="score" name="Match %" fill="#DF8B4D" radius={[4, 4, 0, 0]} isAnimationActive />
                <Bar dataKey="cost" name="₹ / Unit" fill="#EBC899" radius={[4, 4, 0, 0]} isAnimationActive />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
