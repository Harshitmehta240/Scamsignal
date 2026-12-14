import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import '../styles/trust.css';

const WORDS = ['Every', 'click', 'deserves', 'a', 'second', 'thought.'];
const ITEMS = ['Suspicious links', 'Phone numbers', 'UPI IDs', 'QR codes', 'Community reports', 'Explainable warnings'];

function Word({ children, progress, i, n, reduce, hot }) {
  const start = (i / n) * 0.7;
  const opacity = useTransform(progress, [start, start + 0.3], [0.14, 1]);
  return (
    <motion.span className={`tw ${hot ? 'text-lime' : ''}`} style={{ opacity: reduce ? 1 : opacity }}>
      {children}
    </motion.span>
  );
}

export default function TrustStatement() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 88%', 'center 50%'] });
  const loop = [...ITEMS, ...ITEMS];

  return (
    <section className="trust" ref={ref} aria-label="Trust statement">
      <div className="container trust-inner">
        <span className="eyebrow">A simple habit</span>
        <h2 className="trust-line">
          {WORDS.map((w, i) => (
            <Word key={w} i={i} n={WORDS.length} progress={scrollYProgress} reduce={reduce} hot={i >= 4}>
              {w}
            </Word>
          ))}
        </h2>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <div className="marquee-item" key={k}>
              {loop.slice(0, ITEMS.length).map((t) => (
                <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 28 }}>
                  {t} <i />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}