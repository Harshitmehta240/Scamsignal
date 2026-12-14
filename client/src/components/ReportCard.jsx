import { Link } from 'react-router-dom';
import { Globe, PhoneCall, QrCode, Wallet, HelpCircle, ThumbsUp, MessageSquare } from 'lucide-react';
import { CAT_OPTS, label, STATUS_TONE, timeAgo } from '../utils/reportMeta';

const ICONS = { url: Globe, phone: PhoneCall, qr: QrCode, upi: Wallet, other: HelpCircle };

export default function ReportCard({ r, onVote, full = false }) {
  const Icon = ICONS[r.type] || HelpCircle;
  const canVote = !r.mine && r.status === 'Approved';
  return (
    <article className={`rep ${full ? '' : 'clamp'}`}>
      <div className="rep-top">
        <span className="hist-ic" style={{ width: 36, height: 36 }}><Icon size={17} /></span>
        <span className="rep-target">{r.target}</span>
        <span className="pill cat">{label(CAT_OPTS, r.category)}</span>
        {r.status !== 'Approved' && <span className="pill" style={{ '--c': STATUS_TONE[r.status] }}>{r.status}</span>}
      </div>

      {full ? <p>{r.description}</p> : <Link to={`/community/${r.id}`}><p>{r.description}</p></Link>}

      <div className="rep-foot">
        <span>
          by {r.author ? <Link to={`/u/${r.author.username}`}>@{r.author.username}</Link> : 'unknown'} · {timeAgo(r.createdAt)}
        </span>
        <div className="rep-actions">
          <Link to={`/community/${r.id}`} className="vote-btn"><MessageSquare size={14} /> {r.commentCount}</Link>
          <button
            className={`vote-btn ${r.voted ? 'on' : ''}`}
            onClick={() => onVote?.(r.id)}
            disabled={!canVote}
            title={r.mine ? 'You cannot vote on your own report' : r.status !== 'Approved' ? 'Voting opens once approved' : 'Mark as helpful'}
          >
            <ThumbsUp size={14} /> {r.helpful}
          </button>
        </div>
      </div>
    </article>
  );
}