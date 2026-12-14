import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { AlertTriangle, Radar as RadarIcon, Users, ScanLine, Search } from 'lucide-react';

const SAMPLES = [
  { type: 'URL', value: 'https://secure-login.bank-verify.example/kyc' },
  { type: 'PHONE', value: '+91 9XXXX XXXXX' },
  { type: 'UPI', value: 'refund.desk@examplebank' },
  { type: 'QR', value: 'upi://pay?pa=prize.claim@example' },
];

const NODES = [
  { x: 82, y: 92 }, { x: 272, y: 68 }, { x: 304, y: 214 },
  { x: 212, y: 290 }, { x: 68, y: 244 }, { x: 128, y: 156 },
];

export default function ThreatConsole() {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [chars, setChars] = useState(reduce ? SAMPLES[0].value.length : 0);
  const sample = SAMPLES[idx];

  useEffect(() => {
    if (reduce) return undefined;
    const done = chars >= sample.value.length;
    const t = setTimeout(
      () => {
        if (!done) setChars((c) => c + 1);
        else { setIdx((i) => (i + 1) % SAMPLES.length); setChars(0); }
      },
      done ? 2400 : 42
    );
    return () => clearTimeout(t);
  }, [chars, sample, reduce]);

  return (
    <div className="console-wrap">
      <div className="chip chip-1"><AlertTriangle size={15} /><span>Lookalike domain pattern</span></div>
      <div className="chip chip-2"><RadarIcon size={15} /><span>Redirect chain traced</span></div>
      <div className="chip chip-3"><Users size={15} /><span>Community signal</span></div>

      <div className="console" role="img" aria-label="Illustration of the ScamSignal scanning console">
        <div className="console-bar">
          <div className="dots"><i /><i /><i /></div>
          <span>SIGNAL.CONSOLE</span>
          <span className="live">LIVE</span>
        </div>

        <div className="radar">
          <svg viewBox="0 0 360 360" fill="none">
            <defs>
              <linearGradient id="ss-sweep" x1="180" y1="30" x2="262" y2="52" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#c6ff3d" stopOpacity="0" />
                <stop offset="1" stopColor="#c6ff3d" stopOpacity="0.5" />
              </linearGradient>
              <radialGradient id="ss-core" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="#c6ff3d" stopOpacity="0.9" />
                <stop offset="1" stopColor="#c6ff3d" stopOpacity="0" />
              </radialGradient>
            </defs>

            {[40, 85, 130, 170].map((r) => (
              <circle key={r} cx="180" cy="180" r={r} stroke="rgba(255,255,255,0.09)" strokeDasharray={r === 170 ? '0' : '2 5'} />
            ))}
            <path d="M180 8v344M8 180h344" stroke="rgba(255,255,255,0.07)" />
            <path d="M58 58l244 244M302 58 58 302" stroke="rgba(255,255,255,0.035)" />

            {NODES.map((n, i) => (
              <line key={`l${i}`} className="link-line" x1="180" y1="180" x2={n.x} y2={n.y}
                stroke={i % 2 ? 'rgba(79,227,255,0.45)' : 'rgba(198,255,61,0.4)'} strokeWidth="1" />
            ))}
            <path d="M82 92 128 156 212 290M272 68 304 214 212 290M68 244 128 156" stroke="rgba(255,255,255,0.1)" />

            <g className="radar-sweep">
              <path d="M180 180 L180 10 A170 170 0 0 1 327 95 Z" fill="url(#ss-sweep)" />
              <line x1="180" y1="180" x2="327" y2="95" stroke="#c6ff3d" strokeWidth="1.5" opacity="0.9" />
            </g>

            {NODES.map((n, i) => (
              <g key={i}>
                <circle className="node-pulse" cx={n.x} cy={n.y} r="9" fill={i % 2 ? 'rgba(79,227,255,0.18)' : 'rgba(255,93,93,0.2)'}
                  style={{ animationDelay: `${i * 0.4}s` }} />
                <circle cx={n.x} cy={n.y} r="3.5" fill={i % 2 ? '#4fe3ff' : '#ff5d5d'} />
              </g>
            ))}

            <circle cx="180" cy="180" r="34" fill="url(#ss-core)" opacity="0.5" />
            <circle cx="180" cy="180" r="16" fill="#0a0c0e" stroke="#c6ff3d" strokeWidth="1.5" />
            <path d="M174 180h12M180 174v12" stroke="#c6ff3d" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>

        <div className="scan-field">
          <div className="scan-row">
            <span className="scan-type">{sample.type}</span>
            <span className="scan-text">{sample.value.slice(0, chars)}<i className="caret" /></span>
            <span className="scan-go"><Search size={16} /></span>
          </div>
          <div className="progress"><i /></div>
        </div>

        <div className="signals">
          <div className="signal warn">Link analysis<b>Flags raised</b></div>
          <div className="signal info">Reputation<b>Cross-checking</b></div>
          <div className="signal">Community<b>Reports linked</b></div>
        </div>
        <p className="illus"><ScanLine size={10} style={{ verticalAlign: -1 }} /> Illustrative preview</p>
      </div>
    </div>
  );
}