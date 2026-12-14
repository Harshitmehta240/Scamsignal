import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Flag, Loader2, Trophy } from 'lucide-react';
import PageShell from '../components/PageShell';
import ReportCard from '../components/ReportCard';
import { useAuth } from '../context/AuthContext';
import api, { errMsg } from '../utils/api';
import { TYPE_OPTS, CAT_OPTS } from '../utils/reportMeta';
import { LEVELS } from '../utils/badges';
import '../styles/auth.css';
import '../styles/account.css';
import '../styles/commpage.css';

export default function CommunityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('new');
  const [mine, setMine] = useState(false);
  const [q, setQ] = useState(sp.get('q') || '');
  const [dq, setDq] = useState(sp.get('q') || '');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [board, setBoard] = useState([]);

  useEffect(() => { const t = setTimeout(() => setDq(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => { api.get('/leaderboard').then((r) => setBoard(r.data.users)).catch(() => {}); }, []);

  const load = useCallback(async (p, replace) => {
    setLoading(true); setErr('');
    try {
      const { data } = await api.get('/reports', {
        params: { page: p, type: type || undefined, category: category || undefined, sort, mine: mine ? 1 : undefined, q: dq || undefined },
      });
      setItems((prev) => (replace ? data.items : [...prev, ...data.items]));
      setPage(data.page); setPages(data.pages); setTotal(data.total);
    } catch (e) { setErr(errMsg(e)); }
    finally { setLoading(false); }
  }, [type, category, sort, mine, dq]);

  useEffect(() => { load(1, true); }, [load, user?.id]);

  const vote = async (id) => {
    if (!user) return navigate('/login', { state: { from: '/community' } });
    try {
      const { data } = await api.post(`/reports/${id}/vote`);
      setItems((l) => l.map((x) => (x.id === id ? { ...x, helpful: data.helpful, voted: data.voted } : x)));
    } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <PageShell eyebrow="Community" title="One report can help protect thousands." intro="Reports from people like you, reviewed before they appear. Read, comment and mark what helped.">
      <div className="hist-tools">
        <input className="scan-input" placeholder="Search link, number, UPI ID or keyword" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search reports" />
        <div className="chips">
          <button className={`chip-btn ${sort === 'new' ? 'on' : ''}`} onClick={() => setSort('new')}>Newest</button>
          <button className={`chip-btn ${sort === 'top' ? 'on' : ''}`} onClick={() => setSort('top')}>Most helpful</button>
          {user && <button className={`chip-btn ${mine ? 'on' : ''}`} onClick={() => setMine((m) => !m)}>My reports</button>}
        </div>
      </div>
      <div className="hist-tools" style={{ marginTop: -6 }}>
        <div className="chips">
          <button className={`chip-btn ${type === '' ? 'on' : ''}`} onClick={() => setType('')}>All types</button>
          {TYPE_OPTS.map(([k, l]) => <button key={k} className={`chip-btn ${type === k ? 'on' : ''}`} onClick={() => setType(k)}>{l}</button>)}
        </div>
        <select className="input" style={{ maxWidth: 200, padding: '9px 14px' }} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {CAT_OPTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <span className="hist-count">{total} {total === 1 ? 'report' : 'reports'}</span>
      </div>

      {err && <div className="form-err">{err}</div>}

      <div className="scan-layout">
        <div>
          <div className="feed">{items.map((r) => <ReportCard key={r.id} r={r} onVote={vote} />)}</div>

          {loading && <p className="fine" style={{ marginTop: 18, display: 'flex', gap: 8, alignItems: 'center' }}><Loader2 size={14} className="spin" /> Loading…</p>}
          {!loading && items.length === 0 && !err && (
            <div className="empty">
              <p>No reports match yet.</p>
              <Link to="/report" className="btn btn-primary"><Flag size={16} /> Be the first to report</Link>
            </div>
          )}
          {!loading && page < pages && (
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => load(page + 1, false)}>Load more</button>
            </div>
          )}
        </div>

        <aside className="side-stack">
          <div className="side-box glass">
            <h3>Seen a scam?</h3>
            <p>Your report can warn the next person. Earn points and badges for helping.</p>
            <Link to="/report" className="btn btn-primary"><Flag size={16} /> Report a scam</Link>
          </div>

          <div className="side-box glass">
            <h3>How you earn</h3>
            <ul className="rules">
              <li><span>Your report is approved</span><b>+20 pts</b></li>
              <li><span>Someone marks your post helpful</span><b>+2 pts</b></li>
            </ul>
            <ul className="rules" style={{ marginTop: 6 }}>
              {LEVELS.map((l) => <li key={l.name}><span>{l.name}</span><b>{l.min}+ pts</b></li>)}
            </ul>
          </div>

          <div className="side-box glass">
            <h3 style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Trophy size={18} color="#c6ff3d" /> Top contributors</h3>
            {board.length === 0 ? <p>No points earned yet. Be the first.</p> : (
              <ol className="lb">
                {board.map((u, i) => (
                  <li key={u.username}>
                    <span className="rank">{i + 1}</span>
                    <span className="avatar">{u.name?.[0]?.toUpperCase()}</span>
                    <Link to={`/u/${u.username}`}>@{u.username}</Link>
                    <b>{u.points}</b>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </PageShell>
  );
}