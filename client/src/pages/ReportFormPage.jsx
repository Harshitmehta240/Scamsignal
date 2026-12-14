import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, Award } from 'lucide-react';
import PageShell from '../components/PageShell';
import api, { errMsg } from '../utils/api';
import { TYPE_OPTS, CAT_OPTS } from '../utils/reportMeta';
import { BADGES } from '../utils/badges';
import '../styles/auth.css';
import '../styles/account.css';
import '../styles/commpage.css';

const PH = {
  url: 'https://fake-bank-login.example/verify',
  phone: '+91 98765 43210',
  upi: 'refund.desk@bank',
  qr: 'The link or UPI ID the QR contained',
  other: 'What should people watch out for?',
};

export default function ReportFormPage() {
  const [f, setF] = useState({ type: 'url', target: '', category: 'phishing', description: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const set = (k, v) => { setF((s) => ({ ...s, [k]: v })); if (err.field === k) setErr({}); };

  const submit = async (e) => {
    e.preventDefault(); setErr({}); setBusy(true);
    try { const { data } = await api.post('/reports', f); setDone(data); }
    catch (ex) { setErr({ field: ex?.response?.data?.field, msg: errMsg(ex) }); }
    finally { setBusy(false); }
  };

  if (done) {
    const live = done.report.status === 'Approved';
    return (
      <PageShell>
        <div className="card glass" style={{ maxWidth: 620, margin: '0 auto' }}>
          <div className="success">
            <CheckCircle2 size={44} />
            <h2>{live ? 'Report published' : 'Report submitted'}</h2>
            <p>{live ? 'Thank you. Your report is now visible to the community.' : 'Thank you. A moderator will review it before it appears publicly. You can see it under "My reports".'}</p>
            {done.newBadges?.length > 0 && (
              <span className="pill" style={{ '--c': '#c6ff3d' }}><Award size={12} style={{ verticalAlign: -2 }} /> Badge unlocked: {done.newBadges.map((id) => BADGES.find((b) => b.id === id)?.name).join(', ')}</span>
            )}
            <div className="acct-actions">
              <Link to={`/community/${done.report.id}`} className="btn btn-primary">View report</Link>
              <button className="btn btn-ghost" onClick={() => { setDone(null); setF({ type: 'url', target: '', category: 'phishing', description: '' }); }}>Report another</button>
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell eyebrow="Community" title="Report suspicious activity" intro="Share what you saw so others can pause in time. Do not include passwords, OTPs or personal details.">
      <form className="card glass" style={{ maxWidth: 720 }} onSubmit={submit} noValidate>
        {err.msg && <div className="form-err" role="alert">{err.msg}</div>}

        <div className="field">
          <label>What are you reporting?</label>
          <div className="type-grid">
            {TYPE_OPTS.map(([k, l]) => <button type="button" key={k} className={`type-opt ${f.type === k ? 'on' : ''}`} onClick={() => set('type', k)}>{l}</button>)}
          </div>
        </div>

        <div className={`field ${err.field === 'target' ? 'err' : ''}`}>
          <label htmlFor="target">Link, number, ID or details</label>
          <input id="target" className="input" value={f.target} onChange={(e) => set('target', e.target.value)} placeholder={PH[f.type]} maxLength={300} autoComplete="off" />
        </div>

        <div className="field">
          <label htmlFor="cat">Category</label>
          <select id="cat" className="input" value={f.category} onChange={(e) => set('category', e.target.value)}>
            {CAT_OPTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>

        <div className={`field ${err.field === 'description' ? 'err' : ''}`}>
          <label htmlFor="desc">What happened?</label>
          <textarea id="desc" className="input" rows={5} maxLength={1000} value={f.description} onChange={(e) => set('description', e.target.value)}
            placeholder="How were you contacted, what did they ask for, what felt wrong?" style={{ resize: 'vertical' }} />
          <span className="counter">{f.description.length}/1000</span>
        </div>

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? <Loader2 size={18} className="spin" /> : 'Submit report'}
        </button>
      </form>
    </PageShell>
  );
}