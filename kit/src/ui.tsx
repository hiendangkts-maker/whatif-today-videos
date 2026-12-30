import React from 'react';
import {useCurrentFrame, interpolate, spring, useVideoConfig, Easing, random, AbsoluteFill} from 'remotion';
export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const C = {yellow: '#ffd23f', red: '#ff4b55', green: '#33d17a', navy: '#0f1b33', ink: '#121826', white: '#ffffff', orange: '#ff9f1c', teal: '#1f8a8a'};

// Moving camera: every shot always moves a little
export const Camera: React.FC<{preset: string; dur: number; children: React.ReactNode}> = ({preset, dur, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  let s = 1, x = 0, y = 0, r = 0;
  switch (preset) {
    case 'pushIn': s = 1.02 + 0.12 * p; break;
    case 'pullOut': s = 1.16 - 0.12 * p; break;
    case 'panL': s = 1.1; x = 50 - 100 * p; break;
    case 'panR': s = 1.1; x = -50 + 100 * p; break;
    case 'orbit': s = 1.08 + 0.04 * p; r = -2 + 4 * p; x = -20 + 40 * p; break;
    case 'orbitR': s = 1.08 + 0.04 * p; r = 2 - 4 * p; x = 20 - 40 * p; break;
    case 'tiltDown': s = 1.12; y = 80 - 160 * p; break;
    case 'follow': s = 1.1 + 0.08 * p; x = 40 - 80 * p; break;
    case 'shake': {
      const k = Math.max(0, 1 - f / 18);
      s = 1.1 + 0.04 * p; x = (random(`x${f}`) - 0.5) * 40 * k; y = (random(`y${f}`) - 0.5) * 40 * k; r = (random(`r${f}`) - 0.5) * 3 * k; break;
    }
  }
  return <div style={{position: 'absolute', inset: 0, transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`, transformOrigin: '50% 45%'}}>{children}</div>;
};

export const Tag: React.FC<{text: string; color?: string}> = ({text, color}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f - 2, fps, config: {damping: 12, stiffness: 200}});
  const bg = color === 'red' ? C.red : color === 'green' ? C.green : 'rgba(15,27,51,.88)';
  const border = color ? 'none' : `4px solid ${C.yellow}`;
  const fg = color ? '#fff' : C.yellow;
  return (
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${s})`}}>
      <div style={{background: bg, border, color: fg, fontWeight: 800, fontSize: 46, padding: '10px 32px', borderRadius: 18, letterSpacing: 1, boxShadow: '0 8px 24px rgba(0,0,0,.35)'}}>{text}</div>
    </div>
  );
};

const fmt = (n: number) => Math.round(n).toLocaleString('de-DE');
export const StatCard: React.FC<{label: string; value: number; from?: number; unit: string; color?: string; dur: number; top?: number}> = ({label, value, from, unit, color, dur, top = 360}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 14}});
  const v = from === undefined ? value : interpolate(f, [4, Math.min(dur - 4, 40)], [from, value], {...clamp, easing: Easing.out(Easing.cubic)});
  const max = Math.max(value, from ?? 0, 1);
  const bar = color === 'red' ? C.red : C.yellow;
  return (
    <div style={{position: 'absolute', top, left: 70, transform: `translateX(${(1 - s) * -60}px)`, opacity: s}}>
      <div style={{background: 'rgba(12,22,42,.92)', border: '3px solid rgba(255,255,255,.18)', borderRadius: 22, padding: '18px 28px 20px', minWidth: 400, boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
        <div style={{fontSize: 26, fontWeight: 800, color: '#c9d6ea', letterSpacing: 1}}><span style={{color: bar}}>— </span>{label}</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
          <div style={{fontSize: 104, fontWeight: 800, color: color === 'red' ? C.red : '#fff', lineHeight: 1.05}}>{fmt(v)}</div>
          <div style={{fontSize: 32, fontWeight: 800, color: bar}}>{unit}</div>
        </div>
        <div style={{height: 12, background: 'rgba(255,255,255,.12)', borderRadius: 6, marginTop: 8}}><div style={{height: 12, width: `${(v / max) * 100}%`, background: bar, borderRadius: 6}} /></div>
      </div>
    </div>
  );
};

export const Onomato: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f - 3, fps, config: {damping: 7, stiffness: 220}});
  const wob = Math.sin(f / 2) * 3 * Math.max(0, 1 - f / 20);
  return (
    <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', transform: `scale(${s}) rotate(${-6 + wob}deg)`}}>
      <span style={{fontSize: 150, fontWeight: 800, color: '#fff', WebkitTextStroke: '10px ' + C.red, paintOrder: 'stroke', textShadow: '0 10px 0 rgba(0,0,0,.25)'}}>{text}</span>
    </div>
  );
};

export const Bubble: React.FC<{text: string; x?: number; y?: number}> = ({text, x = 540, y = 430}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 12}});
  return (
    <div style={{position: 'absolute', left: x - 380, width: 760, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'relative', background: '#fff', color: C.ink, fontWeight: 800, fontSize: 52, padding: '22px 36px', borderRadius: 40, boxShadow: '0 10px 0 rgba(0,0,0,.2)', textAlign: 'center'}}>
        {text}
        <div style={{position: 'absolute', bottom: -34, left: '50%', marginLeft: -20, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '36px solid #fff'}} />
      </div>
    </div>
  );
};

export const BigText: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f - 2, fps, config: {damping: 9, stiffness: 160}});
  return <div style={{position: 'absolute', top: 380, left: 0, right: 0, textAlign: 'center', transform: `scale(${s})`}}><span style={{fontSize: 200, fontWeight: 800, color: C.yellow, WebkitTextStroke: '12px ' + C.ink, paintOrder: 'stroke'}}>{text}</span></div>;
};

export const Flash: React.FC<{frames?: number}> = ({frames = 5}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, frames], [0.85, 0], clamp);
  return <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: o}} />;
};

// subtitles: 2-4 words, centered, active word yellow
type W = {t: number; d: number; w: string};
export const Subtitles: React.FC<{words: W[]}> = ({words}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const t = f / fps;
  const groups: W[][] = []; let cur: W[] = [];
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && (cur.length >= 4 || w.t - (prev.t + prev.d) > 0.18)) { groups.push(cur); cur = []; }
    cur.push(w);
  });
  if (cur.length) groups.push(cur);
  const g = groups.find((g) => t >= g[0].t - 0.05 && t < g[g.length - 1].t + g[g.length - 1].d + 0.12);
  if (!g) return null;
  let ai = -1; g.forEach((w, i) => { if (t >= w.t) ai = i; });
  const pop = spring({frame: Math.round((t - g[0].t) * fps), fps, config: {damping: 14, stiffness: 240}});
  return (
    <div style={{position: 'absolute', top: 1400, left: 70, right: 170, textAlign: 'center', transform: `scale(${0.9 + 0.1 * pop})`}}>
      {g.map((w, i) => (
        <span key={i} style={{display: 'inline-block', margin: '0 10px', fontSize: 64, fontWeight: 800, color: i === ai ? C.yellow : '#fff', WebkitTextStroke: '9px #0b0f18', paintOrder: 'stroke', textShadow: '0 6px 12px rgba(0,0,0,.45)'}}>{w.w}</span>
      ))}
    </div>
  );
};

/* lỗ mắt thần: khung tối bao quanh, chỉ chừa một vòng tròn ở giữa */
export const Peephole: React.FC = () => {
  const f = useCurrentFrame();
  const r = 470 + Math.sin(f / 9) * 7;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 46%, rgba(0,0,0,0) ${r - 150}px, rgba(0,0,0,0.5) ${r - 40}px, rgba(0,0,0,0.97) ${r}px)`}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(255,220,160,0.08) 0px, rgba(0,0,0,0) 420px)'}} />
    </AbsoluteFill>
  );
};

/* tối bốn góc cho cảnh kinh dị */
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background:
    `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 36%, rgba(0,0,0,${strength * 0.55}) 72%, rgba(0,0,0,${strength}) 100%)`}} />
);

/* thẻ LUẬT 1/2/3 cho phong cách What If */
export const RuleCard: React.FC<{n: number; text: string}> = ({n, text}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 15, stiffness: 190}});
  const slide = interpolate(pop, [0, 1], [70, 0]);
  return (
    <div style={{position: 'absolute', top: 430, left: 70, right: 170, transform: `translateY(${slide}px)`, opacity: Math.min(1, pop * 1.6)}}>
      <div style={{display: 'inline-block', background: C.yellow, color: '#0b0f18', fontWeight: 800, fontSize: 40,
        letterSpacing: 2, padding: '10px 26px', borderRadius: 12, marginBottom: 18}}>LUẬT {n}</div>
      <div style={{fontSize: 68, lineHeight: 1.18, fontWeight: 800, color: '#fff',
        WebkitTextStroke: '10px #0b0f18', paintOrder: 'stroke', textShadow: '0 8px 18px rgba(0,0,0,.6)'}}>{text}</div>
    </div>
  );
};

/* hai lựa chọn ở cuối phim */
export const Choice: React.FC<{options: string[]}> = ({options}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 700, left: 80, right: 170}}>
      {options.map((o, i) => {
        const pop = spring({frame: f - i * 7, fps, config: {damping: 15, stiffness: 200}});
        const pulse = 1 + 0.02 * Math.sin((f - i * 9) / 7);
        return (
          <div key={i} style={{transform: `scale(${(0.86 + 0.14 * pop) * pulse})`, opacity: Math.min(1, pop * 1.6),
            background: i === 0 ? 'rgba(14,20,34,.92)' : 'rgba(44,14,18,.92)',
            border: `6px solid ${i === 0 ? '#9fb4e0' : C.red}`, borderRadius: 22, padding: '26px 30px', marginBottom: 26,
            fontSize: 58, fontWeight: 800, color: '#fff', textAlign: 'center'}}>{o}</div>
        );
      })}
    </div>
  );
};
