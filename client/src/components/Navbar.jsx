import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, ChevronDown, User, Users, ShieldCheck, History, LogOut } from 'lucide-react';
import A from './SmartLink';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

export const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how' },
  { label: 'Community', href: '/community' },
  { label: 'Help Centre', href: '/help' },
];

export function LogoMark({ className = 'brand-mark' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M20 3 33 8v10c0 8.5-5.5 15.5-13 19C12.5 33.5 7 26.5 7 18V8l13-5Z"
        stroke="#c6ff3d" strokeWidth="2" strokeLinejoin="round" fill="rgba(198,255,61,0.08)" />
      <circle cx="20" cy="19" r="3.2" fill="#c6ff3d" />
      <path d="M13.5 19a6.5 6.5 0 0 1 13 0M10 19a10 10 0 0 1 20 0" stroke="#4fe3ff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = LINKS.filter((l) => l.href.startsWith('#')).map((l) => l.href.slice(1));
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    const close = (e) => { if (!e.target.closest?.('.user-wrap')) setMenu(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const signOut = async () => { setMenu(false); setOpen(false); await logout(); navigate('/'); };

  return (
    <>
      <motion.header
        className={`nav ${scrolled ? 'scrolled' : ''}`}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="container nav-inner">
          <A href="/" className="brand" aria-label="ScamSignal home">
            <LogoMark />
            <span>Scam<b>Signal</b></span>
          </A>

          <nav className="nav-links" aria-label="Primary">
            {LINKS.map((l) => (
              <A key={l.href} href={l.href} className={`nav-link ${active === l.href ? 'active' : ''}`}>{l.label}</A>
            ))}
          </nav>

          <div className="nav-actions">
            {user ? (
              <div className="user-wrap">
                <button className="user-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
                  <span className="avatar">{user.name?.[0]?.toUpperCase()}</span>
                  <span className="uname">{user.username}</span>
                  <ChevronDown size={14} />
                </button>
                {menu && (
                  <div className="user-menu glass">
                    <A href="/profile" onClick={() => setMenu(false)}><User size={16} /> Profile</A>
                    <A href="/history" onClick={() => setMenu(false)}><History size={16} /> Scan history</A>
                    <button onClick={signOut}><LogOut size={16} /> Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <A href="/login" className="nav-signin">Sign In</A>
                <A href="/signup" className="btn btn-primary">Get Started <ArrowUpRight size={16} /></A>
              </>
            )}
            <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {LINKS.map((l, i) => (
              <motion.div key={l.href} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                <A href={l.href} className="m-link" onClick={() => setOpen(false)}>
                  {l.label} <ArrowUpRight size={22} color="#c6ff3d" />
                </A>
              </motion.div>
            ))}
            <div className="m-actions">
              {user ? (
                <>
                  <A href="/profile" className="btn btn-ghost" onClick={() => setOpen(false)}>Profile</A>
                  <A href="/history" onClick={() => setMenu(false)}><History size={16} /> Scan history</A>
<A href={`/u/${user.username}`} onClick={() => setMenu(false)}><Users size={16} /> Public profile</A>
{user.role === 'moderator' && <A href="/moderate" onClick={() => setMenu(false)}><ShieldCheck size={16} /> Moderate</A>}
                  <button className="btn btn-primary" onClick={signOut}>Sign out</button>
                </>
              ) : (
                <>
                  <A href="/login" className="btn btn-ghost" onClick={() => setOpen(false)}>Sign In</A>
                  <A href="/signup" className="btn btn-primary" onClick={() => setOpen(false)}>Get Started</A>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}