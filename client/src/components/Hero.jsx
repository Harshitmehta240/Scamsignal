import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ScanSearch, ArrowDown } from 'lucide-react';
import A from './SmartLink';
import ThreatConsole from './ThreatConsole';
import '../styles/hero.css';

const LINE_1 = ['Think', 'Before'];
const LINE_2 = ['You', 'Trust.'];

const wordVariant = {
  hidden: { y: '115%', rotate: 3 },
  show: (i) => ({
    y: 0, rotate: 0,
    transition: { duration: 1, delay: 0.25 + i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const orbY = useTransform(scrollY, [0, 700], [0, 140]);
  const gridY = useTransform(scrollY, [0, 700], [0, 60]);
  const consoleY = useTransform(scrollY, [0, 700], [0, -50]);

  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] },
  });

  const renderLine = (words, offset, lime) => (
    <span className="line">
      {words.map((w, i) => (
        <motion.span
          key={w} className={`word ${lime && i === words.length - 1 ? 'text-lime' : ''}`}
          variants={wordVariant} custom={offset + i}
          initial={reduce ? 'show' : 'hidden'} animate="show"
        >
          {w}
        </motion.span>
      ))}
    </span>
  );

  return (
    <section id="home" className="hero">
      <div className="hero-bg" aria-hidden="true">
        <motion.div style={{ y: gridY }} className="hero-grid" />
        <motion.div style={{ y: orbY }}>
          <div className="orb orb-lime" />
          <div className="orb orb-cyan" />
        </motion.div>
        <div className="hero-noise" />
      </div>

      <div className="container hero-inner">
        <div>
          <motion.div className="hero-badge" {...fade(0.1)}>
            <i /> <b>Scam intelligence</b> · Community powered
          </motion.div>

          <h1 className="hero-title">
            {renderLine(LINE_1, 0, false)}
            {renderLine(LINE_2, 2, true)}
          </h1>

          <motion.p className="hero-sub" {...fade(0.75)}>
            One suspicious link can cost you more than you think. Investigate suspicious links,
            phone numbers, UPI IDs and QR codes before taking action.
          </motion.p>

          <motion.div className="hero-cta" {...fade(0.9)}>
            <A href="/scan/url" className="btn btn-primary"><ScanSearch size={18} /> Scan Something</A>
            <A href="#features" className="btn btn-ghost">Explore Protection <ArrowDown size={16} /></A>
          </motion.div>

          <motion.div className="hero-tag" {...fade(1.1)}>
            <span>Stop.</span><span>Check.</span><em>Stay Safe.</em>
          </motion.div>
        </div>

        <motion.div
          style={{ y: reduce ? 0 : consoleY }}
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <ThreatConsole />
        </motion.div>
      </div>

      <div className="scroll-cue" aria-hidden="true" />
    </section>
  );
}