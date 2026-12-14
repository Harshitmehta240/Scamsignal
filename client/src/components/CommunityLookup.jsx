import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, UsersRound } from 'lucide-react';
import api from '../utils/api';
import { CAT_OPTS, label } from '../utils/reportMeta';

function resolve(type, result, value) {
  if (type !== 'qr') return ['url', 'phone', 'upi'].includes(type) ? { t: type, target: value } : null;
  const d = (result?.decoded || '').trim();
  if (/^upi:\/\//i.test(d)) {
    try {
      const pa = new URL(d.replace(/^upi:\/\//i, 'https://x/')).searchParams.get('pa');
      return pa ? { t: 'upi', target: pa } : null;
    } catch { return null; }
  }
  if (/^https?:\/\//i.test(d) || /^[\w-]+(\.[\w-]+)+/.test(d)) return { t: 'url', target: d };
  return null;
}

export default function CommunityLookup({ type, result, value }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const q = resolve(type, result, value);
    if (!q || !q.target) { setData(null); return undefined; }
    let live = true;
    api.get('/reports/lookup', { params: { type: q.t, target: q.target } })
      .then((r) => live && setData(r.data))
      .catch(() => live && setData(null));
    return () => { live = false; };
  }, [result]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return null;

  if (data.count > 0) {
    return (
      <div className="lookup hit">
        <UsersRound size={22} />
        <div>
          <b>{data.count} approved community {data.count === 1 ? 'report matches' : 'reports match'} this</b>
          <span>Reported as: {data.categories.map((c) => label(CAT_OPTS, c)).join(', ')}. Links match by domain.</span>
          <p><Link to={`/community?q=${encodeURIComponent(data.key)}`}>Read the reports</Link></p>
        </div>
      </div>
    );
  }
  return (
    <div className="lookup none">
      <Users size={22} />
      <div>
        <b>No approved community reports yet</b>
        <span>That does not mean it is safe. Seen something? <Link to="/report">Report it</Link>.</span>
      </div>
    </div>
  );
}