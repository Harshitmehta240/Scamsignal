import { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import ReportCard from '../components/ReportCard';
import api, { errMsg } from '../utils/api';
import '../styles/auth.css';
import '../styles/account.css';
import '../styles/commpage.css';

export default function ModeratePage() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/mod/queue').then((r) => setItems(r.data.items)).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false));
  }, []);

  const act = async (id, status) => {
    try { await api.patch(`/reports/mod/${id}`, { status }); setItems((l) => l.filter((x) => x.id !== id)); }
    catch (e) { setErr(errMsg(e)); }
  };

  return (
    <PageShell eyebrow="Moderation" title="Pending reports" intro="Approve genuine reports, reject spam, or mark unclear ones as disputed.">
      {err && <div className="form-err">{err}</div>}
      <div className="feed">
        {items.map((r) => (
          <div key={r.id} style={{ display: 'grid', gap: 10 }}>
            <ReportCard r={r} full />
            <div className="mod-actions">
              <button className="btn btn-primary" onClick={() => act(r.id, 'Approved')}>Approve</button>
              <button className="btn btn-ghost" onClick={() => act(r.id, 'Disputed')}>Dispute</button>
              <button className="btn btn-ghost" onClick={() => act(r.id, 'Rejected')}>Reject</button>
            </div>
          </div>
        ))}
      </div>
      {!loading && items.length === 0 && !err && <div className="empty"><p>Queue is empty.</p></div>}
    </PageShell>
  );
}