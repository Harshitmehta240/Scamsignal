import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import PageShell from '../components/PageShell';
import { useAuth } from '../context/AuthContext';
import api, { errMsg } from '../utils/api';
import '../styles/auth.css';
import '../styles/account.css';
import '../styles/commpage.css';

export default function ContactPage() {
  const { user } = useAuth();
  const [f, setF] = useState({ name: '', email: '', subject: '', body: '', website: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (user) setF((s) => ({ ...s, name: s.name || user.name, email: s.email || user.email }));
  }, [user]);

  const set = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    if (err.field === k) setErr({});
  };

  const submit = async (e) => {
    e.preventDefault(); setErr({}); setBusy(true);
    try { await api.post('/contact', f); setSent(true); }
    catch (ex) { setErr({ field: ex?.response?.data?.field, msg: errMsg(ex) }); }
    finally { setBusy(false); }
  };

  if (sent) {
    return (
      <PageShell>
        <div className="card glass" style={{ maxWidth: 560, margin: '0 auto' }}>
          <div className="success">
            <CheckCircle2 size={44} />
            <h2>Message sent</h2>
            <p>Thank you. We will read it and reply to the email you provided if a reply is needed.</p>
            <Link to="/" className="btn btn-ghost">Back home</Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell eyebrow="Contact" title="Get in touch" intro="Questions, feedback, privacy requests or account deletion. Send a message and we will see it.">
      <form className="card glass" style={{ maxWidth: 680 }} onSubmit={submit} noValidate>
        {err.msg && <div className="form-err" role="alert">{err.msg}</div>}

        <div className="field-grid">
          <div className={`field ${err.field === 'name' ? 'err' : ''}`}>
            <label htmlFor="cname">Name</label>
            <input id="cname" className="input" value={f.name} onChange={set('name')} autoComplete="name" />
          </div>
          <div className={`field ${err.field === 'email' ? 'err' : ''}`}>
            <label htmlFor="cemail">Email</label>
            <input id="cemail" className="input" type="email" value={f.email} onChange={set('email')} autoComplete="email" />
          </div>
        </div>

        <div className={`field ${err.field === 'subject' ? 'err' : ''}`}>
          <label htmlFor="csub">Subject</label>
          <input id="csub" className="input" value={f.subject} onChange={set('subject')} maxLength={100} />
        </div>

        <div className={`field ${err.field === 'body' ? 'err' : ''}`}>
          <label htmlFor="cbody">Message</label>
          <textarea id="cbody" className="input" rows={6} maxLength={2000} value={f.body} onChange={set('body')} style={{ resize: 'vertical' }} />
          <span className="counter">{f.body.length}/2000</span>
        </div>

        <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true"
          style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? <Loader2 size={18} className="spin" /> : 'Send message'}
        </button>
      </form>
    </PageShell>
  );
}