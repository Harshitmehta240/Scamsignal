import PageShell from './PageShell';
import '../styles/legal.css';

export default function LegalPage({ eyebrow, title, intro, updated, sections }) {
  return (
    <PageShell eyebrow={eyebrow} title={title} intro={intro}>
      <p className="legal-updated">Last updated: {updated}</p>
      <div className="legal-grid">
        <nav className="toc" aria-label="On this page">
          {sections.map((s, i) => <a key={s.h} href={`#s${i + 1}`}>{i + 1}. {s.h}</a>)}
        </nav>
        <div className="legal-body">
          {sections.map((s, i) => (
            <section key={s.h} id={`s${i + 1}`}>
              <h2>{i + 1}. {s.h}</h2>
              {s.p?.map((t) => <p key={t}>{t}</p>)}
              {s.ul && <ul>{s.ul.map((t) => <li key={t}>{t}</li>)}</ul>}
            </section>
          ))}
        </div>
      </div>
    </PageShell>
  );
}