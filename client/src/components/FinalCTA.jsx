import { ArrowUpRight } from 'lucide-react';
import A from './SmartLink';
import Reveal from './Reveal';
import '../styles/cta.css';

export default function FinalCTA() {
  return (
    <section id="get-started" className="cta">
      <div className="cta-bg" aria-hidden="true">
        <span className="cta-ring r1" /><span className="cta-ring r2" /><span className="cta-ring r3" />
        <span className="cta-spin" /><span className="cta-spin slow" />
      </div>
      <div className="container">
        <Reveal><span className="eyebrow">Stop. Check. Stay Safe.</span></Reveal>
        <Reveal delay={0.1}>
          <h2>Your next click deserves a <span className="text-lime">second thought.</span></h2>
        </Reveal>
        <Reveal delay={0.2}><p>Take a moment. Check first. Stay informed.</p></Reveal>
        <Reveal delay={0.3}>
          <A href="/signup" className="btn btn-primary">Get Started with ScamSignal <ArrowUpRight size={18} /></A>
        </Reveal>
      </div>
    </section>
  );
}