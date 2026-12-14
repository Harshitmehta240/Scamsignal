import { ArrowUpRight } from 'lucide-react';
import A from './SmartLink';
import Reveal from './Reveal';
import '../styles/awareness.css';

const PhishArt = () => (
  <svg viewBox="0 0 300 200" fill="none" aria-hidden="true">
    <rect x="20" y="30" width="260" height="150" rx="14" fill="rgba(0,0,0,0.5)" className="soft" strokeWidth="1.2" />
    <path d="M20 60h260" className="soft" strokeWidth="1.2" />
    <circle cx="38" cy="45" r="4" className="tone-f" /><circle cx="52" cy="45" r="4" fill="rgba(255,255,255,0.2)" /><circle cx="66" cy="45" r="4" fill="rgba(255,255,255,0.2)" />
    <rect x="90" y="38" width="170" height="14" rx="7" fill="rgba(255,255,255,0.07)" />
    <rect x="40" y="82" width="120" height="10" rx="5" fill="rgba(255,255,255,0.12)" />
    <rect x="40" y="104" width="180" height="10" rx="5" fill="rgba(255,255,255,0.07)" />
    <rect x="40" y="132" width="86" height="28" rx="14" className="tone-s" strokeWidth="1.5" />
    <g className="hook">
      <path d="M232 0v70" className="tone-s" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M232 70c0 18 -22 18 -22 2" className="tone-s" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </g>
    <circle className="blink tone-f" cx="232" cy="12" r="4" />
  </svg>
);

const UpiArt = () => (
  <svg viewBox="0 0 220 150" fill="none" aria-hidden="true">
    <rect x="30" y="20" width="160" height="110" rx="16" fill="rgba(0,0,0,0.5)" className="soft" strokeWidth="1.2" />
    <text x="110" y="82" textAnchor="middle" fontSize="44" fontWeight="700" className="tone-f" fontFamily="Space Grotesk, sans-serif">₹</text>
    <path d="M50 108h60" className="soft" strokeWidth="3" strokeLinecap="round" />
    <path d="M150 34l16 0m0 0-6-6m6 6-6 6" className="tone-s" strokeWidth="2" strokeLinecap="round" />
    <circle className="blink tone-s" cx="176" cy="110" r="10" strokeWidth="1.5" />
  </svg>
);

const JobArt = () => (
  <svg viewBox="0 0 200 150" fill="none" aria-hidden="true">
    <rect x="30" y="50" width="140" height="80" rx="12" fill="rgba(0,0,0,0.5)" className="tone-s" strokeWidth="1.8" />
    <path d="M78 50V36a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8v14" className="tone-s" strokeWidth="1.8" />
    <path d="M30 88h140" className="soft" strokeWidth="1.2" />
    <rect x="92" y="82" width="16" height="14" rx="3" className="tone-f" />
    <g className="blink"><path d="M168 22l14 24h-28z" className="tone-s" strokeWidth="1.8" strokeLinejoin="round" fill="rgba(0,0,0,0.6)" /><path d="M168 32v7M168 43v.5" className="tone-s" strokeWidth="2" strokeLinecap="round" /></g>
  </svg>
);

const QrArt = () => (
  <svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
    {[[20,20],[100,20],[20,100]].map(([x, y]) => (
      <g key={x + '-' + y}><rect x={x} y={y} width="40" height="40" rx="6" className="tone-s" strokeWidth="3" /><rect x={x + 12} y={y + 12} width="16" height="16" rx="3" className="tone-f" /></g>
    ))}
    {[[76,24],[88,48],[76,72],[100,76],[124,88],[100,100],[124,124],[76,124],[88,100],[52,76]].map(([x, y]) => (
      <rect key={x + '' + y} x={x} y={y} width="12" height="12" rx="2" fill="rgba(255,255,255,0.45)" />
    ))}
    <path d="M10 80h140" className="tone-s blink" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const OtpArt = () => (
  <svg viewBox="0 0 220 150" fill="none" aria-hidden="true">
    <path d="M30 24h130a12 12 0 0 1 12 12v50a12 12 0 0 1-12 12H88l-24 22V98H30a12 12 0 0 1-12-12V36a12 12 0 0 1 12-12Z" fill="rgba(0,0,0,0.5)" className="tone-s" strokeWidth="1.8" />
    {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={48 + i * 20} cy="62" r="5.5" className="tone-f blink" style={{ animationDelay: `${i * 0.2}s` }} />)}
    <path d="M52 84h64" className="soft" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const POSTS = [
  { slug: 'phishing', cls: 'aw-1', art: <PhishArt />, tag: 'Phishing', title: 'How to identify phishing links', text: 'Lookalike domains, urgent wording and hidden redirects: the signs worth pausing on before you click.' },
  { slug: 'upi', cls: 'aw-2', art: <UpiArt />, tag: 'Payments', title: 'Common UPI scams', text: 'Fake collect requests, refund tricks and look-alike handles explained.' },
  { slug: 'jobs', cls: 'aw-3', art: <JobArt />, tag: 'Employment', title: 'Fake job offer scams', text: 'Why upfront fees and instant offers should raise questions.' },
  { slug: 'qr', cls: 'aw-4', art: <QrArt />, tag: 'QR codes', title: 'QR code fraud', text: 'A code can hide a link or a payment request. Learn what to inspect first.' },
  { slug: 'otp', cls: 'aw-5', art: <OtpArt />, tag: 'Impersonation', title: 'OTP and impersonation scams', text: 'Why no genuine service needs your OTP, and how callers apply pressure.' },
];

export default function ScamAwareness() {
  return (
    <section id="awareness" className="section">
      <div className="container">
        <div className="aw-head">
          <Reveal>
            <span className="eyebrow">Scam awareness</span>
            <h2>Know the <span className="text-lime">playbook.</span></h2>
          </Reveal>
          <Reveal delay={0.1}><p>Scams repeat patterns. Recognise the pattern and you can stop it.</p></Reveal>
        </div>

        <div className="aw-grid">
          {POSTS.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 0.08} className={`aw-card ${p.cls}`} y={40}>
              <A href={`/awareness#${p.slug}`} style={{ display: 'contents' }}>
                <div className="aw-art">{p.art}</div>
                <div className="aw-body">
                  <span className="aw-tag">{p.tag}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <span className="aw-more">Read guide <ArrowUpRight size={16} /></span>
                </div>
              </A>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}