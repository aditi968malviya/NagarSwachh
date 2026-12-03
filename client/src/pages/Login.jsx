import { useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowRight, Factory, Home, Leaf, Lock, Mail, MapPinned, Megaphone, Phone, Recycle, ShieldCheck, User, UserCog, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import { Field } from '../components/ui';

const ROLES = [
  { role: 'Admin', icon: ShieldCheck, desc: 'City Governance' },
  { role: 'Supervisor', icon: UserCog, desc: 'Zonal Management' },
  { role: 'Operator', icon: Users, desc: 'Field Data Entry' },
  { role: 'Citizen', icon: Home, desc: 'Resident Grievances' },
];

const FEATURES = [
  { icon: Recycle, title: 'Segregation' },
  { icon: Factory, title: 'Recycling plants' },
  { icon: Megaphone, title: 'Citizen requests' },
  { icon: MapPinned, title: 'Live truck map' },
];

export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [selectedRole, setSelectedRole] = useState('Admin');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.email.trim()) {
      toast.error('Email address is mandatory');
      return;
    }
    if (!form.password) {
      toast.error('Password is mandatory');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        const u = await login(form.email.trim(), form.password, selectedRole);
        toast.success(`Welcome back, ${u.name.split(' ')[0]}`);
      } else {
        const u = await register(form);
        toast.success(`Welcome to NagarSwach, ${u.name.split(' ')[0]}`);
      }
    } catch (err) {
      toast.error(errMsg(err));
      setBusy(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="row" style={{ gap: 12 }}>
          <div className="logo-mark">
            <Leaf size={19} />
          </div>
          <b style={{ color: '#fff', fontSize: 15 }}>NagarSwach</b>
        </div>

        <div>
          <h1>
            Track city waste, <em>from collection to disposal.</em>
          </h1>
          <div className="hero-features">
            {FEATURES.map((f) => (
              <div className="hero-feature" key={f.title}>
                <f.icon size={18} />
                <b>{f.title}</b>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: 11.5, color: 'var(--sidebar-muted)' }}>
          Municipal Corporation · Environmental Waste Management System
        </div>
      </section>

      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <h2>{isLogin ? 'Sign in to NagarSwach' : 'Create citizen account'}</h2>
          <p className="text-2" style={{ marginTop: 6, fontSize: 12.5 }}>
            {isLogin
              ? 'Select your role and enter your registered credentials.'
              : 'Report waste problems in your area and track municipal trucks.'}
          </p>

          {isLogin && (
            <div style={{ marginTop: 18 }}>
              <span className="stat-label" style={{ display: 'block', marginBottom: 8 }}>
                Select Role:
              </span>
              <div className="grid grid-4" style={{ gap: 8 }}>
                {ROLES.map((r) => {
                  const Icon = r.icon;
                  const isSelected = selectedRole === r.role;
                  return (
                    <button
                      type="button"
                      key={r.role}
                      className={`type-opt ${isSelected ? 'on' : ''}`}
                      onClick={() => setSelectedRole(r.role)}
                      style={{
                        flexDirection: 'column',
                        gap: 6,
                        padding: '10px 6px',
                        height: 'auto',
                        textAlign: 'center',
                        border: isSelected ? '2px solid var(--brand)' : '1px solid var(--border)',
                        background: isSelected ? 'var(--brand-soft)' : 'var(--surface)',
                        color: isSelected ? 'var(--brand-strong)' : 'var(--text)',
                      }}
                    >
                      <Icon size={16} />
                      <b style={{ fontSize: 11.5 }}>{r.role}</b>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="stack" style={{ gap: 14, marginTop: 18 }}>
            {!isLogin && (
              <Field label="Full name">
                <div className="input-icon">
                  <User size={16} />
                  <input
                    className="input"
                    required
                    autoComplete="name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={set('name')}
                  />
                </div>
              </Field>
            )}

            <Field label="Registered Email">
              <div className="input-icon">
                <Mail size={16} />
                <input
                  className="input"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={set('email')}
                />
              </div>
            </Field>

            {!isLogin && (
              <Field label="Phone">
                <div className="input-icon">
                  <Phone size={16} />
                  <input
                    className="input"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Contact number"
                    value={form.phone}
                    onChange={set('phone')}
                  />
                </div>
              </Field>
            )}

            <Field label="Password" hint={isLogin ? undefined : 'At least 6 characters'}>
              <div className="input-icon">
                <Lock size={16} />
                <input
                  className="input"
                  type="password"
                  required
                  minLength={isLogin ? undefined : 6}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={set('password')}
                />
              </div>
            </Field>

            <button
              className="btn btn-primary"
              style={{ height: 44, marginTop: 4 }}
              disabled={busy}
            >
              {busy && <span className="spinner" style={{ width: 16, height: 16, borderTopColor: 'currentColor' }} />}
              {isLogin ? `Sign In as ${selectedRole}` : 'Create Account'} <ArrowRight size={16} />
            </button>

            <p className="text-2" style={{ textAlign: 'center', fontSize: 12.5 }}>
              {isLogin ? 'Are you a resident citizen? ' : 'Already have an account? '}
              <button
                type="button"
                className="link-btn"
                onClick={() => setMode(isLogin ? 'register' : 'login')}
              >
                {isLogin ? 'Register account' : 'Sign in'}
              </button>
            </p>
          </div>

          {isLogin && (
            <div
              style={{
                marginTop: 20,
                padding: '12px 14px',
                background: 'var(--surface-2)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                fontSize: 11.5,
                color: 'var(--text-2)',
              }}
            >
              <b style={{ display: 'block', marginBottom: 4, color: 'var(--text)' }}>
                Registered System Credentials Reference:
              </b>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 8px' }}>
                <div><b>Admin:</b> admin@cleancity.gov / admin123</div>
                <div><b>Supervisor:</b> supervisor@cleancity.gov / super123</div>
                <div><b>Operator:</b> operator@cleancity.gov / oper123</div>
                <div><b>Citizen:</b> citizen@cleancity.gov / citizen123</div>
              </div>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
