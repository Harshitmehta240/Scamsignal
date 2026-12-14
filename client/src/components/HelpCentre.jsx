import { LifeBuoy, MousePointerClick, KeyRound, IndianRupee, PhoneIncoming, FileWarning, ArrowUpRight, Phone } from 'lucide-react';
import A from './SmartLink';
import Reveal from './Reveal';
import '../styles/help.css';

const CARDS = [
  { id: 'clicked-link', icon: MousePointerClick, t: 'I clicked a suspicious link.', d: 'What to check and secure first.' },
  { id: 'shared-otp', icon: KeyRound, t: 'I shared an OTP.', d: 'Steps to take right away.' },
  { id: 'lost-upi', icon: IndianRupee, t: 'I lost money through UPI.', d: 'Who to contact and what to keep.' },
  { id: 'suspicious-call', icon: PhoneIncoming, t: 'I received a suspicious call.', d: 'How to respond and report it.' },
  { id: 'fake-website', icon: FileWarning, t: 'I entered information on a fake website.', d: 'Limit the damage and protect accounts.' },
];

export default function HelpCentre() {
  return (
    <section id="help" className="section help">
      <div className="container">
        <div className="help-shell">
          <div className="help-grid">
            <div className="help-copy">
              <Reveal>
                <span className="eyebrow">Help Centre</span>
                <h2>Been scammed? <span className="text-lime">You're not alone.</span></h2>
                <p>ScamSignal helps you understand what to do after suspicious activity, with calm, practical guidance for the moments that matter.</p>
                <A href="/help" className="btn btn-primary"><LifeBuoy size={18} /> Visit Help Centre</A>
              </Reveal>

              <Reveal delay={0.15} className="official">
                <span className="ic"><Phone size={20} /></span>
                <div>
                  <b>Report financial cyber fraud</b>
                  <p>
                    Use India's official cybercrime reporting portal,{' '}
                    <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a>, or call the helpline{' '}
                    <span className="num">1930</span>.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="help-cards">
              {CARDS.map((c, i) => (
                <Reveal key={c.t} delay={i * 0.08} y={24}>
                  <A href={`/help#${c.id}`} className="help-card">
                    <span className="ic"><c.icon size={22} /></span>
                    <div><h3>{c.t}</h3><p>{c.d}</p></div>
                    <ArrowUpRight className="go" size={20} />
                  </A>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}