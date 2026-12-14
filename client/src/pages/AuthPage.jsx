import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, History, Flag, Award, MessageSquare, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../utils/api';
import { LogoMark } from '../components/Navbar';
import '../styles/landing-global.css';
import '../styles/hero.css';
import '../styles/auth.css';

const PERKS = [
  { icon: History, t: 'Your scan history', d: 'Every check saved privately, searchable any time.' },
  { icon: Flag, t: 'Report scams', d: 'Share what you saw so others can pause in time.' },
  { icon: MessageSquare, t: 'Comment and discuss', d: 'Add context to community reports.' },
  { icon: Award, t: 'Earn reputation and badges', d: 'Recognition for helping keep others safe.' },
];

const score = (p) => [p.length >= 8, /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p), p.length >= 12].filter(Boolean).length;
const strengthLevel = (p) => (!p ? 0 : Math.min(4, Math.max(1, score(p) - 1)));
const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, loading, login, signup } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from || '/profile';

  const [form, setForm] = useState({ name: '', username: '', email: '', identifier: '', password: '' });
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);

  if (!loading && user) return <Navigate to={from} replace />;

  const set = (k) => (e) => {
    let v = e.target.value;
    if (k === 'username') v = v.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20);
    setForm((f) => ({ ...f, [k]: v }));
    if (err.field === k) setErr({});
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr({});
    if (isSignup) {
      if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
        return setErr({ field: 'password', msg: 'Password needs 8+ characters with a letter and a number.' });
      }
      if (!agree) return setErr({ msg: 'Please accept the Terms and Privacy Policy to continue.' });
    }
    setBusy(true);
    try {
      if (isSignup) await signup({ name: form.name, username: form.username, email: form.email, password: form.password });
      else await login(form.identifier, form.password);
      navigate(from, { replace: true });
    } catch (ex) {
      setErr({ field: ex?.response?.data?.field, msg: errMsg(ex) });
    } finally {
      setBusy(false);
    }
  };

  const Field = ({ name, label, type = 'text', ...rest }) => (
    <div className={`field ${err.field === name ? 'err' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} className="input" type={type} value={form[name]} onChange={set(name)} required {...rest} />
    </div>
  );

  const lvl = strengthLevel(form.password);

  return (
    <div className="ss-landing auth">
      <aside className="auth-art">
        <div className="hero-bg" aria-hidden="true"><div className="orb orb-lime" /><div className="orb orb-cyan" /></div>
        <div>
          <Link to="/" className="brand"><LogoMark /><span>Scam<b>Signal</b></span></Link>
          <h2 style={{ marginTop: 48 }}>Join the <span className="text-lime">signal.</span></h2>
          <p>One account. Your own history, your own reports, and a community that looks out for each other.</p>
        </div>
        <ul className="perks">
          {PERKS.map((p) => (
            <li key={p.t} className="perk glass">
              <span className="ic"><p.icon size={20} /></span>
              <div><b>{p.t}</b><span>{p.d}</span></div>
            </li>
          ))}
        </ul>
      </aside>

      <section className="auth-form-side">
        <div className="auth-card">
          <div className="auth-top">
            <Link to="/" className="nav-signin" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: 0 }}><ArrowLeft size={16} /> Home</Link>
          </div>

          <div className="auth-switch" role="tablist">
            <Link to="/login" state={loc.state} className={!isSignup ? 'on' : ''}>Sign In</Link>
            <Link to="/signup" state={loc.state} className={isSignup ? 'on' : ''}>Create account</Link>
          </div>

          <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
          <p className="sub">{isSignup ? 'Free. Takes under a minute.' : 'Sign in to see your history and community activity.'}</p>

          {err.msg && <div className="form-err" role="alert">{err.msg}</div>}

          <form onSubmit={submit} noValidate>
            {isSignup ? (
              <>
                <div className="field-grid">
                  <Field name="name" label="Full name" autoComplete="name" />
                  <Field name="username" label="Username" autoComplete="username" placeholder="e.g. harshit_k" />
                </div>
                <Field name="email" label="Email" type="email" autoComplete="email" />
              </>
            ) : (
              <Field name="identifier" label="Email or username" autoComplete="username" />
            )}

            <div className={`field ${err.field === 'password' ? 'err' : ''}`}>
              <label htmlFor="password">Password</label>
              <div className="input-wrap">
                <input id="password" className="input" type={show ? 'text' : 'password'} value={form.password} onChange={set('password')} required
                  autoComplete={isSignup ? 'new-password' : 'current-password'} style={{ paddingRight: 52 }} />
                <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {isSignup && (
                <>
                  <div className={`strength s${lvl}`}><i /><i /><i /><i /></div>
                  <span className="strength-l">{lvl ? STRENGTH_LABEL[lvl] : 'Use 8+ characters with a letter and a number.'}</span>
                </>
              )}
            </div>

            {isSignup && (
              <label className="agree">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>I agree to the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.</span>
              </label>
            )}

            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? <Loader2 size={18} className="spin" /> : <>{isSignup ? 'Create account' : 'Sign In'} <ArrowRight size={18} /></>}
            </button>
          </form>

          <p className="auth-foot">
            {isSignup ? <>Already have an account? <Link to="/login" state={loc.state}>Sign in</Link></> : <>New here? <Link to="/signup" state={loc.state}>Create an account</Link></>}
          </p>
        </div>
      </section>
    </div>
  );
}