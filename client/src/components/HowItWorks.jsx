import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useMotionValueEvent } from 'framer-motion';
import { TextCursorInput, ScanSearch, FileSearch, ShieldCheck } from 'lucide-react';
import Reveal from './Reveal';
import '../styles/how.css';

const STEPS = [
  { icon: TextCursorInput, no: '01', title: 'Submit', text: 'Enter a suspicious link, number or QR code.', code: '> input: link | number | QR' },
  { icon: ScanSearch, no: '02', title: 'Analyze', text: 'Examine available validation and intelligence signals.', code: '> checking signals…' },
  { icon: FileSearch, no: '03', title: 'Review', text: 'Understand warnings, reports and risk indicators.', code: '> explain: why flagged' },
  { icon: ShieldCheck, no: '04', title: 'Decide', text: 'Make an informed decision before interacting.', code: '> action: your call' },
];

export default function HowItWorks() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(reduce ? 3 : 0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 65%', 'end 75%'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  useMotionValueEvent(smooth, 'change', (v) => {
    if (reduce) return;
    setActive(Math.min(3, Math.max(0, Math.floor(v * 4.2))));
  });

  const fillStyle = reduce ? { scaleX: 1, scaleY: 1 } : { scaleX: smooth, scaleY: smooth };

  return (
    <section id="how" className="section how">
      <div className="container">
        <Reveal className="how-head">
          <span className="eyebrow">Workflow</span>
          <h2>From suspicion to <span className="text-lime">clarity.</span></h2>
          <p>Four calm steps between you and a risky click.</p>
        </Reveal>

        <div className="how-track" ref={ref}>
          <div className="how-rail" aria-hidden="true"><motion.div className="how-fill" style={{ scaleX: fillStyle.scaleX }} /></div>
          <div className="how-rail-v" aria-hidden="true"><motion.div className="how-fill" style={{ scaleY: fillStyle.scaleY }} /></div>

          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1} className={`step ${active >= i ? 'on' : ''}`}>
              <div className="step-node"><s.icon size={26} /></div>
              <div className="step-body">
                <span className="step-no">{s.no}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="step-code">{s.code}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}