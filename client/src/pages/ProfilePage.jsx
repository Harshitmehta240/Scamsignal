import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Lock, History, LogOut } from 'lucide-react';
import PageShell from '../components/PageShell';
import { useAuth } from '../context/AuthContext';
import api, { errMsg } from '../utils/api';
import { BADGES, levelFor } from '../utils/badges';
import '../styles/auth.css';
import '../styles/account.css';

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ name: user.name, bio: user.bio || '', saveHistory: user.saveHistory });
  const [msg, setMsg] = useState(null);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwMsg, setPwMsg] = useState(null);

  useEffect(() => { api.get('/users/me/stats').then((r) => setStats(r.data)).catch(() => {}); }, []);

  const lv = levelFor(user.points);

  const save = async (e) => {
    e.preventDefault(); setMsg(null);
    try { const { data } = await api.patch('/users/me', form); setUser(data.user); setMsg({ ok: true, t: 'Saved.' }); }
    catch (ex) { setMsg({ ok: false, t: errMsg(ex) }); }
  };

  const changePw = async (e) => {
    e.preventDefault(); setPwMsg(null);
    try { await api.put('/users/me/password', pw); setPw({ current: '', next: '' }); setPwMsg({ ok: true, t: 'Password updated.' }); }
    catch (ex) { setPwMsg({ ok: false, t: errMsg(ex) }); }
  };

  const out = async () => { await logout(); navigate('/'); };

  return (
    <PageShell>
      <div className="acct-grid">
        <div className="stack-col">
          <div className="card glass">
            <div className="me">
              <span className="avatar">{user.name?.[0]?.toUpperCase()}</span>
              <div>
                <h2>{user.name}</h2>
                <small>@{user.username} · {user.email}</small>
              </div>
            </div>
            {user.bio && <p className="me" style={{ marginTop: 14, color: 'var(--muted)', fontSize: 14 }}>{user.bio}</p>}

            <div className="lvl">
              <div className="lvl-top"><b>{lv.cur.name}</b><span>{user.points} pts{lv.next ? ` · next: ${lv.next.name} at ${lv.next.min}` : ''}</span></div>
              <div className="bar"><i style={{ width: `${lv.pct}%` }} /></div>
              <p className="fine" style={{ marginTop: 8 }}>Points come from community contributions.</p>
            </div>

            <div className="stats">
              <div className="stat"><b>{stats ? stats.scanCount : '–'}</b><span>Saved checks</span></div>
              <div className="stat"><b>{user.badges.length}</b><span>Badges</span></div>
              <div className="stat"><b>{new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</b><span>Member since</span></div>
            </div>

            <div className="acct-actions" style={{ marginTop: 20 }}>
              <Link to="/history" className="btn btn-ghost"><History size={16} /> Scan history</Link>
              <button className="btn btn-ghost" onClick={out}><LogOut size={16} /> Sign out</button>
            </div>
          </div>

          <div className="card glass">
            <h3>Badges</h3>
            <div className="badges">
              {BADGES.map((b) => {
                const got = user.badges.includes(b.id);
                return (
                  <div key={b.id} className={`badge ${got ? 'got' : ''}`}>
                    {got ? <Award size={20} /> : <Lock size={20} />}
                    <b>{b.name}</b><span>{b.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="stack-col">
          <form className="card glass" onSubmit={save}>
            <h3>Profile and privacy</h3>
            {msg && <p className={`form-msg ${msg.ok ? '' : 'bad'}`}>{msg.t}</p>}
            <div className="field"><label htmlFor="pname">Name</label>
              <input id="pname" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="field"><label htmlFor="pbio">Bio</label>
              <textarea id="pbio" className="input" rows={3} maxLength={240} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} style={{ resize: 'vertical' }} /></div>
            <div className="toggle">
              <div><b>Save my scan history</b><span>Turn off and new checks are not stored.</span></div>
              <button type="button" className={`switch ${form.saveHistory ? 'on' : ''}`} onClick={() => setForm({ ...form, saveHistory: !form.saveHistory })} aria-pressed={form.saveHistory} aria-label="Toggle history saving" />
            </div>
            <button className="btn btn-primary" type="submit">Save changes</button>
          </form>

          <form className="card glass" onSubmit={changePw}>
            <h3>Change password</h3>
            {pwMsg && <p className={`form-msg ${pwMsg.ok ? '' : 'bad'}`}>{pwMsg.t}</p>}
            <div className="field"><label htmlFor="cpw">Current password</label>
              <input id="cpw" className="input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></div>
            <div className="field"><label htmlFor="npw">New password</label>
              <input id="npw" className="input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></div>
            <button className="btn btn-ghost" type="submit">Update password</button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}