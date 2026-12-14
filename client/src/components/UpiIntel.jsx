import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ShieldAlert, ShieldQuestion, Users } from 'lucide-react';
import { CAT_OPTS, label, timeAgo } from '../utils/reportMeta';
import '../styles/upi-intel.css';

const TONE = {
  HIGH_RISK: { cls: 'lv-high', Icon: ShieldAlert },
  SUSPICIOUS: { cls: 'lv-medium', Icon: ShieldQuestion },
  NO_KNOWN_REPORTS: { cls: 'upi-neutral', Icon: Users },
  UNABLE_TO_VERIFY: { cls: 'upi-unknown', Icon: ShieldQuestion },
};

const SOURCE_STATUS = {
  available: 'Checked',
  not_configured: 'Not enabled',
  not_available: 'No public API · not queried',
  unavailable: 'Temporarily unavailable',
};

const SOURCE_KIND = {
  reputation: 'Scam reputation',
  validation: 'Account validation only',
};

export function UpiChecking() {
  return (
    <div className="upi-intel upi-checking" role="status" aria-live="polite">
      <Loader2 size={20} className="upi-spin" />
      <span>Checking this UPI ID against ScamSignal community reports…</span>
    </div>
  );
}

export default function UpiIntel({ r }) {
  const d = r.upi;
  const c = d.community || {};
  const tone = TONE[d.classification] || TONE.UNABLE_TO_VERIFY;
  const Icon = tone.Icon;
  const communityOk = c.status === 'available';
  const sources = d.externalSources || [];
  const anyExternalChecked = sources.some((s) => s.status === 'available');
  const shown = (c.reports || []).length;

  return (
    <motion.div className="result upi-intel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className={`verdict ${tone.cls}`}>
        <Icon size={30} />
        <div>
          <b>{d.label}</b>
          <small>Based on ScamSignal community reports. Not a guarantee either way.</small>
        </div>
      </div>

      <p className="upi-message">{d.message}</p>

      <dl className="detail">
        <dt>UPI ID checked</dt><dd>{d.upiId}</dd>
        <dt>Format</dt><dd>{d.formatValid ? 'Valid structure (does not prove the account exists)' : 'Invalid'}</dd>
        <dt>Provider handle</dt><dd>{d.handle}</dd>
        <dt>Approved community reports</dt><dd>{communityOk ? c.reportCount : 'Unavailable'}</dd>
      </dl>

      <h4 className="upi-h">Why this result</h4>
      <div className="sigs">
        {(d.signals || []).map((s, i) => (
          <div key={i} className={`sig ${s.level}`}><div><b>{s.title}</b><span>{s.text}</span></div></div>
        ))}
      </div>

      <h4 className="upi-h">Community reports</h4>
      {!communityOk && (
        <div className="upi-panel">
          <p className="upi-muted">The community report lookup was unavailable, so no report data can be shown.</p>
        </div>
      )}
      {communityOk && c.reportCount === 0 && (
        <div className="upi-panel">
          <p className="upi-muted">No approved reports match this UPI ID. That does not mean it is safe. Seen something? <Link to="/report">Report it</Link>.</p>
        </div>
      )}
      {communityOk && c.reportCount > 0 && (
        <div className="upi-panel">
          <div className="upi-chips">
            {c.categories.map((x) => (
              <span key={x.category} className="upi-chip">{label(CAT_OPTS, x.category)} · {x.count}</span>
            ))}
          </div>
          <ul className="upi-reports">
            {c.reports.map((rep) => (
              <li key={rep.id}>
                <div className="upi-rep-top">
                  <b>{label(CAT_OPTS, rep.category)}</b>
                  <span>{timeAgo(rep.createdAt)}</span>
                </div>
                <p>{rep.excerpt}</p>
                <div className="upi-rep-foot">
                  <span>{rep.helpful} found helpful · {rep.commentCount} {rep.commentCount === 1 ? 'comment' : 'comments'}</span>
                  <Link to={`/community/${rep.id}`}>Open report</Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="upi-muted">
            {c.reportCount > shown ? `Showing ${shown} of ${c.reportCount} approved reports. ` : ''}
            Reports are allegations submitted by ScamSignal users and approved by moderators. They are not proof.{' '}
            <Link to={`/community?q=${encodeURIComponent(d.upiId)}`}>Browse all matching reports</Link>
          </p>
        </div>
      )}

      <h4 className="upi-h">External intelligence sources</h4>
      <div className="upi-panel">
        <ul className="upi-sources">
          {sources.map((s) => (
            <li key={s.id}>
              <div className="upi-src-top">
                <b>{s.name}</b>
                <span className={`upi-badge ${s.status}`}>{SOURCE_STATUS[s.status] || s.status}</span>
              </div>
              <span className="upi-src-kind">{SOURCE_KIND[s.kind] || s.kind}</span>
              {s.note && <p>{s.note}</p>}
              {(s.findings || []).map((f, i) => <p key={i}>{f}</p>)}
            </li>
          ))}
        </ul>
        {!anyExternalChecked && (
          <p className="upi-muted">No external source was checked for this result. Only ScamSignal community reports were used.</p>
        )}
      </div>

      <p className="fine">
        If you already paid or shared a code, see the <Link to="/help" style={{ color: 'var(--cyan)' }}>Help Centre</Link>.
      </p>
    </motion.div>
  );
}