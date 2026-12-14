import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, PhoneCall, QrCode, Wallet, Search, Trash2, RotateCw, Loader2 } from 'lucide-react';
import PageShell from '../components/PageShell';
import api, { errMsg } from '../utils/api';
import { LABELS } from '../utils/analyze';
import '../styles/account.css';

const ICONS = { url: Globe, phone: PhoneCall, qr: QrCode, upi: Wallet };
const FILTERS = [['', 'All'], ['url', 'URL'], ['phone', 'Phone'], ['qr', 'QR'], ['upi', 'UPI']];

// New-style UPI checks save a "No approved community reports…" signal. Show them as
// "No Known Reports" instead of the generic "No Major Warning Signs" so history
// never sounds like a safety claim. Older saved scans keep their original label.
const historyLabel = (s) =>
  s.type === 'upi' && s.level === 'low' && (s.signals || []).some((x) => String(x.title || '').startsWith('No approved community reports'))
    ? 'No Known Reports'
    : LABELS[s.level];

const rescanHref = (s) => {
  if (s.type === 'qr') return /^https?:\/\//i.test(s.input) ? `/scan/url?q=${encodeURIComponent(s.input)}` : null;
  return `/scan/${s.type}?q=${encodeURIComponent(s.input)}`;
};

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => { const t = setTimeout(() => setDq(q.trim()), 300); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async (p, replace) => {
    setLoading(true); setErr('');
    try {
      const { data } = await api.get('/scans', { params: { page: p, type: type || undefined, q: dq || undefined } });
      setItems((prev) => (replace ? data.items : [...prev, ...data.items]));
      setPage(data.page); setPages(data.pages); setTotal(data.total);
    } catch (e) { setErr(errMsg(e)); }
    finally { setLoading(false); }
  }, [type, dq]);

  useEffect(() => { load(1, true); }, [load]);

  const remove = async (id) => {
    try { await api.delete(`/scans/${id}`); setItems((l) => l.filter((x) => x._id !== id)); setTotal((t) => t - 1); }
    catch (e) { setErr(errMsg(e)); }
  };
  const clearAll = async () => {
    if (!window.confirm('Delete your entire scan history? This cannot be undone.')) return;
    try { await api.delete('/scans'); setItems([]); setTotal(0); setPages(1); } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <PageShell eyebrow="Your account" title="Scan history" intro="Every check you saved. Only you can see this.">
      <div className="hist-tools">
        <input className="scan-input" placeholder="Search your history" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search history" />
        <div className="chips">
          {FILTERS.map(([k, l]) => <button key={l} className={`chip-btn ${type === k ? 'on' : ''}`} onClick={() => setType(k)}>{l}</button>)}
        </div>
        <span className="hist-count">{total} {total === 1 ? 'check' : 'checks'}</span>
        {total > 0 && <button className="chip-btn" onClick={clearAll}><Trash2 size={13} style={{ verticalAlign: -2 }} /> Clear all</button>}
      </div>

      {err && <div className="form-err">{err}</div>}

      <div className="hist-list">
        {items.map((s) => {
          const Icon = ICONS[s.type] || Search;
          const href = rescanHref(s);
          const flags = (s.signals || []).filter((x) => ['high', 'medium', 'low'].includes(x.level)).slice(0, 2).map((x) => x.title);
          return (
            <div key={s._id} className="hist-row">
              <span className="hist-ic"><Icon size={20} /></span>
              <div className="hist-main">
                <div className="hist-in" title={s.input}>{s.input}</div>
                <div className="hist-meta">
                  <span className={`pill ${s.level}`}>{historyLabel(s)}</span>
                  <span>{new Date(s.createdAt).toLocaleString()}</span>
                  {flags.length > 0 && <span>{flags.join(' · ')}</span>}
                </div>
              </div>
              <div className="hist-act">
                {href && <Link to={href} className="icon-btn" title="Check again" aria-label="Check again"><RotateCw size={16} /></Link>}
                <button className="icon-btn del" onClick={() => remove(s._id)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
              </div>
            </div>
          );
        })}
      </div>

      {loading && <p className="fine" style={{ marginTop: 18, display: 'flex', gap: 8, alignItems: 'center' }}><Loader2 size={14} className="spin" /> Loading…</p>}

      {!loading && items.length === 0 && !err && (
        <div className="empty">
          <p>{dq || type ? 'No matches for that filter.' : 'No saved checks yet.'}</p>
          <Link to="/scan/url" className="btn btn-primary">Run a check</Link>
        </div>
      )}

      {!loading && page < pages && (
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button className="btn btn-ghost" onClick={() => load(page + 1, false)}>Load more</button>
        </div>
      )}
    </PageShell>
  );
}