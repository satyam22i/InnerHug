'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

export default function NotFound() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const pCanvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const streamLRef = useRef<HTMLDivElement>(null);
  const streamRRef = useRef<HTMLDivElement>(null);

  /* ── Custom cursor ── */
  useEffect(() => {
    const cur = cursorRef.current;
    const ring = ringRef.current;
    if (!cur || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let raf: number;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      cur.style.left = mx + 'px'; cur.style.top = my + 'px';
    };
    document.addEventListener('mousemove', onMove);

    const trackRing = () => {
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      raf = requestAnimationFrame(trackRing);
    };
    trackRing();

    const links = document.querySelectorAll<HTMLElement>('a, .companion');
    links.forEach(el => {
      el.addEventListener('mouseenter', () => { ring.style.width = '56px'; ring.style.height = '56px'; ring.style.opacity = '0.6'; });
      el.addEventListener('mouseleave', () => { ring.style.width = '36px'; ring.style.height = '36px'; ring.style.opacity = '1'; });
    });

    return () => { document.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf); };
  }, []);

  /* ── Data streams ── */
  useEffect(() => {
    const chars = '01ABXΩψΦ∞◆▲░█╬∑π'.split('');
    const buildStream = (el: HTMLDivElement | null) => {
      if (!el) return;
      const n = Math.floor(window.innerHeight / 24);
      for (let i = 0; i < n; i++) {
        const s = document.createElement('span');
        s.className = 'nf-data-char';
        s.textContent = chars[Math.floor(Math.random() * chars.length)];
        const dur = 2 + Math.random() * 4;
        const del = Math.random() * 5;
        s.style.cssText = `font-size:10px;font-family:'Space Mono',monospace;color:#a78bfa;text-align:center;line-height:24px;display:block;animation:nfBlink ${dur}s ${del}s ease-in-out infinite;`;
        el.appendChild(s);
      }
    };
    buildStream(streamLRef.current);
    buildStream(streamRRef.current);
  }, []);

  /* ── Background canvas (aurora + nebula + grid) ── */
  useEffect(() => {
    const bgC = bgCanvasRef.current;
    if (!bgC) return;
    const bgX = bgC.getContext('2d')!;
    const resize = () => { bgC.width = window.innerWidth; bgC.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);

    let t = 0;
    const blobs = [
      { x: 0.15, y: 0.15, r: 0.45, hue: 270, phase: 0 },
      { x: 0.85, y: 0.85, r: 0.40, hue: 240, phase: 2 },
      { x: 0.50, y: 0.50, r: 0.35, hue: 300, phase: 4 },
      { x: 0.80, y: 0.20, r: 0.30, hue: 250, phase: 1 },
      { x: 0.20, y: 0.80, r: 0.30, hue: 280, phase: 3 },
    ];

    let raf: number;
    const draw = () => {
      const W = bgC.width, H = bgC.height;
      bgX.fillStyle = '#060410'; bgX.fillRect(0, 0, W, H);

      blobs.forEach(b => {
        const ox = Math.sin(t * 0.4 + b.phase) * 0.08;
        const oy = Math.cos(t * 0.3 + b.phase) * 0.08;
        const bx = (b.x + ox) * W, by = (b.y + oy) * H;
        const br = b.r * Math.min(W, H) * (0.95 + 0.05 * Math.sin(t * 0.5 + b.phase));
        const g = bgX.createRadialGradient(bx, by, 0, bx, by, br);
        const alpha = 0.18 + 0.07 * Math.sin(t * 0.6 + b.phase);
        g.addColorStop(0, `hsla(${b.hue},70%,45%,${alpha})`);
        g.addColorStop(0.4, `hsla(${b.hue + 20},60%,35%,${alpha * 0.5})`);
        g.addColorStop(1, 'transparent');
        bgX.fillStyle = g; bgX.beginPath(); bgX.arc(bx, by, br, 0, Math.PI * 2); bgX.fill();
      });

      for (let r = 0; r < 5; r++) {
        const yo = H * (0.1 + r * 0.18) + Math.sin(t * 0.25 + r * 1.2) * H * 0.05;
        const ag = bgX.createLinearGradient(0, yo, W, yo);
        const ah = 260 + r * 15; const aa = 0.06 + 0.03 * Math.sin(t * 0.4 + r);
        ag.addColorStop(0, 'transparent');
        ag.addColorStop(0.3, `hsla(${ah},70%,60%,${aa})`);
        ag.addColorStop(0.7, `hsla(${ah + 20},80%,55%,${aa * 0.7})`);
        ag.addColorStop(1, 'transparent');
        bgX.fillStyle = ag; bgX.fillRect(0, yo - 40, W, 80);
      }

      bgX.strokeStyle = 'rgba(167,139,250,0.025)'; bgX.lineWidth = 1;
      const gs = 70;
      for (let x = 0; x < W; x += gs) { bgX.beginPath(); bgX.moveTo(x, 0); bgX.lineTo(x, H); bgX.stroke(); }
      for (let y = 0; y < H; y += gs) { bgX.beginPath(); bgX.moveTo(0, y); bgX.lineTo(W, y); bgX.stroke(); }

      t += 0.008;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  /* ── Particle canvas (stars, orbits, orbs, shooting stars) ── */
  useEffect(() => {
    const pC = pCanvasRef.current;
    if (!pC) return;
    const pX = pC.getContext('2d')!;
    const resize = () => { pC.width = window.innerWidth; pC.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);

    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random(), y: Math.random(),
      s: Math.random() * 2.2 + 0.3,
      a: Math.random(),
      da: (Math.random() - 0.5) * 0.012,
      ph: Math.random() * Math.PI * 2,
    }));

    const orbs = Array.from({ length: 18 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 6 + 2,
      hue: 240 + Math.random() * 60,
      a: Math.random() * 0.4 + 0.1,
      ph: Math.random() * Math.PI * 2,
    }));

    const orbits = [
      { cx: 0.5, cy: 0.5, rx: 0.30, ry: 0.12, angle: 0,          speed:  0.003,  hue: 270 },
      { cx: 0.5, cy: 0.5, rx: 0.42, ry: 0.17, angle: Math.PI,    speed: -0.002,  hue: 250 },
      { cx: 0.5, cy: 0.5, rx: 0.55, ry: 0.22, angle: 1,           speed:  0.0015, hue: 290 },
    ];

    const shoots: { x: number; y: number; len: number; speed: number; angle: number; life: number; hue: number }[] = [];
    const spawnShoot = () => {
      shoots.push({ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight * 0.5, len: 80 + Math.random() * 120, speed: 6 + Math.random() * 8, angle: Math.PI / 6 + Math.random() * 0.3, life: 1, hue: 260 + Math.random() * 40 });
    };
    const shootInterval = setInterval(() => { if (Math.random() < 0.4) spawnShoot(); }, 2000);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    const onMove = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener('mousemove', onMove);

    let raf: number;
    const draw = () => {
      const W = pC.width, H = pC.height;
      pX.clearRect(0, 0, W, H);

      stars.forEach(s => {
        s.ph += s.da;
        const a = s.a * (0.4 + 0.6 * Math.abs(Math.sin(s.ph)));
        pX.beginPath(); pX.arc(s.x * W, s.y * H, s.s, 0, Math.PI * 2);
        pX.fillStyle = `rgba(255,255,255,${a})`; pX.fill();
      });

      orbits.forEach(o => {
        o.angle += o.speed;
        const cx = o.cx * W, cy = o.cy * H, rx = o.rx * W, ry = o.ry * H;
        pX.beginPath(); pX.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        pX.strokeStyle = `hsla(${o.hue},70%,70%,0.06)`; pX.lineWidth = 1; pX.stroke();
        const dx = cx + rx * Math.cos(o.angle), dy = cy + ry * Math.sin(o.angle);
        const dg = pX.createRadialGradient(dx, dy, 0, dx, dy, 7);
        dg.addColorStop(0, `hsla(${o.hue},90%,80%,0.95)`); dg.addColorStop(1, `hsla(${o.hue},80%,60%,0)`);
        pX.beginPath(); pX.arc(dx, dy, 7, 0, Math.PI * 2); pX.fillStyle = dg; pX.fill();
        for (let i = 1; i < 20; i++) {
          const ta = o.angle - i * 0.06;
          const tx = cx + rx * Math.cos(ta), ty = cy + ry * Math.sin(ta);
          const ts = Math.max(0.5, 3 - i * 0.15);
          pX.beginPath(); pX.arc(tx, ty, ts, 0, Math.PI * 2);
          pX.fillStyle = `hsla(${o.hue},80%,70%,${0.25 - i * 0.012})`; pX.fill();
        }
      });

      orbs.forEach(o => {
        o.x += o.vx; o.y += o.vy; o.ph += 0.02;
        if (o.x < -20) o.x = W + 20; if (o.x > W + 20) o.x = -20;
        if (o.y < -20) o.y = H + 20; if (o.y > H + 20) o.y = -20;
        const a = o.a * (0.5 + 0.5 * Math.sin(o.ph));
        const g = pX.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 3);
        g.addColorStop(0, `hsla(${o.hue},80%,70%,${a})`); g.addColorStop(1, `hsla(${o.hue},70%,50%,0)`);
        pX.beginPath(); pX.arc(o.x, o.y, o.r * 3, 0, Math.PI * 2); pX.fillStyle = g; pX.fill();
        pX.beginPath(); pX.arc(o.x, o.y, o.r, 0, Math.PI * 2); pX.fillStyle = `hsla(${o.hue},90%,80%,${a * 1.5})`; pX.fill();
      });

      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i]; s.life -= 0.025;
        if (s.life <= 0) { shoots.splice(i, 1); continue; }
        const ex = s.x + s.len * Math.cos(s.angle), ey = s.y + s.len * Math.sin(s.angle);
        const sg = pX.createLinearGradient(s.x, s.y, ex, ey);
        sg.addColorStop(0, 'transparent');
        sg.addColorStop(0.6, `hsla(${s.hue},90%,85%,${s.life * 0.8})`);
        sg.addColorStop(1, `hsla(${s.hue},80%,90%,${s.life})`);
        pX.beginPath(); pX.moveTo(s.x, s.y); pX.lineTo(ex, ey);
        pX.strokeStyle = sg; pX.lineWidth = 1.5; pX.stroke();
        s.x += s.speed * Math.cos(s.angle); s.y += s.speed * Math.sin(s.angle);
      }

      const mg = pX.createRadialGradient(mx, my, 0, mx, my, 80);
      mg.addColorStop(0, 'rgba(167,139,250,0.08)'); mg.addColorStop(1, 'transparent');
      pX.beginPath(); pX.arc(mx, my, 80, 0, Math.PI * 2); pX.fillStyle = mg; pX.fill();

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); clearInterval(shootInterval); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', onMove); };
  }, []);

  return (
    <>
      {/* ── Global styles injected once ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,300&family=Space+Mono:wght@400;700&display=swap');

        .nf-root { cursor: none; }

        /* Cursor */
        #nf-cursor {
          position: fixed; width: 10px; height: 10px;
          background: rgba(167,139,250,0.9); border-radius: 50%;
          pointer-events: none; z-index: 9999;
          transform: translate(-50%,-50%);
          transition: transform 0.05s;
          box-shadow: 0 0 15px rgba(167,139,250,0.8);
        }
        #nf-ring {
          position: fixed; width: 36px; height: 36px;
          border: 1px solid rgba(167,139,250,0.4); border-radius: 50%;
          pointer-events: none; z-index: 9998;
          transform: translate(-50%,-50%);
          transition: transform 0.12s cubic-bezier(0.16,1,0.3,1), width 0.2s, height 0.2s, opacity 0.2s;
        }

        /* Noise */
        .nf-noise {
          position: fixed; inset: 0; z-index: 2; pointer-events: none; opacity: 0.04;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-size: 200px;
          animation: nfNoiseDrift 0.08s steps(1) infinite;
        }
        @keyframes nfNoiseDrift {
          0%   { background-position: 0 0 }
          25%  { background-position: -50px 20px }
          50%  { background-position: 30px -40px }
          75%  { background-position: -20px 50px }
          100% { background-position: 0 0 }
        }

        /* Scanline */
        .nf-scanline {
          position: fixed; inset: 0; pointer-events: none; z-index: 3;
          background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.02) 2px, rgba(0,0,0,0.02) 4px);
        }

        /* Data stream */
        .nf-stream {
          position: fixed; top: 0; bottom: 0; width: 24px;
          overflow: hidden; pointer-events: none; z-index: 4; opacity: 0.12;
        }
        .nf-stream-l { left: 8px; }
        .nf-stream-r { right: 8px; }

        /* Ghost */
        .nf-ghost-wrap {
          position: relative; display: flex; align-items: center; justify-content: center;
          margin-bottom: 28px;
          animation: nfGhostFloat 4s ease-in-out infinite;
        }
        @keyframes nfGhostFloat {
          0%,100% { transform: translateY(0) rotate(-2deg); }
          50%      { transform: translateY(-14px) rotate(2deg); }
        }
        .nf-aura {
          position: absolute; border-radius: 50%;
          border: 1px solid rgba(167,139,250,0.15);
          animation: nfAuraPulse var(--d, 3s) ease-in-out infinite;
        }
        @keyframes nfAuraPulse {
          0%,100% { transform: scale(1); opacity: 0.2; }
          50%      { transform: scale(1.12); opacity: 0.6; }
        }
        .nf-ghost-icon {
          width: 88px; height: 88px; border-radius: 28px;
          background: linear-gradient(135deg, rgba(109,40,217,0.5), rgba(79,70,229,0.35));
          border: 1px solid rgba(167,139,250,0.4);
          display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden;
          box-shadow: 0 0 60px rgba(109,40,217,0.5), 0 0 120px rgba(109,40,217,0.2), inset 0 1px 0 rgba(255,255,255,0.12);
        }
        .nf-ghost-icon::before {
          content:''; position: absolute;
          width: 60px; height: 60px; border-radius: 50%;
          background: radial-gradient(circle, rgba(167,139,250,0.3), transparent 70%);
          top: -10px; left: -10px;
          animation: nfInnerGlow 2s ease-in-out infinite;
        }
        @keyframes nfInnerGlow {
          0%,100% { transform: translate(0,0); opacity: 0.5; }
          50%      { transform: translate(15px,10px); opacity: 1; }
        }

        /* Badge */
        .nf-badge {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 8px 20px; border-radius: 999px; margin-bottom: 20px;
          background: rgba(109,40,217,0.15);
          border: 1px solid rgba(167,139,250,0.25);
          backdrop-filter: blur(12px);
          animation: nfFadeUp 0.6s 0.2s both;
        }
        .nf-badge-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #a78bfa;
          animation: nfDotPulse 1.5s ease-in-out infinite;
          box-shadow: 0 0 8px rgba(167,139,250,0.8);
        }
        @keyframes nfDotPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.5); } }
        .nf-badge-text { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(196,181,253,0.8); font-weight: 700; font-family: 'Space Mono', monospace; }

        /* 404 */
        .nf-four-wrap { position: relative; margin-bottom: 12px; animation: nfFadeUp 0.9s 0.3s both; }
        .nf-four-num {
          font-family: 'Playfair Display', serif;
          font-size: clamp(96px, 18vw, 168px);
          font-weight: 900; line-height: 1; letter-spacing: -4px;
          background: linear-gradient(160deg, #f3e8ff 0%, #c084fc 30%, #a78bfa 60%, #6366f1 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          filter: drop-shadow(0 0 50px rgba(147,51,234,0.7)) drop-shadow(0 0 100px rgba(109,40,217,0.4));
          position: relative; z-index: 1; user-select: none;
        }
        .nf-four-num::before, .nf-four-num::after {
          content: '404'; position: absolute; top: 0; left: 0;
          background: linear-gradient(160deg,#f3e8ff,#c084fc,#a78bfa,#6366f1);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          font-family: 'Playfair Display', serif; font-size: inherit; font-weight: 900; letter-spacing: -4px;
        }
        .nf-four-num::before { animation: nfGlitchA 4s 1.5s ease-in-out infinite; clip-path: polygon(0 20%,100% 15%,100% 45%,0 50%); }
        .nf-four-num::after  { animation: nfGlitchB 4s 1.5s ease-in-out infinite; clip-path: polygon(0 55%,100% 50%,100% 75%,0 80%); }
        @keyframes nfGlitchA {
          0%,92%,100%{ transform:translate(0); opacity:0 }
          93%{ transform:translate(-4px,1px); opacity:1; filter:hue-rotate(180deg) }
          95%{ transform:translate(3px,-2px); opacity:0.8 }
          97%{ transform:translate(-2px,1px); opacity:1 }
          99%{ transform:translate(0); opacity:0 }
        }
        @keyframes nfGlitchB {
          0%,92%,100%{ transform:translate(0); opacity:0 }
          93%{ transform:translate(4px,-1px); opacity:1; filter:hue-rotate(-180deg) }
          96%{ transform:translate(-3px,2px); opacity:0.8 }
          98%{ transform:translate(2px,-1px); opacity:1 }
          99%{ transform:translate(0); opacity:0 }
        }
        .nf-glow-line {
          position: absolute; bottom: -4px; left: 50%; transform: translateX(-50%);
          height: 2px; width: 55%; border-radius: 2px;
          background: linear-gradient(90deg, transparent, rgba(167,139,250,0.9), transparent);
          animation: nfGlowPulse 2.5s ease-in-out infinite;
        }
        @keyframes nfGlowPulse { 0%,100%{opacity:0.4;width:40%} 50%{opacity:1;width:65%} }

        /* Headline */
        .nf-headline {
          font-family: 'Playfair Display', serif;
          font-size: clamp(24px, 4vw, 40px);
          font-weight: 900; color: rgba(255,255,255,0.92);
          text-align: center; line-height: 1.2; margin-bottom: 16px;
          animation: nfFadeUp 0.8s 0.45s both;
        }
        .nf-headline em {
          font-style: italic; font-weight: 300;
          background: linear-gradient(120deg,#e9d5ff,#c084fc,#818cf8);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }

        /* Sub */
        .nf-sub {
          font-size: 13px; color: rgba(255,255,255,0.38);
          text-align: center; line-height: 1.8; max-width: 360px; margin-bottom: 40px;
          font-family: 'Space Mono', monospace;
          animation: nfFadeUp 0.7s 0.55s both;
        }

        /* Buttons */
        .nf-btns { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; margin-bottom: 48px; animation: nfFadeUp 0.7s 0.65s both; }
        .nf-btn-primary {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 14px 28px; border-radius: 999px;
          background: linear-gradient(135deg,#7c3aed,#6366f1,#8b5cf6);
          color: #fff; font-family: 'Space Mono', monospace; font-size: 13px; font-weight: 700;
          text-decoration: none; border: 1px solid rgba(255,255,255,0.12);
          box-shadow: 0 0 40px rgba(124,58,237,0.45), inset 0 1px 0 rgba(255,255,255,0.12);
          transition: all 0.25s; position: relative; overflow: hidden;
        }
        .nf-btn-primary::before {
          content:''; position:absolute; top:0; left:-100%; width:60%; height:100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
          transition: left 0.5s;
        }
        .nf-btn-primary:hover { box-shadow: 0 0 80px rgba(124,58,237,0.7), 0 0 30px rgba(99,102,241,0.5), inset 0 1px 0 rgba(255,255,255,0.15); transform: translateY(-2px); }
        .nf-btn-primary:hover::before { left: 150%; }
        .nf-btn-primary .nf-arrow { display:inline-block; animation: nfArrowBounce 1.5s ease-in-out infinite; }
        @keyframes nfArrowBounce { 0%,100%{transform:translateX(0)} 50%{transform:translateX(4px)} }

        .nf-btn-ghost {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 14px 28px; border-radius: 999px;
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.65); font-family: 'Space Mono', monospace; font-size: 13px;
          text-decoration: none; border: 1px solid rgba(255,255,255,0.1);
          backdrop-filter: blur(12px); transition: all 0.25s;
        }
        .nf-btn-ghost:hover { background: rgba(255,255,255,0.09); color: rgba(255,255,255,0.9); border-color: rgba(167,139,250,0.4); transform: translateY(-2px); }

        /* Divider */
        .nf-divider { display:flex; align-items:center; gap:16px; width:100%; max-width:320px; margin-bottom:48px; animation: nfFadeUp 0.6s 0.75s both; }
        .nf-div-l { flex:1; height:1px; background: linear-gradient(90deg,transparent,rgba(167,139,250,0.2)); }
        .nf-div-r { flex:1; height:1px; background: linear-gradient(90deg,rgba(167,139,250,0.2),transparent); }
        .nf-div-text { font-size:9px; letter-spacing:0.25em; text-transform:uppercase; color:rgba(255,255,255,0.18); white-space:nowrap; font-family:'Space Mono',monospace; }

        /* Card */
        .nf-card-wrap { width:100%; max-width:400px; position:relative; animation: nfFadeUp 1s 0.85s both; }
        .nf-card-border {
          position:absolute; inset:-1px; border-radius:28px;
          background: linear-gradient(135deg,rgba(109,40,217,0.6),rgba(99,102,241,0.4),rgba(236,72,153,0.25),rgba(109,40,217,0.6));
          background-size: 300% 300%;
          animation: nfBorderFlow 5s linear infinite;
        }
        @keyframes nfBorderFlow { 0%{background-position:0% 0%} 100%{background-position:300% 300%} }
        .nf-card {
          position:relative; border-radius:28px;
          background: rgba(10,7,22,0.9);
          border: 1px solid rgba(255,255,255,0.06);
          backdrop-filter: blur(30px);
          padding: 28px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.7);
        }
        .nf-card-header { display:flex; align-items:center; gap:12px; margin-bottom:16px; }
        .nf-card-icon {
          width:36px; height:36px; border-radius:12px;
          background:rgba(109,40,217,0.25); border:1px solid rgba(167,139,250,0.3);
          display:flex; align-items:center; justify-content:center;
          animation: nfHeartbeat 2.5s ease-in-out infinite;
        }
        @keyframes nfHeartbeat { 0%,100%{box-shadow:0 0 0 rgba(167,139,250,0)} 50%{box-shadow:0 0 20px rgba(167,139,250,0.5)} }
        .nf-card-title { font-size:13px; color:rgba(255,255,255,0.7); font-weight:700; font-family:'Space Mono',monospace; }
        .nf-online { margin-left:auto; display:flex; align-items:center; gap:6px; font-size:9px; letter-spacing:0.15em; text-transform:uppercase; color:rgba(52,211,153,0.8); font-family:'Space Mono',monospace; }
        .nf-online-dot { width:6px; height:6px; border-radius:50%; background:#34d399; animation: nfBlink 1.2s ease-in-out infinite; box-shadow:0 0 8px rgba(52,211,153,0.8); }
        @keyframes nfBlink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        .nf-card-desc { font-size:12px; color:rgba(255,255,255,0.35); line-height:1.7; margin-bottom:20px; font-family:'Space Mono',monospace; }
        .nf-name-buddy { color:rgba(167,139,250,0.8); font-weight:700; }
        .nf-name-sage   { color:rgba(129,211,193,0.8); font-weight:700; }
        .nf-name-mother { color:rgba(251,182,206,0.8); font-weight:700; }

        /* Companions */
        .nf-companions { display:flex; gap:10px; margin-bottom:20px; }
        .nf-companion {
          flex:1; border-radius:16px; padding:12px 8px;
          display:flex; flex-direction:column; align-items:center; gap:6px;
          background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
          cursor:pointer; transition:all 0.2s; text-decoration:none;
        }
        .nf-companion:hover { transform:translateY(-4px); border-color:rgba(167,139,250,0.4); background:rgba(167,139,250,0.08); }
        .nf-companion-emoji { font-size:20px; line-height:1; }
        .nf-companion-name { font-size:10px; color:rgba(255,255,255,0.45); letter-spacing:0.1em; text-transform:uppercase; font-family:'Space Mono',monospace; }

        .nf-card-cta {
          display:inline-flex; align-items:center; gap:8px;
          font-size:10px; letter-spacing:0.2em; text-transform:uppercase; font-weight:700;
          color:rgba(167,139,250,0.75); text-decoration:none; transition:color 0.2s; font-family:'Space Mono',monospace;
        }
        .nf-card-cta:hover { color:rgba(196,181,253,1); }
        .nf-card-cta .nf-arrow { animation: nfArrowBounce 1.5s ease-in-out infinite; }

        @keyframes nfFadeUp {
          from { opacity:0; transform:translateY(24px); filter:blur(6px); }
          to   { opacity:1; transform:translateY(0);    filter:blur(0); }
        }
        @keyframes nfBlink { 0%,100%{opacity:1} 50%{opacity:0.3} }
      `}</style>

      <div className="nf-root" style={{ minHeight: '100vh', background: '#060410', overflowX: 'hidden', position: 'relative' }}>

        {/* ── Canvas layers ── */}
        <canvas ref={bgCanvasRef} style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 0 }} />
        <canvas ref={pCanvasRef}  style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 1 }} />

        {/* ── Noise + scanline ── */}
        <div className="nf-noise" />
        <div className="nf-scanline" />

        {/* ── Custom cursor ── */}
        <div id="nf-cursor" ref={cursorRef} />
        <div id="nf-ring"   ref={ringRef}   />

        {/* ── Data streams ── */}
        <div className="nf-stream nf-stream-l" ref={streamLRef} />
        <div className="nf-stream nf-stream-r" ref={streamRRef} />

        {/* ── Main page ── */}
        <div style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>

          {/* Ghost icon */}
          <div className="nf-ghost-wrap">
            <div className="nf-aura" style={{ width: 100, height: 100, ['--d' as string]: '3s' }} />
            <div className="nf-aura" style={{ width: 135, height: 135, ['--d' as string]: '4s', animationDelay: '0.4s' }} />
            <div className="nf-aura" style={{ width: 172, height: 172, ['--d' as string]: '5s', animationDelay: '0.9s' }} />
            <div className="nf-aura" style={{ width: 210, height: 210, ['--d' as string]: '6s', animationDelay: '1.5s' }} />
            <div className="nf-ghost-icon">
              <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="rgba(216,180,254,0.95)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 1 8 8v12l-4-2-2 2-2-2-2 2-2-2-4 2V10a8 8 0 0 1 8-8z" />
              </svg>
            </div>
          </div>

          {/* Badge */}
          <div className="nf-badge">
            <div className="nf-badge-dot" />
            <span className="nf-badge-text">Page not found</span>
          </div>

          {/* 404 */}
          <div className="nf-four-wrap">
            <div className="nf-four-num">404</div>
            <div className="nf-glow-line" />
          </div>

          {/* Headline */}
          <h1 className="nf-headline">
            You&apos;ve wandered into<br /><em>the void.</em>
          </h1>

          {/* Sub */}
          <p className="nf-sub">
            This page doesn&apos;t exist — or maybe it vanished into the cosmos. Let us carry you back to somewhere safe.
          </p>

          {/* Buttons */}
          <div className="nf-btns">
            <Link href="/" className="nf-btn-primary">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Back to Home
              <span className="nf-arrow">→</span>
            </Link>
            <Link href="/dashboard" className="nf-btn-ghost">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,0.8)" strokeWidth="2" strokeLinecap="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              My Dashboard
            </Link>
          </div>

          {/* Divider */}
          <div className="nf-divider">
            <div className="nf-div-l" />
            <span className="nf-div-text">InnerHug · Your Safe Space</span>
            <div className="nf-div-r" />
          </div>

          {/* Card */}
          <div className="nf-card-wrap">
            <div className="nf-card-border" />
            <div className="nf-card">
              <div className="nf-card-header">
                <div className="nf-card-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,0.9)" strokeWidth="2" strokeLinecap="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <span className="nf-card-title">Still feeling lost?</span>
                <div className="nf-online">
                  <div className="nf-online-dot" />
                  Online
                </div>
              </div>
              <p className="nf-card-desc">
                Reach out to <span className="nf-name-buddy">Buddy</span>, <span className="nf-name-sage">Sage</span>, or <span className="nf-name-mother">Mother</span> — our AI companions are always here to guide you back.
              </p>
              <div className="nf-companions">
                <Link href="/chat/buddy" className="nf-companion">
                  <span className="nf-companion-emoji">🌟</span>
                  <span className="nf-companion-name">Buddy</span>
                </Link>
                <Link href="/chat/sage" className="nf-companion">
                  <span className="nf-companion-emoji">🌿</span>
                  <span className="nf-companion-name">Sage</span>
                </Link>
                <Link href="/chat/mother" className="nf-companion">
                  <span className="nf-companion-emoji">🌸</span>
                  <span className="nf-companion-name">Mother</span>
                </Link>
              </div>
              <Link href="/login" className="nf-card-cta">
                Start a conversation <span className="nf-arrow">→</span>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}