
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Globe, PhoneCall, QrCode, Wallet, Lock, Check } from 'lucide-react';
import Reveal from './Reveal';
import '../styles/features.css';

// Deterministic pseudo-QR pattern (decorative)
const N = 21;

const CELLS = (() => {
  let s = 11;

  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

  const inFinder = (x, y) =>
    (x < 8 && y < 8) ||
    (x > N - 9 && y < 8) ||
    (x < 8 && y > N - 9);

  const out = [];

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (!inFinder(x, y) && rnd() > 0.5) {
        out.push([x, y]);
      }
    }
  }

  return out;
})();

function Finder({ x, y }) {
  const c = 8;

  return (
    <g>
      <rect
        className="qc"
        x={x * c + 1}
        y={y * c + 1}
        width={7 * c - 2}
        height={7 * c - 2}
        rx="6"
        fill="none"
        stroke="#f4f6f3"
        strokeWidth="4"
      />

      <rect
        className="qc"
        x={(x + 2) * c}
        y={(y + 2) * c}
        width={3 * c}
        height={3 * c}
        rx="3"
        fill="#f4f6f3"
      />
    </g>
  );
}

function QRArt() {
  return (
    <div className="q-visual" aria-hidden="true">
      <svg viewBox={`0 0 ${N * 8} ${N * 8}`}>
        <Finder x={0} y={0} />
        <Finder x={N - 7} y={0} />
        <Finder x={0} y={N - 7} />

        {CELLS.map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            className="qc"
            x={x * 8 + 0.8}
            y={y * 8 + 0.8}
            width="6.4"
            height="6.4"
            rx="1.6"
            fill="#f4f6f3"
            opacity="0.85"
          />
        ))}
      </svg>

      <span className="q-corner tl" />
      <span className="q-corner tr" />
      <span className="q-corner bl" />
      <span className="q-corner br" />
      <span className="q-beam" />
    </div>
  );
}

function Card({ className, children, delay = 0, to, label }) {
  const reduce = useReducedMotion();

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();

    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <motion.article
      className={`feature ${className}`}
      onMouseMove={onMove}
      initial={reduce ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.9,
        delay,
        ease: [0.22, 1, 0.36, 1]
      }}
    >
      {children}

      {to && (
        <Link
          to={to}
          className="f-cover"
          aria-label={label}
        />
      )}
    </motion.article>
  );
}

function Meta({ icon: Icon, idx, title, text }) {
  return (
    <div className="f-meta">
      <div className="f-icon">
        <Icon size={22} />
      </div>

      <span className="f-idx">{idx}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export default function Features() {
  return (
    <section id="features" className="section">
      <div className="container">

        <div className="features-head">
          <Reveal>
            <span className="eyebrow">Capabilities</span>
            <h2>
              What can you <span className="text-lime">check?</span>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p>
              Four kinds of suspicious content, one place to investigate them.
              Each check explains what it found and why it matters.
            </p>
          </Reveal>
        </div>

        <div className="bento">

          {/* URL Card */}
          {/* URL Card - Clickable */}
<Card
  className="f-url"
  to="/scan/url"
  label="Open URL Intelligence Checker"
>
            <div className="u-browser" aria-hidden="true">
              <span className="u-beam" />

              <div className="u-bar">
                <Lock size={14} />
                <span className="u-url">
                  https://<b>paypa1</b>-secure-login.example/verify
                </span>
              </div>

              <div className="u-flags">
                <div className="u-flag">
                  <i />
                  Lookalike characters in domain
                </div>

                <div className="u-flag a">
                  <i />
                  Urgent credential request pattern
                </div>

                <div className="u-flag c">
                  <i />
                  Redirect behaviour inspected
                </div>
              </div>
            </div>

            <Meta
              icon={Globe}
              idx="01 — URL"
              title="URL Intelligence"
              text="Investigate suspicious links, phishing indicators and potentially dangerous websites."
            />
          </Card>

          {/* Phone Card */}
         {/* Phone Card - Clickable */}
<Card
  className="f-phone"
  delay={0.1}
  to="/scan/phone"
  label="Open Phone Number Checker"
>
            <div className="p-visual" aria-hidden="true">
              <span className="p-ring" />
              <span className="p-ring" />
              <span className="p-ring" />

              <div className="p-core">
                <div className="handset">
                  <PhoneCall size={24} />
                </div>

                <div className="p-num">
                  +91 ••••• •••••
                </div>
              </div>
            </div>

            <Meta
              icon={PhoneCall}
              idx="02 — Phone"
              title="Phone Number Intelligence"
              text="Check available community scam reports and suspicious number information."
            />
          </Card>

          
{/* QR Card - Clickable */}
<Card
  className="f-qr"
  to="/scan/qr"
  label="Open QR Code Analysis"
>
  <QRArt />

  <Meta
    icon={QrCode}
    idx="03 — QR"
    title="QR Code Analysis"
    text="Decode QR codes and inspect their embedded links or payment details."
  />
</Card>

          {/* UPI Card - Clickable */}
          <Card
            className="f-upi"
            delay={0.1}
            to="/upi"
            label="Open UPI checker"
          >
            <div className="upi-visual" aria-hidden="true">
              <div className="upi-id">
                <div className="parts">
                  <span className="h">name</span>
                  <span className="at">@</span>
                  <span className="pr">provider</span>
                </div>

                <small>
                  <span>Handle</span>
                  <span>Provider</span>
                </small>
              </div>

              <div className="upi-checks">
                {['Format valid', 'Handle structure', 'Community reports'].map((t) => (
                  <div className="upi-check" key={t}>
                    <span className="tick">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {t}
                  </div>
                ))}
              </div>
            </div>

            <Meta
              icon={Wallet}
              idx="04 — UPI"
              title="UPI Checker"
              text="Validate payment identifier formats and check available community reports."
            />
          </Card>

        </div>
      </div>
    </section>
  );
}
