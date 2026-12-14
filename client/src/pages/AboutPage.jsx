import { Link } from 'react-router-dom';
import { Lightbulb, Lock, Users, ScanSearch, LifeBuoy } from 'lucide-react';
import PageShell from '../components/PageShell';
import Reveal from '../components/Reveal';
import '../styles/legal.css';

const VALUES = [
  { icon: Lightbulb, t: 'Explainable', d: 'Every warning says what was found and why it matters, so you can judge for yourself.' },
  { icon: Lock, t: 'Privacy-conscious', d: 'Checks run in your browser. QR images are never uploaded. You control your history.' },
  { icon: Users, t: 'Community-powered', d: 'Reports from real people, reviewed before they appear, help the next person pause.' },
];

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About ScamSignal"
      title="Think before you trust."
      intro="ScamSignal is a community-powered scam intelligence and fraud awareness platform. It helps people investigate suspicious links, phone numbers, UPI IDs and QR codes before they click, share information or send money."
    >
      <div className="values">
        {VALUES.map((v, i) => (
          <Reveal key={v.t} delay={i * 0.1} className="value glass">
            <span className="ic"><v.icon size={22} /></span>
            <h3>{v.t}</h3>
            <p>{v.d}</p>
          </Reveal>
        ))}
      </div>

      <div className="legal-body">
        <section>
          <h2>What you can check</h2>
          <ul>
            <li>Website links and phishing indicators</li>
            <li>Phone numbers and community scam reports</li>
            <li>UPI IDs and payment identifier formats</li>
            <li>QR codes and the links or payment details inside them</li>
          </ul>
        </section>
        <section>
          <h2>Honest limits</h2>
          <p>ScamSignal shows indicators, not verdicts. It combines pattern checks with approved community reports. A clean result is not a guarantee of safety, so slow down whenever something feels urgent or too good to be true.</p>
        </section>
        <section>
          <h2>If something has already happened</h2>
          <p>Visit the <Link to="/help">Help Centre</Link> for first steps. If money was lost, call 1930 and report at cybercrime.gov.in.</p>
        </section>
        <div className="about-cta">
          <Link to="/scan/url" className="btn btn-primary"><ScanSearch size={18} /> Scan something</Link>
          <Link to="/help" className="btn btn-ghost"><LifeBuoy size={18} /> Help Centre</Link>
        </div>
      </div>
    </PageShell>
  );
}