import { Link } from 'react-router-dom';
import { Compass, ArrowLeft, ScanSearch, Users } from 'lucide-react';
import PageShell from '../components/PageShell';

export default function NotFoundPage() {
  return (
    <PageShell>
      <div className="soon">
        <div className="soon-card glass">
          <Compass size={36} color="#c6ff3d" />
          <h1>404</h1>
          <p>That page does not exist or has moved.</p>
          <div className="soon-actions">
            <Link to="/" className="btn btn-ghost"><ArrowLeft size={16} /> Home</Link>
            <Link to="/community" className="btn btn-ghost"><Users size={16} /> Community</Link>
            <Link to="/scan/url" className="btn btn-primary"><ScanSearch size={16} /> Scan something</Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}