import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Plus, MapPin } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { StatCard, StatusBadge, SectionHeading } from '../components/UIPrimitives';
import { useAppData } from '../context/AppDataContext';
import { UTILISATION_TREND } from '../data/demoData';
import realFactoryFloor from '../assets/real-factory-floor.jpg';

export default function FactoryDashboard() {
  const {
    machines,
    addMachine,
    toggleMachineStatus,
    opportunities,
    updateOpportunityStatus,
  } = useAppData();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newMachine, setNewMachine] = useState({
    name: '',
    type: 'CNC Turning',
    materialSupport: 'Aluminium 6061',
    weeklyCapacityHrs: 96,
    idleHrs: 40,
  });

  const totalIdle = machines.reduce((sum, m) => sum + Number(m.idleHrs || 0), 0);
  const avgUtil = Math.round(
    machines.reduce((sum, m) => sum + Number(m.utilisation || 0), 0) /
      Math.max(machines.length, 1)
  );

  const handleRegisterMachine = (e) => {
    e.preventDefault();
    if (!newMachine.name.trim()) return;
    const cap = Number(newMachine.weeklyCapacityHrs) || 96;
    const idle = Number(newMachine.idleHrs) || 24;
    addMachine({
      id: `MCH-0${machines.length + 1}`,
      ...newMachine,
      weeklyCapacityHrs: cap,
      idleHrs: idle,
      utilisation: Math.max(10, Math.round(((cap - idle) / cap) * 100)),
      status: 'Idle Ready',
    });
    setNewMachine({
      name: '',
      type: 'CNC Turning',
      materialSupport: 'Aluminium 6061',
      weeklyCapacityHrs: 96,
      idleHrs: 40,
    });
    setShowAddForm(false);
  };

  return (
    <DashboardLayout
      title="Factory Dashboard"
      subtitle="Kaveri Precision Works (Factory A) · Machines, idle hours & RFQs"
      actions={
        <button
          onClick={() => setShowAddForm((prev) => !prev)}
          className="btn-bronze py-2 px-4 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Machine
        </button>
      }
    >
      {/* Photographic Plant Profile Banner */}
      <div className="mb-7 overflow-hidden rounded-xl bg-vx-espresso text-vx-ink border border-vx-border grid lg:grid-cols-12 shadow-editorial animate-fade-up">
        <div className="lg:col-span-4 relative h-36 lg:h-auto lg:min-h-[175px] overflow-hidden group">
          <img
            src={realFactoryFloor}
            alt="Kaveri Precision Works machine shop floor"
            className="h-full w-full object-cover brightness-80 transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-vx-espresso/85 hidden lg:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-vx-espresso via-transparent to-transparent lg:hidden" />
        </div>
        <div className="lg:col-span-8 p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-vx-brass font-medium">
              Unit Profile · FAC-A · ISO 9001:2015
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1.5">
              Kaveri Precision Works
            </h2>
            <p className="inline-flex items-center gap-1.5 text-xs text-vx-ink/65 mt-1">
              <MapPin className="h-3.5 w-3.5 text-vx-brass" />
              Nashik, India · CNC Turning, 5-Axis Milling, Aluminium 6061
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-5 mt-5 border-t border-vx-ink/12 tabular">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-vx-ink/50">
                Machines
              </p>
              <p className="font-display text-2xl font-semibold mt-0.5">
                {machines.length}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-vx-ink/50">
                Idle / Week
              </p>
              <p className="font-display text-2xl font-semibold text-vx-brass mt-0.5">
                {totalIdle} hrs
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-vx-ink/50">
                Avg. Load
              </p>
              <p className="font-display text-2xl font-semibold mt-0.5">
                {avgUtil}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Machine Registration Form */}
      {showAddForm && (
        <form
          onSubmit={handleRegisterMachine}
          className="card-editorial p-6 mb-8 animate-slide-down border-vx-bronze/60"
        >
          <SectionHeading eyebrow="Equipment" title="Register Machine" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="lg:col-span-2">
              <label className="label-editorial">Machine Name</label>
              <input
                required
                value={newMachine.name}
                onChange={(e) =>
                  setNewMachine((p) => ({ ...p, name: e.target.value }))
                }
                className="input-editorial"
                placeholder="e.g. Fanuc Robodrill Alpha"
              />
            </div>
            <div>
              <label className="label-editorial">Process</label>
              <select
                value={newMachine.type}
                onChange={(e) =>
                  setNewMachine((p) => ({ ...p, type: e.target.value }))
                }
                className="input-editorial"
              >
                <option>CNC Turning</option>
                <option>5-Axis Milling</option>
                <option>Fiber Laser</option>
                <option>Surface Grinding</option>
              </select>
            </div>
            <div>
              <label className="label-editorial">Idle Hrs / Wk</label>
              <input
                type="number"
                min="4"
                value={newMachine.idleHrs}
                onChange={(e) =>
                  setNewMachine((p) => ({ ...p, idleHrs: e.target.value }))
                }
                className="input-editorial tabular"
              />
            </div>
            <button type="submit" className="btn-bronze w-full text-xs">
              Save Machine
            </button>
          </div>
        </form>
      )}

      {/* Utilisation Charts */}
      <section className="grid lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-7 card-editorial p-6">
          <SectionHeading eyebrow="Weekly Trend" title="Utilisation vs Idle Hours" />
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={UTILISATION_TREND}>
                <defs>
                  <linearGradient id="utilFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DF8B4D" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#DF8B4D" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#37302A" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#B4A89A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  unit="%"
                  tick={{ fill: '#B4A89A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E0C0B',
                    border: '1px solid #37302A',
                    borderRadius: '8px',
                    color: '#F5EFE6',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="utilisation"
                  name="Used %"
                  stroke="#DF8B4D"
                  strokeWidth={2.2}
                  fill="url(#utilFill)"
                  isAnimationActive
                />
                <Area
                  type="monotone"
                  dataKey="idle"
                  name="Idle %"
                  stroke="#EBC899"
                  strokeWidth={1.6}
                  fill="transparent"
                  isAnimationActive
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-editorial p-6">
          <SectionHeading eyebrow="Shop Floor" title="Load by Machine" />
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={machines.map((m) => ({ name: m.id, load: m.utilisation }))}
                layout="vertical"
                margin={{ left: 6 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#37302A" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#B4A89A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#B4A89A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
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
                <Bar dataKey="load" name="Load %" fill="#DF8B4D" radius={[0, 4, 4, 0]} isAnimationActive />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Floor List + Incoming RFQs */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-editorial p-6">
          <SectionHeading
            eyebrow="Equipment"
            title="Registered Machines"
            action={
              <span className="text-[11px] text-vx-muted">
                Click status to toggle state
              </span>
            }
          />
          <div className="divide-y divide-vx-border">
            {machines.map((m) => (
              <div
                key={m.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-vx-ink">
                    <span className="text-vx-bronze tabular mr-2 text-xs">{m.id}</span>
                    {m.name}
                  </p>
                  <p className="text-xs text-vx-muted mt-0.5 tabular">
                    {m.type} · {m.idleHrs} hrs idle / {m.weeklyCapacityHrs} hrs
                  </p>
                </div>
                <div className="flex items-center gap-4 tabular">
                  <span className="text-xs font-medium text-vx-ink">
                    {m.utilisation}%
                  </span>
                  <button
                    onClick={() => toggleMachineStatus(m.id)}
                    title="Cycle Online / Breakdown / Idle Ready"
                  >
                    <StatusBadge status={m.status} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 card-editorial p-6">
          <SectionHeading eyebrow="Incoming" title="Matched RFQs" />
          <div className="divide-y divide-vx-border">
            {opportunities.map((op) => (
              <div key={op.id} className="py-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-vx-bronze tabular font-medium">
                      {op.id} · {op.matchScore}% fit
                    </p>
                    <h4 className="font-display text-base font-semibold">
                      {op.part}
                    </h4>
                    <p className="text-xs text-vx-muted mt-0.5 tabular">
                      {op.buyer} · {op.quantity.toLocaleString('en-IN')} units · {op.deadline}
                    </p>
                  </div>
                  <StatusBadge status={op.status} />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold tabular">{op.estValue}</span>
                  {(op.status === 'Pending' || op.status === 'Review') && (
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        onClick={() => updateOpportunityStatus(op.id, 'Declined')}
                        className="text-vx-muted hover:text-vx-alert"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => updateOpportunityStatus(op.id, 'Accepted')}
                        className="rounded-full bg-vx-bronze px-3.5 py-1 text-[11px] font-semibold text-vx-espresso hover:bg-vx-brass transition-all duration-200 hover:-translate-y-0.5"
                      >
                        Accept
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
