import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, interpolate, Easing, spring, useVideoConfig} from 'remotion';
import {CamRig, Lights, Character, Egg, Carton, Car, City, Dummy, M, lerp, ease} from './models';
import {SCENES_LIE} from './scenes_lie';
import {SCENES_HORROR} from './scenes_horror';
import {SCENES_SHOP} from './scenes_shop';
import {SCENES_CITY} from './scenes_city';
import {SCENES_BUS} from './scenes_bus';
import {SCENES_NAMES} from './scenes_names';
import {SCENES_POWER} from './scenes_power';
import {SCENES_VE} from './scenes_ve';
import {SCENES_COM} from './scenes_com';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W: React.FC<{children: React.ReactNode}> = ({children}) => <>{children}</>;

// car interior set (character in seat, side window with passing city)
const Interior: React.FC<{who: string; speed?: number}> = ({who, speed = 0.25}) => {
  const f = useCurrentFrame();
  return (
    <group>
      <mesh position={[0, 0, -2.2]} receiveShadow><boxGeometry args={[3.2, 4.2, 0.8]} /><M c="#24596a" r={0.8} /></mesh>
      <mesh position={[0, 2.4, -2.1]}><boxGeometry args={[1.6, 0.9, 0.7]} /><M c="#24596a" r={0.8} /></mesh>
      <mesh position={[0, 0, -6]}><planeGeometry args={[30, 30]} /><M c="#0d2f38" /></mesh>
      {/* window opening behind */}
      <mesh position={[0, 3.6, -5.9]}><planeGeometry args={[14, 5]} /><M c="#ffb38a" e="#ff9e7a" ei={0.5} /></mesh>
      {Array.from({length: 10}).map((_, i) => { const x = (((i * 3 - f * speed) % 30) + 30) % 30 - 15; const h = 1.5 + (i * 7 % 5) * 0.5; return <mesh key={i} position={[x, 1.3 + h / 2, -5.8]}><boxGeometry args={[2.2, h, 0.1]} /><M c={i % 2 ? '#7b4b7a' : '#5c3a6e'} e={i % 2 ? '#7b4b7a' : '#5c3a6e'} ei={0.4} /></mesh>; })}
      <mesh position={[0, 6.2, -5.7]}><boxGeometry args={[14, 0.5, 0.3]} /><M c="#0a1f25" /></mesh>
      <mesh position={[0, 1.05, -5.7]}><boxGeometry args={[14, 0.5, 0.3]} /><M c="#0a1f25" /></mesh>
      {who === 'long' && <group position={[0, -1.7, 1.6]} rotation={[-1.1, 0, 0]}>
        <mesh castShadow><torusGeometry args={[1.3, 0.12, 14, 48]} /><M c="#1f2a33" r={0.4} /></mesh>
        <mesh><cylinderGeometry args={[0.35, 0.35, 0.15, 24]} /><M c="#1f2a33" /></mesh>
        <mesh rotation={[0, 0, 0]} position={[0, 0.6, 0]}><boxGeometry args={[0.15, 1.2, 0.1]} /><M c="#1f2a33" /></mesh>
      </group>}
    </group>
  );
};

export const Face: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const v = shot.cam || 'a';
  const cams: Record<string, any> = {
    a: {from: [0.2, 0.3, 4.6], to: [0, 0.2, 3.6], look: [0, 0, 0]},
    b: {from: [1.6, 0.5, 4.0], to: [0.8, 0.3, 3.4], look: [0, 0, 0]},
    c: {from: [-1.4, -0.2, 3.8], to: [-0.6, 0.1, 3.2], look: [0, 0.1, 0]},
    d: {from: [0, 0.1, 3.0], to: [0, 0.1, 2.5], look: [0, 0, 0], shake: 0.15},
  };
  const c = cams[v];
  return (
    <W>
      <Lights bg="#0d2f38" sky="#ffe0c2" ground="#13424d" sun={[3, 5, 6]} intensity={1.5} />
      <pointLight position={[-3, 2, 2]} color="#ff9e7a" intensity={8} distance={10} />
      <CamRig k={1.85} {...c} dur={dur} />
      <Interior who={shot.who} />
      <Character who={shot.who} expr={shot.expr} pos={[0, -0.2, 0]} />
      {shot.expr === 'whistle' && [0, 1, 2].map((i) => { const t = ((f + i * 10) % 30) / 30; return <mesh key={i} position={[0.6 + t * 1.2, 0 + t * 1.6, 0.8]} scale={0.12 * (1 - t * 0.5)}><sphereGeometry args={[1, 10, 8]} /><M c="#ffd23f" e="#ffd23f" ei={0.6} /></mesh>; })}
      {shot.expr === 'give' && <group position={[lerp(2.8, 1.25, ease(Math.min(1, f / 25))), -2.0, 1.3]} rotation={[0, 0, 0.35]}>
        <mesh><boxGeometry args={[0.5, 2.4, 0.06]} /><M c="#2a2d34" /></mesh>
        <mesh position={[0, -1.3, 0]}><boxGeometry args={[0.6, 0.5, 0.12]} /><M c="#c3c9d3" m={0.7} r={0.25} /></mesh>
      </group>}
    </W>
  );
};

// dashboard POV
const DashSet: React.FC<{speed: number; scale?: number}> = ({speed}) => {
  const f = useCurrentFrame();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, -40]} receiveShadow><planeGeometry args={[14, 120]} /><M c="#4a4e5a" r={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.05, -40]}><planeGeometry args={[200, 120]} /><M c="#c98f7a" r={1} /></mesh>
      {Array.from({length: 12}).map((_, i) => { const z = -(((i * 8 + f * speed) % 96)) - 4; return <mesh key={i} position={[0, -2.98, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.3, 3]} /><M c="#fff" /></mesh>; })}
      {Array.from({length: 7}).map((_, i) => <mesh key={'m' + i} position={[-60 + i * 20, 2, -90]}><coneGeometry args={[14, 18, 5]} /><M c={i % 2 ? '#7b4b7a' : '#8f5a83'} r={1} /></mesh>)}
      {/* dashboard */}
      <mesh position={[0, -1.35, -0.6]} receiveShadow castShadow><boxGeometry args={[9, 0.6, 3.2]} /><M c="#1d4a55" r={0.7} /></mesh>
      <mesh position={[0, -1.03, -2.1]} rotation={[0.2, 0, 0]}><boxGeometry args={[9, 0.12, 0.3]} /><M c="#4cc9c0" e="#4cc9c0" ei={0.3} /></mesh>
      {/* A-pillars + roof */}
      <mesh position={[-4.2, 1.5, -2.5]} rotation={[0, 0, -0.35]}><boxGeometry args={[0.5, 7, 0.5]} /><M c="#0c2a32" /></mesh>
      <mesh position={[4.2, 1.5, -2.5]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.5, 7, 0.5]} /><M c="#0c2a32" /></mesh>
      <mesh position={[0, 4.6, -2.5]}><boxGeometry args={[12, 0.8, 1]} /><M c="#0c2a32" /></mesh>
    </group>
  );
};

export const Dash: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const place = shot.state === 'place', slide = shot.state === 'slide';
  const d1 = place ? spring({frame: f - 2, fps, config: {damping: 9}}) : 1;
  const d2 = place ? spring({frame: f - 8, fps, config: {damping: 9}}) : 1;
  const sl = slide ? interpolate(f, [4, dur], [0, 1], {...cl, easing: Easing.in(Easing.quad)}) : 0;
  return (
    <W>
      <Lights bg="#ffb38a" sky="#ffe9d6" ground="#1d4a55" sun={[2, 8, 4]} fog={[30, 110]} />
      <CamRig k={1.5} from={[0, 0.6, 4.2]} to={slide ? [0.6, 0.2, 3.0] : [0, 0.3, 3.2]} look={[0, -0.6, -0.8]} dur={dur} shake={slide ? 0.12 : 0} />
      <DashSet speed={slide ? 0 : 1.6} />
      <Carton pos={[0, -0.85, -0.4]} s={0.55} />
      <Egg pos={[-0.44, -0.45 + (1 - d1) * 3, -0.4]} s={0.42} band />
      <Egg pos={[0.44 + sl * 0.2, -0.45 + (1 - d2) * 3 + sl * 0.8, -0.4 - sl * 1.8]} rot={[-sl * 2.5, 0, sl * 0.6]} s={0.42} />
    </W>
  );
};

export const EggMacro: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const band = shot.which !== 'free';
  const wig = shot.which === 'wiggle' ? Math.sin(f * 1.3) * 0.2 * Math.max(0, 1 - f / 28) : shot.which === 'free' ? Math.sin(f / 4) * 0.06 : 0;
  const v = shot.cam === 'b' ? {from: [-2.5, 1.6, 4], to: [-1.2, 1.1, 3.2]} : {from: [2.5, 1.4, 4.2], to: [1.0, 1.0, 3.2]};
  return (
    <W>
      <Lights bg={band ? '#103b3b' : '#3b1218'} sky="#ffffff" ground={band ? '#1f8a8a' : '#8a3a44'} sun={[3, 6, 4]} />
      <spotLight position={[0, 6, 2]} angle={0.5} penumbra={0.6} intensity={30} castShadow />
      <CamRig k={1.6} {...(v as any)} look={[0, 0.3, 0]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow><circleGeometry args={[6, 48]} /><M c={band ? '#1a5555' : '#5a1f27'} r={0.9} /></mesh>
      <Carton pos={[0, 0, 0]} s={0.9} />
      <Egg pos={[0.72, 0.55, 0]} rot={[0, f * 0.01, wig]} s={0.72} band={band} />
      {shot.which === 'wiggle' && <mesh position={[1.6, 1.7, 0.4]}><sphereGeometry args={[0.3, 20, 16]} /><M c="#33d17a" e="#33d17a" ei={0.4} /></mesh>}
    </W>
  );
};

export const Street: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const stop = shot.state === 'stop';
  let off = 0; for (let i = 0; i < f; i++) off += stop ? interpolate(i, [0, 12], [0.9, 0], cl) : 0.9;
  const pitch = stop ? interpolate(f, [0, 6, 16, 26], [0, 0.07, -0.02, 0], cl) : Math.sin(f / 3) * 0.005;
  const cam = stop ? {from: [7, 2, 7], to: [5, 1.5, 9], look: [0.5, 1, 0]} : {from: [-6, 1.2, 8], to: [2, 2.2, 10], look: [0, 1.2, 0]};
  return (
    <W>
      <Lights bg="#ff9e7a" sky="#ffd29a" ground="#3d3a4b" sun={[-6, 7, 8]} fog={[25, 70]} />
      <CamRig k={1.6} {...(cam as any)} dur={dur} shake={stop ? 0.1 : 0} />
      <City off={off} />
      <Car pos={[0, 0, 1.6]} wheel={-off * 1.7} pitch={pitch} />
      {stop && f < 20 && [0, 1, 2].map((i) => <mesh key={i} position={[-3.2 - i * 0.6 - f * 0.05, 0.4, 1.6 + (i - 1) * 0.6]} scale={0.4 + f * 0.04}><sphereGeometry args={[1, 12, 10]} /><M c="#ffffff" o={0.5 * (1 - f / 20)} /></mesh>)}
    </W>
  );
};

export const Top: React.FC<{shot: any; dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const p = f / dur;
  return (
    <W>
      <Lights bg="#9bc27a" sky="#ffffff" ground="#9bc27a" sun={[4, 10, 3]} />
      <CamRig k={1.0} from={[0, 22, 6]} to={[0, 16, 3]} look={[0, 0, -1]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><M c="#9bc27a" r={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[6, 80]} /><M c="#55525f" r={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -3]} receiveShadow><planeGeometry args={[80, 5]} /><M c="#55525f" r={0.9} /></mesh>
      {Array.from({length: 7}).map((_, i) => <mesh key={i} position={[-2.4 + i * 0.8, 0.02, 0.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.45, 1]} /><M c="#fff" /></mesh>)}
      {[[-7, -9], [7, -10], [-7, 6], [7, 7], [-12, 2], [12, -3]].map(([x, z], i) => <mesh key={i} position={[x, 1, z]} castShadow><icosahedronGeometry args={[1.6, 0]} /><M c="#4f8a3e" r={0.9} /></mesh>)}
      <Car pos={[1.4, 0, lerp(7, 1.5, ease(p))]} rot={[0, Math.PI / 2, 0]} s={0.6} wheel={-f * 0.3} />
      <group position={[lerp(-9, 1.4, Math.min(1, p * 1.4)), 0, -2]} rotation={[0, 0, 0]}>
        <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[1.6, 0.4, 0.35]} /><M c="#2b2d42" /></mesh>
        {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.15, 16]} /><M c="#111" /></mesh>)}
        <mesh position={[0, 1.2, 0]} castShadow><sphereGeometry args={[0.35, 16, 12]} /><M c="#ffd23f" r={0.3} /></mesh>
      </group>
    </W>
  );
};

export const Wheel: React.FC<{shot: any; dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const rot = interpolate(f, [0, 16], [0, 1.6], {...cl, easing: Easing.out(Easing.quad)});
  return (
    <W>
      <Lights bg="#2d2a3a" sky="#ffd29a" ground="#3d3a4b" sun={[-4, 6, 6]} />
      <CamRig k={1.3} from={[-1, 0.5, 3.2]} to={[0.4, 0.4, 2.6]} look={[1.9, 0.5, 1.15]} dur={dur} shake={0.25} fov={45} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><M c="#3d3a4b" r={0.95} /></mesh>
      {[0.85, 1.45].map((z) => <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[-1 - f * 0.08, 0.01, z]}><planeGeometry args={[6 + f * 0.16, 0.35]} /><M c="#111" o={0.7} /></mesh>)}
      <Car pos={[0, 0, 0]} wheel={rot} people={false} />
      {Array.from({length: 6}).map((_, i) => <mesh key={i} position={[1.2 - i * 0.5 - f * 0.04, 0.3 + (i % 2) * 0.2, 1.6]} scale={0.25 + f * 0.03}><sphereGeometry args={[1, 10, 8]} /><M c="#fff" o={Math.max(0, 0.6 - f / 40)} /></mesh>)}
    </W>
  );
};

export const Fly: React.FC<{shot: any; dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const p = f / dur;
  return (
    <W>
      <Lights bg="#ffb38a" sky="#ffe9d6" ground="#1d4a55" sun={[2, 8, 4]} fog={[30, 110]} />
      <CamRig k={1.3} from={[1.2, 0.2, 2.6]} to={[0.4, 0.6, 0.2]} look={[0, 0.4, -2]} dur={dur} />
      <DashSet speed={0} />
      <mesh position={[0, 1.3, -2.6]}><planeGeometry args={[8, 6]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.12} /></mesh>
      <Egg pos={[0.2, lerp(-0.2, 1.1, p), lerp(0.6, -2.2, p)]} rot={[-f * 0.35, f * 0.1, f * 0.2]} s={0.42} />
      {Array.from({length: 5}).map((_, i) => <mesh key={i} position={[0.2 + (i - 2) * 0.12, lerp(-0.2, 1.1, p) - 0.15, lerp(0.6, -2.2, p) + 0.6 + i * 0.15]}><boxGeometry args={[0.02, 0.02, 0.5]} /><M c="#fff" e="#fff" ei={1} o={0.7} /></mesh>)}
    </W>
  );
};

export const Splat: React.FC<{shot: any; dur: number}> = ({dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 10, stiffness: 300}});
  const drip = interpolate(f, [8, 50], [0, 0.8], cl);
  return (
    <W>
      <Lights bg="#ffb38a" sky="#ffe9d6" ground="#1d4a55" sun={[2, 8, 4]} fog={[30, 110]} />
      <CamRig k={1.6} from={[0, 1.1, 1.2]} to={[0.2, 1.2, 0.6]} look={[0, 1.2, -2.6]} dur={dur} shake={0.25} />
      <DashSet speed={0} />
      <group position={[0, 1.2, -2.55]} scale={s}>
        {[[0, 0, 0.9], [0.7, 0.4, 0.45], [-0.75, 0.3, 0.5], [0.5, -0.6, 0.4], [-0.6, -0.5, 0.42], [0.1, 0.8, 0.35]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0]}><circleGeometry args={[r, 24]} /><M c="#fff6e0" r={0.2} e="#fff6e0" ei={0.7} /></mesh>)}
        <mesh position={[0.05, 0.05, 0.12]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.42, 24, 16]} /><M c="#ffb703" r={0.15} /></mesh>
        <mesh position={[0.5, -0.9 - drip / 2, 0.01]}><planeGeometry args={[0.16, drip]} /><M c="#fff6e0" /></mesh>
        <mesh position={[-0.4, -0.8 - drip / 3, 0.01]}><planeGeometry args={[0.13, drip * 0.66]} /><M c="#fff6e0" /></mesh>
        {Array.from({length: 7}).map((_, i) => { const a = i * 0.9; return <mesh key={'c' + i} position={[Math.cos(a) * 1.4, Math.sin(a) * 1.1, 0.005]} rotation={[0, 0, a]}><planeGeometry args={[1.5, 0.03]} /><M c="#ffffff" e="#fff" ei={1} /></mesh>; })}
      </group>
    </W>
  );
};

export const Reveal: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const human = shot.state === 'human';
  const m = human ? interpolate(f, [0, 10], [0, 1], cl) : 0;
  const cam = shot.cam === 'b' ? {from: [0, 1.6, 3.2], to: [0, 1.4, 2.4], look: [0, 1.2, 0]} : human ? {from: [0, 1.8, 6], to: [0, 1.6, 7.5], look: [0, 1.3, 0]} : {from: [2.5, 1.5, 6], to: [1, 1.4, 4.5], look: [0, 1.2, 0]};
  return (
    <W>
      <Lights bg="#0b1426" sky="#6c7fa8" ground="#0b1426" sun={[0, 10, 3]} intensity={0.4} />
      <spotLight position={[0, 8, 2]} angle={0.35} penumbra={0.5} intensity={120} color="#ffe9a8" castShadow />
      <CamRig k={1.45} {...(cam as any)} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[8, 48]} /><M c="#1a2440" r={0.9} /></mesh>
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow><cylinderGeometry args={[1.2, 1.3, 0.4, 40]} /><M c="#2a3658" r={0.5} /></mesh>
      <group scale={1 - m}><Egg pos={[0, 1.4, 0]} rot={[0, f * 0.03, 0]} s={1} /></group>
      <group scale={m}><Dummy pos={[0, 0.4, 0]} s={1} /></group>
    </W>
  );
};

export const XRay: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const body = shot.state === 'body';
  const fwd = body ? interpolate(f, [0, dur], [0, 2.2], {...cl, easing: Easing.in(Easing.quad)}) : 0;
  const cam = body ? {from: [3, 2.5, 7], to: [5, 2.2, 5.5], look: [1, 1.4, 0]} : {from: [-4, 3, 8], to: [-1, 2.6, 8], look: [0, 1.2, 0]};
  return (
    <W>
      <Lights bg="#06182f" sky="#5fb8ff" ground="#06182f" sun={[3, 6, 6]} intensity={0.8} />
      <CamRig k={1.9} {...(cam as any)} dur={dur} />
      <gridHelper args={[40, 40, '#2f7fd1', '#163e6b']} />
      <Car xray />
      {[0.6, 0.3, 0].map((k, i) => <group key={i} position={[0.2 + fwd * (1 - k), 0.45 + fwd * 0.12 * (1 - k), 0.55]} rotation={[0, Math.PI / 2, -fwd * 0.2 * (1 - k)]}><Dummy s={0.62} pose="sit" color={i === 2 ? '#ff4b55' : '#ff8a8a'} /></group>)}
    </W>
  );
};

export const Building: React.FC<{shot: any; dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [8, Math.min(dur - 6, 40)], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  return (
    <W>
      <Lights bg="#9cc9ff" sky="#ffffff" ground="#6a994e" sun={[6, 10, 8]} />
      <CamRig k={1.3} from={[7, 5, 16]} to={[5, 3, 13]} look={[0, 5, 0]} lookTo={[0, 3, 0]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><M c="#6a994e" r={1} /></mesh>
      <mesh position={[-1, 5, -1]} castShadow receiveShadow><boxGeometry args={[6, 10, 4]} /><M c="#e9c46a" r={0.8} /></mesh>
      {[0, 1, 2].map((fl) => <group key={fl}>
        <mesh position={[-1, fl * 3.33 + 3.33, 1.05]}><boxGeometry args={[6.2, 0.2, 0.3]} /><M c="#c9a24a" /></mesh>
        {[-2.6, -1, 0.6].map((x) => <mesh key={x} position={[x, fl * 3.33 + 1.7, 1.02]}><boxGeometry args={[1, 1.4, 0.1]} /><M c="#5fa8d3" r={0.1} m={0.2} /></mesh>)}
      </group>)}
      <mesh position={[3.4, 5, 1]}><boxGeometry args={[0.08, 10, 0.08]} /><M c="#ffffff" e="#fff" ei={0.4} /></mesh>
      {Array.from({length: 11}).map((_, i) => <mesh key={i} position={[3.4, i, 1]}><boxGeometry args={[0.5, 0.06, 0.06]} /><M c="#fff" e="#fff" ei={0.4} /></mesh>)}
      <group position={[1.6, lerp(9.4, 0.4, t), 1.5]} rotation={[0, 0.5, t * 2.2]}><Dummy s={0.55} color="#ff4b55" /></group>
      {t >= 1 && <mesh position={[1.6, 0.2, 1.5]} scale={0.6 + (f % 8) * 0.1}><sphereGeometry args={[1, 12, 8]} /><M c="#ffffff" o={0.35} /></mesh>}
    </W>
  );
};

export const Belt: React.FC<{shot: any; dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const lean = interpolate(f % 40, [0, 7, 18, 39], [0, 0.35, 0.22, 0], cl);
  return (
    <W>
      <Lights bg="#0d2f38" sky="#ffe0c2" ground="#13424d" sun={[3, 5, 6]} />
      <CamRig k={2.0} from={[1.5, 0.2, 5]} to={[0.6, 0.0, 4.4]} look={[0, -0.6, 0]} dur={dur} />
      <Interior who="tuan" speed={0} />
      <group position={[0, -0.2, lean]}><Character who="long" expr="shock" /></group>
      <group position={[0, 0, lean * 0.8]}>
        <mesh position={[0.05, -1.3, 0.95]} rotation={[0.25, 0, -0.85]}><boxGeometry args={[0.32, 3.4, 0.06]} /><M c="#33d17a" e="#1a9e5a" ei={0.4} /></mesh>
        <mesh position={[0, -2.2, 0.98]} rotation={[0.1, 0, Math.PI / 2]}><boxGeometry args={[0.32, 2.4, 0.06]} /><M c="#33d17a" e="#1a9e5a" ei={0.4} /></mesh>
      </group>
    </W>
  );
};

export const Buckle: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const click = shot.state === 'click';
  const ins = click ? interpolate(f, [4, 12], [0, 1], {...cl, easing: Easing.in(Easing.cubic)}) : 0;
  const sw = click ? 0 : Math.sin(f / 6) * 0.12;
  return (
    <W>
      <Lights bg="#0a1a20" sky="#cde7ff" ground="#0a1a20" sun={[2, 5, 5]} />
      <spotLight position={[0, 5, 3]} angle={0.5} penumbra={0.6} intensity={40} castShadow />
      <CamRig k={1.7} from={[1.2, 0.3, 3.4]} to={[0.4, 0.1, 2.6]} look={[0, -0.3, 0]} dur={dur} shake={click && f > 12 ? 0.08 : 0} />
      <group position={[0, -1.2, 0]}>
        <mesh castShadow><boxGeometry args={[0.9, 1.3, 0.45]} /><M c="#1f1f24" r={0.4} /></mesh>
        <mesh position={[0, 0.2, 0.24]}><boxGeometry args={[0.45, 0.28, 0.04]} /><M c={click && ins >= 1 ? '#ff4b55' : '#b3262f'} e="#ff0000" ei={click && ins >= 1 ? 0.6 : 0} /></mesh>
        <mesh position={[0, 0.66, 0]}><boxGeometry args={[0.6, 0.04, 0.12]} /><M c="#000" /></mesh>
      </group>
      <group position={click ? [0, lerp(0.9, -0.05, ins), 0] : [1.0, 0.4, 0]} rotation={[0, 0, click ? 0 : 0.6 + sw]}>
        <mesh position={[0, 1.9, 0]}><boxGeometry args={[0.5, 3, 0.05]} /><M c="#2a2d34" r={0.9} /></mesh>
        <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.62, 0.45, 0.12]} /><M c="#c3c9d3" m={0.8} r={0.25} /></mesh>
        <mesh position={[0, -0.05, 0]} castShadow><boxGeometry args={[0.36, 0.45, 0.06]} /><M c="#dfe4ea" m={0.8} r={0.2} /></mesh>
      </group>
    </W>
  );
};

export const SCENES: Record<string, React.FC<any>> = {...SCENES_LIE, ...SCENES_HORROR, ...SCENES_SHOP, ...SCENES_CITY, ...SCENES_BUS, ...SCENES_NAMES, ...SCENES_POWER, ...SCENES_VE, ...SCENES_COM, face: Face, dash: Dash, egg: EggMacro, street: Street, top: Top, wheel: Wheel, fly: Fly, splat: Splat, reveal: Reveal, xray: XRay, building: Building, belt: Belt, buckle: Buckle};
