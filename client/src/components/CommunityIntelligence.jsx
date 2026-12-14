import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Flag, ShieldCheck, Share2, ArrowUpRight } from 'lucide-react';
import A from './SmartLink';
import Reveal from './Reveal';
import '../styles/community.css';

const W = 600;
const H = 480;

const NODES = (() => {
  const list = [{ x: W / 2, y: H / 2, r: 11, hub: true, amp: 0, ph: 0 }];
  const rings = [{ n: 6, rad: 105, off: 0.3 }, { n: 9, rad: 190, off: 0.1 }];
  let k = 0;
  rings.forEach(({ n, rad, off }) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + off;
      const j = ((k * 37) % 17) / 17;
      list.push({
        x: W / 2 + Math.cos(a) * rad * 1.35 * (0.9 + j * 0.2),
        y: H / 2 + Math.sin(a) * rad * 1.05 * (0.9 + j * 0.2),
        r: 4 + (k % 3), hub: false, amp: 7 + (k % 4) * 2, ph: k * 1.3,
      });
      k++;
    }
  });
  return list;
})();

const EDGES = (() => {
  const e = [];
  for (let i = 1; i <= 6; i++) e.push([0, i]);
  for (let i = 7; i < NODES.length; i++) {
    e.push([i, 1 + ((i - 7) % 6)]);
    if (i % 2 === 0 && i + 1 < NODES.length) e.push([i, i + 1]);
  }
  e.push([6, 7]);
  return e;
})();

const PACKETS = EDGES.filter((_, i) => i % 3 === 0).map((edge, i) => ({ edge, speed: 0.18 + (i % 4) * 0.06, off: i * 0.17 }));

export default function CommunityIntelligence() {
  const reduce = useReducedMotion();
  const wrap = useRef(null);
  const inView = useInView(wrap, { margin: '-10% 0px' });
  const nodeEls = useRef([]);
  const lineEls = useRef([]);
  const packEls = useRef([]);

  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const pos = new Array(NODES.length);

    const draw = (t) => {
      NODES.forEach((n, i) => {
        const x = n.x + Math.cos(t * 0.0006 + n.ph) * n.amp;
        const y = n.y + Math.sin(t * 0.0008 + n.ph * 1.7) * n.amp;
        pos[i] = [x, y];
        const el = nodeEls.current[i];
        if (el) { el.setAttribute('cx', x); el.setAttribute('cy', y); }
      });
      EDGES.forEach(([a, b], i) => {
        const el = lineEls.current[i];
        if (!el) return;
        el.setAttribute('x1', pos[a][0]); el.setAttribute('y1', pos[a][1]);
        el.setAttribute('x2', pos[b][0]); el.setAttribute('y2', pos[b][1]);
      });
      PACKETS.forEach((p, i) => {
        const el = packEls.current[i];
        if (!el) return;
        const f = ((t * 0.001 * p.speed + p.off) % 1);
        const [a, b] = p.edge;
        const from = f < 0.5 ? b : a;
        const to = f < 0.5 ? a : b;
        const u = (f % 0.5) * 2;
        el.setAttribute('cx', pos[from][0] + (pos[to][0] - pos[from][0]) * u);
        el.setAttribute('cy', pos[from][1] + (pos[to][1] - pos[from][1]) * u);
      });
    };

    if (reduce) { draw(0); return undefined; }
    if (!inView) return undefined;
    const loop = (now) => { draw(now - t0); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, inView]);

  return (
    <section id="community" className="section community">
      <div className="container com-grid">
        <div className="com-copy">
          <Reveal>
            <span className="eyebrow">Community intelligence</span>
            <h2>One report can help protect <span className="text-lime">thousands.</span></h2>
            <p>When someone reports suspicious activity, it can become a signal that helps others pause before they click, call or pay.</p>
          </Reveal>

          <div className="com-flow">
            {[
              { icon: Flag, t: 'Report', d: 'Share suspicious activity you encountered.' },
              { icon: ShieldCheck, t: 'Review', d: 'Reports go through moderation with visible status.' },
              { icon: Share2, t: 'Protect', d: 'Approved signals can inform future checks.' },
            ].map((s, i) => (
              <Reveal key={s.t} delay={0.1 + i * 0.1} className="com-step glass" y={20}>
                <span className="ic"><s.icon size={20} /></span>
                <div><b>{s.t}</b><span>{s.d}</span></div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.4} className="com-cta">
            <A href="/report" className="btn btn-primary">Contribute a report <ArrowUpRight size={16} /></A>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <div className="net" ref={wrap} role="img" aria-label="Illustration of an animated community network">
            <span className="net-tag">Network preview</span>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="ss-hub-g">
                  <stop offset="0" stopColor="#c6ff3d" stopOpacity="0.8" />
                  <stop offset="1" stopColor="#c6ff3d" stopOpacity="0" />
                </radialGradient>
              </defs>

              {EDGES.map((_, i) => (
                <line key={i} ref={(el) => (lineEls.current[i] = el)}
                  stroke={i % 3 === 0 ? 'rgba(198,255,61,0.35)' : 'rgba(79,227,255,0.22)'} strokeWidth="1" />
              ))}

              <circle cx={W / 2} cy={H / 2} r="60" fill="url(#ss-hub-g)" opacity="0.45" />
              <circle className="hub-ring" cx={W / 2} cy={H / 2} r="22" fill="none" stroke="#c6ff3d" strokeWidth="1" />

              {NODES.map((n, i) => (
                <circle key={i} ref={(el) => (nodeEls.current[i] = el)} cx={n.x} cy={n.y} r={n.r}
                  fill={n.hub ? '#c6ff3d' : i % 2 ? '#4fe3ff' : '#f4f6f3'}
                  opacity={n.hub ? 1 : 0.85} />
              ))}

              {PACKETS.map((_, i) => (
                <circle key={i} ref={(el) => (packEls.current[i] = el)} r="2.6" fill="#c6ff3d" style={{ filter: 'drop-shadow(0 0 4px #c6ff3d)' }} />
              ))}
            </svg>
            <span className="net-label">Illustrative · not live data</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}