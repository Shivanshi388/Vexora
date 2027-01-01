import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import Logo from '../components/Logo';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import realFactoryFloor from '../assets/real-factory-floor.jpg';

export default function LoginPage() {
  const [email, setEmail] = useState('buyer@apexprecision.demo');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState('business');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user, mode } = await authApi.login({ email, password, role });
      loginUser(user, mode);
      navigate(user.role === 'factory' ? '/factory' : '/business');
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const quickDemo = async (selectedRole) => {
    setRole(selectedRole);
    setLoading(true);
    const { user, mode } = await authApi.login({
      email:
        selectedRole === 'business'
          ? 'buyer@apexprecision.demo'
          : 'ops@kaverimachining.demo',
      password: 'demo',
      role: selectedRole,
    });
    loginUser(user, mode);
    setLoading(false);
    navigate(selectedRole === 'factory' ? '/factory' : '/business');
  };

  return (
    <div className="min-h-screen bg-vx-canvas grid lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-6 relative bg-vx-espresso text-vx-ink overflow-hidden flex-col justify-between p-12">
        <img
          src={realFactoryFloor}
          alt="Active precision manufacturing floor"
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-vx-espresso via-vx-espresso/55 to-vx-espresso/40" />
        <div className="relative z-10">
          <Link to="/">
            <Logo light compact />
          </Link>
        </div>
        <div className="relative z-10 max-w-md">
          <p className="text-[11px] uppercase tracking-[0.2em] text-vx-brass mb-3">
            Partner Access
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.12]">
            Shared capacity,
            <span className="block italic font-normal text-vx-brass mt-1">
              coordinated cleanly.
            </span>
          </h1>
        </div>
        <p className="relative z-10 text-[11px] text-vx-ink/50">
          Runs with sample data automatically when FastAPI is offline.
        </p>
      </div>

      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md animate-fade-up">
          <div className="lg:hidden mb-8">
            <Link to="/">
              <Logo compact />
            </Link>
          </div>

          <p className="text-[11px] uppercase tracking-[0.18em] text-vx-bronze font-medium">
            Sign In
          </p>
          <h2 className="font-display text-3xl font-semibold text-vx-ink mt-1">
            Open your workspace
          </h2>

          <div className="grid grid-cols-2 border border-vx-border rounded-md overflow-hidden mt-7 bg-vx-surface">
            <button
              type="button"
              onClick={() => {
                setRole('business');
                setEmail('buyer@apexprecision.demo');
              }}
              className={`py-2.5 text-xs font-medium transition-colors ${
                role === 'business'
                  ? 'bg-vx-bronze text-vx-espresso font-semibold'
                  : 'text-vx-muted hover:text-vx-ink'
              }`}
            >
              Business Buyer
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('factory');
                setEmail('ops@kaverimachining.demo');
              }}
              className={`py-2.5 text-xs font-medium transition-colors border-l border-vx-border ${
                role === 'factory'
                  ? 'bg-vx-bronze text-vx-espresso font-semibold'
                  : 'text-vx-muted hover:text-vx-ink'
              }`}
            >
              Factory Partner
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-editorial">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-editorial"
              />
            </div>

            <div>
              <label className="label-editorial">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-editorial"
              />
            </div>

            {error && (
              <p className="text-xs text-vx-alert bg-vx-alert/10 border border-vx-alert/30 rounded-md px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-bronze w-full">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-vx-border">
            <p className="text-[11px] uppercase tracking-[0.14em] text-vx-muted mb-3">
              Instant Demo Access
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => quickDemo('business')}
                className="btn-outline-dark text-xs py-2"
              >
                Buyer Demo
              </button>
              <button
                type="button"
                onClick={() => quickDemo('factory')}
                className="btn-outline-dark text-xs py-2"
              >
                Factory Demo
              </button>
            </div>
          </div>

          <p className="text-xs text-vx-muted mt-6">
            Need an account?{' '}
            <Link to="/register" className="text-vx-bronze font-medium hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
