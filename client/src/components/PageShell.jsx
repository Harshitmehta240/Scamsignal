import Navbar from './Navbar';
import Footer from './Footer';
import Reveal from './Reveal';
import '../styles/landing-global.css';
import '../styles/page.css';

export default function PageShell({ eyebrow, title, intro, children }) {
  return (
    <div className="ss-landing">
      <Navbar />
      <main className="page">
        <div className="container">
          {title && (
            <Reveal className="page-head">
              {eyebrow && <span className="eyebrow">{eyebrow}</span>}
              <h1>{title}</h1>
              {intro && <p>{intro}</p>}
            </Reveal>
          )}
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}