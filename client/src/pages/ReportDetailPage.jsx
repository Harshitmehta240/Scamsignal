import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ThumbsUp, Trash2, Loader2, Award } from 'lucide-react';
import PageShell from '../components/PageShell';
import ReportCard from '../components/ReportCard';
import { useAuth } from '../context/AuthContext';
import api, { errMsg } from '../utils/api';
import { timeAgo } from '../utils/reportMeta';
import { BADGES } from '../utils/badges';
import '../styles/auth.css';
import '../styles/account.css';
import '../styles/commpage.css';

export default function ReportDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [badgeNote, setBadgeNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get(`/reports/${id}`), api.get(`/reports/${id}/comments`)])
      .then(([r, c]) => { setReport(r.data.report); setComments(c.data.comments); })
      .catch((e) => setErr(errMsg(e)))
      .finally(() => setLoading(false));
  }, [id, user?.id]);

  const needLogin = () => navigate('/login', { state: { from: `/community/${id}` } });

  const voteReport = async () => {
    if (!user) return needLogin();
    try { const { data } = await api.post(`/reports/${id}/vote`); setReport((r) => ({ ...r, helpful: data.helpful, voted: data.voted })); }
    catch (e) { setErr(errMsg(e)); }
  };

  const voteComment = async (cid) => {
    if (!user) return needLogin();
    try {
      const { data } = await api.post(`/comments/${cid}/vote`);
      setComments((l) => l.map((c) => (c.id === cid ? { ...c, helpful: data.helpful, voted: data.voted } : c)));
    } catch (e) { setErr(errMsg(e)); }
  };

  const post = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const { data } = await api.post(`/reports/${id}/comments`, { body });
      setComments((l) => [...l, data.comment]);
      setReport((r) => ({ ...r, commentCount: r.commentCount + 1 }));
      setBody('');
      if (data.newBadges?.length) setBadgeNote(data.newBadges.map((b) => BADGES.find((x) => x.id === b)?.name).join(', '));
    } catch (ex) { setErr(errMsg(ex)); }
    finally { setBusy(false); }
  };

  const delComment = async (cid) => {
    try {
      await api.delete(`/comments/${cid}`);
      setComments((l) => l.filter((c) => c.id !== cid));
      setReport((r) => ({ ...r, commentCount: Math.max(0, r.commentCount - 1) }));
    } catch (e) { setErr(errMsg(e)); }
  };

  const delReport = async () => {
    if (!window.confirm('Delete this report and its comments?')) return;
    try { await api.delete(`/reports/${id}`); navigate('/community'); } catch (e) { setErr(errMsg(e)); }
  };

  const isMod = user?.role === 'moderator';

  return (
    <PageShell>
      <Link to="/community" className="nav-signin" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: 0, marginBottom: 20 }}><ArrowLeft size={16} /> Community</Link>

      {loading && <p className="fine" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Loader2 size={14} className="spin" /> Loading…</p>}
      {err && <div className="form-err">{err}</div>}

      {report && (
        <div style={{ maxWidth: 820 }}>
          <ReportCard r={report} onVote={voteReport} full />
          {(report.mine || isMod) && (
            <button className="chip-btn" style={{ marginTop: 12 }} onClick={delReport}><Trash2 size={13} style={{ verticalAlign: -2 }} /> Delete report</button>
          )}

          <section className="cmts">
            <h3>Comments ({report.commentCount})</h3>

            {report.status === 'Approved' ? (
              user ? (
                <form className="cmt-form" onSubmit={post}>
                  <textarea className="input" rows={3} maxLength={500} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add context that could help others. No personal details." required style={{ resize: 'vertical' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span className="counter">{body.length}/500</span>
                    <button className="btn btn-primary" type="submit" disabled={busy || !body.trim()}>{busy ? <Loader2 size={16} className="spin" /> : 'Post comment'}</button>
                  </div>
                  {badgeNote && <p className="form-msg"><Award size={14} style={{ verticalAlign: -2 }} /> Badge unlocked: {badgeNote}</p>}
                </form>
              ) : (
                <p className="fine"><Link to="/login" state={{ from: `/community/${id}` }} style={{ color: 'var(--lime)' }}>Sign in</Link> to comment.</p>
              )
            ) : (
              <p className="fine">Comments open once the report is approved.</p>
            )}

            <div style={{ marginTop: 14 }}>
              {comments.map((c) => (
                <div key={c.id} className="cmt">
                  <span className="avatar">{c.author?.name?.[0]?.toUpperCase()}</span>
                  <div>
                    <div className="cmt-head">
                      {c.author ? <Link to={`/u/${c.author.username}`}>@{c.author.username}</Link> : <span>deleted</span>}
                      <span>{timeAgo(c.createdAt)}</span>
                    </div>
                    <p>{c.body}</p>
                    <div className="cmt-act">
                      <button className={`vote-btn ${c.voted ? 'on' : ''}`} onClick={() => voteComment(c.id)} disabled={c.mine}><ThumbsUp size={13} /> {c.helpful}</button>
                      {(c.mine || isMod) && <button className="vote-btn" onClick={() => delComment(c.id)}><Trash2 size={13} /> Delete</button>}
                    </div>
                  </div>
                </div>
              ))}
              {comments.length === 0 && <p className="fine" style={{ marginTop: 14 }}>No comments yet.</p>}
            </div>
          </section>
        </div>
      )}
    </PageShell>
  );
}