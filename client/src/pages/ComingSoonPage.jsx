import { Link } from 'react-router-dom';
import { Construction, ArrowLeft, ScanSearch } from 'lucide-react';
import PageShell from '../components/PageShell';

export default function ComingSoonPage({ title, text }) {
  return (
    <PageShell>
      <div className="soon">
        <div className="soon-card glass">
          <Construction size={36} color="#c6ff3d" />
          <h1>{title}</h1>
          <p>{text}</p>
          <div className="soon-actions">
            <Link to="/" className="btn btn-ghost"><ArrowLeft size={16} /> Home</Link>
            <Link to="/scan/url" className="btn btn-primary"><ScanSearch size={16} /> Try the checkers</Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}