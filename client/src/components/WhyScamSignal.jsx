import { Users, Lightbulb, Layers, Scale, Lock, History, ShieldCheck } from 'lucide-react';
import Reveal from './Reveal';
import '../styles/why.css';

const ITEMS = [
  { icon: Users, title: 'Community-powered intelligence', text: 'People who have seen a scam help the next person avoid it.' },
  { icon: Lightbulb, title: 'Explainable warnings', text: 'Every warning says what was found and why it matters, not just a score.' },
  { icon: Layers, title: 'Multiple types of checks', text: 'Links, phone numbers, UPI IDs and QR codes, all in one place.' },
  { icon: Scale, title: 'Transparent report moderation', text: 'Reports are reviewed and their status stays visible.' },
  { icon: Lock, title: 'Privacy-conscious experience', text: 'Built to ask only for what a check actually needs.' },
  { icon: History, title: 'Personal scan history', text: 'Return to your earlier checks and see what you investigated.' },
];

export default function WhyScamSignal() {
  return (
    <section id="why" className="section">
      <div className="container why-grid">
        <Reveal className="why-side">
          <span className="eyebrow">Why ScamSignal</span>
          <h2>Clarity over <span className="text-lime">noise.</span></h2>
          <p>Most tools hand you a verdict. ScamSignal shows its reasoning, so you can judge for yourself.</p>
          <div className="why-seal"><ShieldCheck size={18} /> Stop. Check. Stay Safe.</div>
        </Reveal>

        <ol className="why-list">
          {ITEMS.map((it, i) => (
            <Reveal as="li" key={it.title} delay={i * 0.06} className="why-item" y={24}>
              <span className="why-num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </div>
              <span className="why-ico"><it.icon size={20} /></span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}