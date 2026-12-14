import PageShell from '../components/PageShell';
import { Link } from 'react-router-dom';

const POSTS = [
  { id: 'phishing', tag: 'Phishing', t: 'How to identify phishing links', p: 'Phishing links imitate trusted sites to steal logins or payments.',
    signs: ['Domain is slightly misspelled or has extra words (bank-verify-login)', 'Urgent threats: account blocked, last warning', 'Shortened or unexpected links', 'Asks for password, PIN or OTP'],
    do: ['Type the official address yourself', 'Paste the link into the URL checker', 'Never log in from a message link'] },
  { id: 'upi', tag: 'Payments', t: 'Common UPI scams', p: 'Fraudsters abuse the way UPI requests work.',
    signs: ['"Collect" requests disguised as refunds', 'Asked to enter your PIN to receive money', 'Look-alike UPI IDs or support handles', 'Pressure to pay quickly'],
    do: ['Remember: PIN is only for sending money', 'Check payee name before approving', 'Decline requests you did not expect'] },
  { id: 'jobs', tag: 'Employment', t: 'Fake job offer scams', p: 'Fake recruiters promise easy income to collect fees or data.',
    signs: ['Offer without interview', 'Registration, training or kit fees', 'Chat-only recruiters', 'Tasks that start free, then ask for deposits'],
    do: ['Verify the company on its official site', 'Never pay to get a job', 'Check the recruiter email domain'] },
  { id: 'qr', tag: 'QR codes', t: 'QR code fraud', p: 'A QR code can hide a malicious link or a payment request.',
    signs: ['Sticker placed over an existing QR', 'Told to scan a QR to receive money', 'Unexpected QR in messages or emails'],
    do: ['Preview the link before opening', 'Check the payee name before paying', 'Use the QR checker'] },
  { id: 'otp', tag: 'Impersonation', t: 'OTP and impersonation scams', p: 'Callers pose as banks, officials or support to extract codes.',
    signs: ['Caller creates fear or urgency', 'Asks for OTP, PIN, CVV or screen sharing', 'Claims you are under investigation and must pay', 'Insists you stay on the line'],
    do: ['Hang up and call the official number', 'Never share OTPs with anyone', 'Report the number'] },
];

export default function AwarenessPage() {
  return (
    <PageShell eyebrow="Scam awareness" title="Know the playbook." intro="Scams repeat patterns. Recognise the pattern and you can stop it.">
      {POSTS.map((a) => (
        <article key={a.id} id={a.id} className="art">
          <div><span className="tag">{a.tag}</span><h2>{a.t}</h2></div>
          <div>
            <p>{a.p}</p>
            <h4>Warning signs</h4><ul>{a.signs.map((s) => <li key={s}>{s}</li>)}</ul>
            <h4>What to do</h4><ul>{a.do.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </article>
      ))}
      <p className="fine">Already affected? Visit the <Link to="/help" style={{ color: 'var(--cyan)' }}>Help Centre</Link>.</p>
    </PageShell>
  );
}