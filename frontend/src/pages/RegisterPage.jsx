import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import Logo from '../components/Logo';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import realEngineers from '../assets/real-engineers.jpg';

export default function RegisterPage() {
  const [role, setRole] = useState('business');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    company: '',
    city: '',
    primaryProcess: 'CNC Turning & Milling',
    weeklyIdleHrs: '45',
  });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { user, mode } = await authApi.register({ ...form, role });
    loginUser(user, mode);
    setLoading(false);
    navigate(role === 'factory' ? '/factory' : '/business');
  };

  return (
    <div className="min-h-screen bg-vx-canvas grid lg:grid-cols-12">
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 order-2 lg:order-1">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8">
            <Link to="/">
              <Logo compact />
            </Link>
          </div>

          <p className="text-[11px] uppercase tracking-[0.18em] text-vx-bronze font-medium">
            Registration
          </p>
          <h1 className="font-display text-3xl font-semibold text-vx-ink mt-1">
            Create an account
          </h1>

          <div className="grid grid-cols-2 border border-vx-border rounded-md overflow-hidden mt-6 bg-vx-surface">
            <button
              type="button"
              onClick={() => setRole('business')}
              className={`py-2.5 text-xs font-medium transition-colors ${
                role === 'business'
                  ? 'bg-vx-bronze text-vx-espresso font-semibold'
                  : 'text-vx-muted hover:text-vx-ink'
              }`}
            >
              Business Account
            </button>
            <button
              type="button"
              onClick={() => setRole('factory')}
              className={`py-2.5 text-xs font-medium transition-colors border-l border-vx-border ${
                role === 'factory'
                  ? 'bg-vx-bronze text-vx-espresso font-semibold'
                  : 'text-vx-muted hover:text-vx-ink'
              }`}
            >
              Factory Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-editorial">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={update('name')}
                  className="input-editorial"
                  placeholder="Darshita Jain"
                />
              </div>
              <div>
                <label className="label-editorial">City</label>
                <input
                  required
                  value={form.city}
                  onChange={update('city')}
                  className="input-editorial"
                  placeholder="Pune, India"
                />
              </div>
            </div>

            <div>
              <label className="label-editorial">
                {role === 'business' ? 'Company Name' : 'Factory Unit Name'}
              </label>
              <input
                required
                value={form.company}
                onChange={update('company')}
                className="input-editorial"
                placeholder={
                  role === 'business'
                    ? 'Apex Precision Systems'
                    : 'Kaveri Precision Works'
                }
              />
            </div>

            {role === 'factory' && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-editorial">Primary Process</label>
                  <select
                    value={form.primaryProcess}
                    onChange={update('primaryProcess')}
                    className="input-editorial"
                  >
                    <option>CNC Turning & Milling</option>
                    <option>5-Axis Precision Milling</option>
                    <option>Fiber Laser & Sheet Fab</option>
                    <option>Die Casting & Finishing</option>
                  </select>
                </div>
                <div>
                  <label className="label-editorial">Idle Hrs / Week</label>
                  <input
                    type="number"
                    min="5"
                    value={form.weeklyIdleHrs}
                    onChange={update('weeklyIdleHrs')}
                    className="input-editorial"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label-editorial">Work Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={update('email')}
                className="input-editorial"
                placeholder="ops@company.com"
              />
            </div>

            <div>
              <label className="label-editorial">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={update('password')}
                className="input-editorial"
                placeholder="Minimum 6 characters"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-bronze w-full">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-vx-muted mt-6">
            Already registered?{' '}
            <Link to="/login" className="text-vx-bronze font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex lg:col-span-6 relative bg-vx-espresso overflow-hidden items-end p-12 order-1 lg:order-2">
        <img
          src={realEngineers}
          alt="Industrial engineers collaborating on the factory floor"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-vx-espresso via-vx-espresso/30 to-transparent" />
        <div className="relative z-10 text-vx-ink max-w-md">
          <p className="text-[11px] uppercase tracking-[0.18em] text-vx-brass mb-2">
            {role === 'business' ? 'For Buyers' : 'For Factories'}
          </p>
          <h2 className="font-display text-3xl font-semibold leading-snug">
            {role === 'business'
              ? 'Scale output without adding machines.'
              : 'Fill idle shifts with verified orders.'}
          </h2>
        </div>
      </div>
    </div>
  );
}
