import A from './SmartLink';
import { LogoMark } from './Navbar';
import '../styles/footer.css';

const COMPANY = [
  { l: 'About Us', h: '/about' },
  { l: 'Features', h: '#features' },
  { l: 'How It Works', h: '#how' },
];
const RESOURCES = [
  { l: 'Help Centre', h: '/help' },
  { l: 'Scam Awareness', h: '/awareness' },
  { l: 'Contact', h: '/contact' },
];
const LEGAL = [
  { l: 'Privacy Policy', h: '/privacy' },
  { l: 'Terms and Conditions', h: '/terms' },
];

const Col = ({ title, items }) => (
  <div>
    <h4>{title}</h4>
    <ul>{items.map((i) => <li key={i.l}><A href={i.h}>{i.l}</A></li>)}</ul>
  </div>
);

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <A href="/" className="brand"><LogoMark /><span>Scam<b>Signal</b></span></A>
            <p>Community-powered scam intelligence and fraud awareness. ScamSignal shows indicators to help your judgment; it does not guarantee safety.</p>
            <div className="motto">Stop. Check. Stay Safe.</div>
          </div>
          <Col title="Product" items={COMPANY} />
          <Col title="Resources" items={RESOURCES} />
          <Col title="Legal" items={LEGAL} />
        </div>

        <div className="footer-word" aria-hidden="true">ScamSignal</div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} ScamSignal. All rights reserved.</span>
          <span>Think Before You Trust.</span>
        </div>
      </div>
    </footer>
  );
}