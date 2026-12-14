import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award } from 'lucide-react';
import PageShell from '../components/PageShell';
import api, { errMsg } from '../utils/api';
import { BADGES, levelFor } from '../utils/badges';
import { CAT_OPTS, label, timeAgo } from '../utils/reportMeta';
import '../styles/auth.css';
import '../styles/account.css';
import '../styles/commpage.css';

export default function PublicProfilePage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    setData(null); setErr('');
    api.get(`/users/${username}`).then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, [username]);

  if (err) return <PageShell><div className="empty"><p>{err}</p><Link to="/community" className="btn btn-ghost">Back to community</Link></div></PageShell>;
  if (!data) return <PageShell><p className="fine">Loading…</p></PageShell>;

  const p = data.profile;
  const lv = levelFor(p.points);
  const earned = BADGES.filter((b) => p.badges.includes(b.id));

  return (
    <PageShell>
      <div className="acct-grid">
        <div className="card glass">
          <div className="me">
            <span className="avatar">{p.name?.[0]?.toUpperCase()}</span>
            <div><h2>{p.name}</h2><small>@{p.username}</small></div>
          </div>
          {p.bio && <p style={{ marginTop: 14, color: 'var(--muted)', fontSize: 14 }}>{p.bio}</p>}
          <div className="lvl">
            <div className="lvl-top"><b>{lv.cur.name}</b><span>{p.points} pts</span></div>
            <div className="bar"><i style={{ width: `${lv.pct}%` }} /></div>
          </div>
          <div className="stats">
            <div className="stat"><b>{p.approvedReports}</b><span>Approved reports</span></div>
            <div className="stat"><b>{p.helpfulReceived}</b><span>Helpful votes</span></div>
            <div className="stat"><b>{new Date(p.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</b><span>Member since</span></div>
          </div>
        </div>

        <div className="stack-col">
          <div className="card glass">
            <h3>Badges</h3>
            {earned.length === 0 ? <p className="fine">No badges yet.</p> : (
              <div className="badges">
                {earned.map((b) => <div key={b.id} className="badge got"><Award size={20} /><b>{b.name}</b><span>{b.desc}</span></div>)}
              </div>
            )}
          </div>
          <div className="card glass">
            <h3>Recent reports</h3>
            {data.reports.length === 0 ? <p className="fine">No approved reports yet.</p> : (
              <div className="feed">
                {data.reports.map((r) => (
                  <Link key={r.id} to={`/community/${r.id}`} className="rep">
                    <span className="rep-target">{r.target}</span>
                    <span className="rep-foot"><span>{label(CAT_OPTS, r.category)} · {timeAgo(r.createdAt)}</span><span>{r.helpful} helpful</span></span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}