import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, random} from 'remotion';
import {useThree} from '@react-three/fiber';

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);
type V3 = [number, number, number];

// ---------- camera rig: every shot moves ----------
export const CamRig: React.FC<{from: V3; to: V3; look: V3; lookTo?: V3; dur: number; shake?: number; fov?: number; k?: number}> = ({from, to, look, lookTo, dur, shake = 0, fov = 35, k: K = 1.9}) => {
  const {camera} = useThree();
  const f = useCurrentFrame();
  const p = ease(Math.min(1, f / Math.max(1, dur)));
  const k = shake * Math.max(0, 1 - f / 16);
  const sx = (random(`sx${f}`) - 0.5) * k, sy = (random(`sy${f}`) - 0.5) * k;
  const L = lookTo || look;
  const lx = lerp(look[0], L[0], p), ly = lerp(look[1], L[1], p), lz = lerp(look[2], L[2], p);
  camera.position.set(lx + (lerp(from[0], to[0], p) - lx) * K + sx, ly + (lerp(from[1], to[1], p) - ly) * K + sy, lz + (lerp(from[2], to[2], p) - lz) * K);
  camera.lookAt(lerp(look[0], L[0], p) + sx * 0.5, lerp(look[1], L[1], p) + sy * 0.5, lerp(look[2], L[2], p));
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.updateProjectionMatrix();
  return null;
};

export const Lights: React.FC<{sky?: string; ground?: string; sun?: V3; intensity?: number; bg: string; fog?: [number, number]; bong?: boolean}> = ({sky = '#ffe2c6', ground = '#5a4a6a', sun = [5, 9, 6], intensity = 1.6, bg, fog, bong = true}) => (
  <>
    <color attach="background" args={[bg]} />
    {fog && <fog attach="fog" args={[bg, fog[0], fog[1]]} />}
    <hemisphereLight args={[sky, ground, 1.1]} />
    <directionalLight position={sun} intensity={intensity} castShadow={bong} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0005} />
  </>
);

const M: React.FC<{c: string; r?: number; m?: number; e?: string; ei?: number; o?: number; w?: boolean; hai?: boolean}> = ({c, r = 0.55, m = 0, e, ei = 0, o, w, hai}) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e || '#000'} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} wireframe={w} side={hai ? 2 : 0} />
);
export {M};

// ---------- character ----------
const Arc: React.FC<{r: number; t?: number; arc: number; pos: V3; rot: V3; c?: string}> = ({r, t = 0.045, arc, pos, rot, c = '#3a1414'}) => (
  <mesh position={pos} rotation={rot}><torusGeometry args={[r, t, 10, 24, arc]} /><M c={c} /></mesh>
);

export const Character: React.FC<{who: 'long' | 'tuan'; expr: string; pos?: V3; rot?: V3; s?: number}> = ({who, expr, pos = [0, 0, 0], rot = [0, 0, 0], s = 1}) => {
  const f = useCurrentFrame();
  const L = who === 'long';
  const skin = L ? '#e9a877' : '#f4c493';
  const mo = (Math.sin(f * 1.4) + 1) / 2;
  const bob = Math.sin(f / 6) * 0.03 + (expr === 'laugh' ? Math.abs(Math.sin(f * 0.8)) * 0.06 : 0);
  const tilt = expr === 'laugh' ? -0.15 : expr === 'smirk' ? 0.08 : expr === 'shock' ? -0.05 : Math.sin(f / 15) * 0.04;
  const eyeZ = 0.9;
  const eye = (x: number) => {
    if (expr === 'laugh') return <Arc key={x} r={0.12} arc={Math.PI} pos={[x, 0.08, eyeZ]} rot={[0, 0, 0]} c="#1a1a1a" />;
    const sy = expr === 'smirk' ? 0.55 : expr === 'shock' ? 1.25 : 1;
    return (
      <group key={x} position={[x, 0.07, eyeZ]}>
        <mesh scale={[0.11, 0.15 * sy, 0.06]}><sphereGeometry args={[1, 20, 16]} /><M c="#141414" r={0.2} /></mesh>
        <mesh position={[0.035, 0.05 * sy, 0.05]} scale={0.035}><sphereGeometry args={[1, 10, 8]} /><M c="#fff" e="#fff" ei={0.6} /></mesh>
      </group>
    );
  };
  const brow = (x: number, side: number) => {
    const r = expr === 'smirk' ? (side < 0 ? -0.25 : 0.35) : expr === 'sweat' ? side * -0.35 : expr === 'shock' ? side * 0.2 : 0;
    const y = expr === 'shock' ? 0.42 : 0.33;
    return <mesh key={'b' + x} position={[x, y, 0.88]} rotation={[0, 0, r]}><boxGeometry args={[0.26, 0.05, 0.05]} /><M c={L ? '#1a1a1a' : '#4a2c20'} /></mesh>;
  };
  return (
    <group position={pos} rotation={rot} scale={s}>
      {/* body */}
      <mesh position={[0, -1.55, 0]} castShadow receiveShadow scale={[1, 0.9, 0.75]}><sphereGeometry args={[1.05, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c={L ? '#ffb703' : '#2fb59a'} /></mesh>
      <mesh position={[0, -1.6, 0]} scale={[1.05, 0.6, 0.79]}><cylinderGeometry args={[1, 1, 1, 32]} /><M c={L ? '#f4a000' : '#279c84'} /></mesh>
      {L ? <mesh position={[0, -0.75, -0.05]} rotation={[Math.PI / 2.2, 0, 0]}><torusGeometry args={[0.5, 0.16, 12, 28]} /><M c="#e09100" /></mesh>
        : <mesh position={[0, -0.82, 0.32]} rotation={[0.3, 0, Math.PI]}><coneGeometry args={[0.32, 0.4, 3]} /><M c="#ffffff" /></mesh>}
      <mesh position={[0, -0.85, 0]}><cylinderGeometry args={[0.3, 0.34, 0.4, 20]} /><M c={skin} /></mesh>
      {/* head */}
      <group position={[0, bob, 0]} rotation={[0, 0, tilt]}>
        <mesh castShadow><sphereGeometry args={[1, 40, 32]} /><M c={skin} r={0.65} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.98, 0.0, 0]} scale={[0.12, 0.22, 0.16]}><sphereGeometry args={[1, 16, 12]} /><M c={skin} /></mesh>)}
        <mesh position={[0, -0.1, 0.98]} scale={[0.13, 0.11, 0.1]}><sphereGeometry args={[1, 16, 12]} /><M c={L ? '#d98e5f' : '#e8a878'} /></mesh>
        {[-0.32, 0.32].map((x) => eye(x))}
        {brow(-0.32, -1)}{brow(0.32, 1)}
        {/* cheeks */}
        {['laugh', 'smirk', 'sweat'].includes(expr) && [-0.55, 0.55].map((x) => <mesh key={x} position={[x, -0.25, 0.78]} scale={[0.14, 0.08, 0.05]}><sphereGeometry args={[1, 12, 8]} /><M c="#ff7b7b" o={0.6} /></mesh>)}
        {/* mouth */}
        {expr === 'smirk' && <Arc r={0.24} arc={Math.PI * 0.55} pos={[0.05, -0.28, 0.9]} rot={[0, 0, Math.PI + 0.5]} />}
        {expr === 'calm' && <Arc r={0.2} arc={Math.PI * 0.7} pos={[0, -0.28, 0.92]} rot={[0, 0, Math.PI * 1.15]} />}
        {(expr === 'talk' || expr === 'give') && <mesh position={[0, -0.38, 0.9]} scale={[0.2, 0.05 + 0.13 * mo, 0.08]}><sphereGeometry args={[1, 16, 12]} /><M c="#4a1010" /></mesh>}
        {expr === 'laugh' && <mesh position={[0, -0.38, 0.88]} rotation={[0, 0, Math.PI]} scale={[0.32, 0.26 + 0.04 * mo, 0.1]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#4a1010" /></mesh>}
        {expr === 'shock' && <mesh position={[0, -0.42, 0.9]} scale={[0.14, 0.2, 0.08]}><sphereGeometry args={[1, 16, 12]} /><M c="#4a1010" /></mesh>}
        {expr === 'whistle' && <mesh position={[0.08, -0.36, 0.93]}><torusGeometry args={[0.07, 0.035, 10, 20]} /><M c="#7a2a2a" /></mesh>}
        {expr === 'sweat' && <>
          <mesh position={[0, -0.36, 0.92]} rotation={[0, 0, 0]}><torusGeometry args={[0.16, 0.035, 8, 20, Math.PI]} /><M c="#3a1414" /></mesh>
          <mesh position={[0.75, 0.5 - ((f % 30) / 30) * 0.5, 0.6]} scale={[0.08, 0.12, 0.08]}><sphereGeometry args={[1, 12, 10]} /><M c="#7cc8ff" r={0.1} /></mesh>
        </>}
        {/* hair / cap / glasses */}
        {L ? (
          <group rotation={[0.1, 0, 0]}>
            <mesh position={[0, 0.15, 0]} scale={[1.04, 0.95, 1.04]} castShadow><sphereGeometry args={[1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2.3]} /><M c="#e63946" r={0.4} /></mesh>
            <mesh position={[0, 0.48, -0.95]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[0.9, 0.06, 0.55]} /><M c="#b5172a" /></mesh>
            <mesh position={[0, 1.08, 0]}><sphereGeometry args={[0.09, 12, 10]} /><M c="#b5172a" /></mesh>
          </group>
        ) : (
          <group>
            <mesh position={[0, 0.12, -0.04]} scale={[1.05, 1, 1.05]} rotation={[-0.25, 0, 0.1]} castShadow><sphereGeometry args={[1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2.4]} /><M c="#5a3b2e" r={0.8} /></mesh>
            {[-0.33, 0.33].map((x) => <mesh key={x} position={[x, 0.06, 0.95]}><torusGeometry args={[0.21, 0.03, 10, 28]} /><M c="#222" r={0.3} /></mesh>)}
            <mesh position={[0, 0.08, 0.99]}><boxGeometry args={[0.24, 0.03, 0.03]} /><M c="#222" /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};

// ---------- egg ----------
const eggGeo = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24; const y = -1 + 2 * t; const r = Math.sqrt(Math.max(0, 1 - y * y)) * (0.78 - 0.12 * y); pts.push(new THREE.Vector2(r, y)); }
  return new THREE.LatheGeometry(pts, 40);
})();
export const Egg: React.FC<{pos?: V3; rot?: V3; s?: number; band?: boolean}> = ({pos = [0, 0, 0], rot = [0, 0, 0], s = 1, band}) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh geometry={eggGeo} castShadow receiveShadow><meshStandardMaterial color="#f6e3c8" roughness={0.45} /></mesh>
    {band && <>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}><torusGeometry args={[0.83, 0.05, 10, 40]} /><M c="#e63946" r={0.3} /></mesh>
      <mesh rotation={[0, 0, 0]} scale={[0.86, 1.02, 0.86]}><torusGeometry args={[0.97, 0.055, 10, 48]} /><M c="#e63946" r={0.3} /></mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} scale={[0.86, 1.02, 0.86]}><torusGeometry args={[0.97, 0.055, 10, 48]} /><M c="#e63946" r={0.3} /></mesh>
    </>}
  </group>
);
export const Carton: React.FC<{pos?: V3; s?: number}> = ({pos = [0, 0, 0], s = 1}) => (
  <group position={pos} scale={s}>
    <mesh receiveShadow castShadow position={[0, -0.35, 0]}><boxGeometry args={[3.2, 0.5, 1.6]} /><M c="#c8a27a" r={0.9} /></mesh>
    {[-0.8, 0.8].map((x) => <mesh key={x} position={[x, -0.08, 0]} receiveShadow><cylinderGeometry args={[0.62, 0.5, 0.2, 24]} /><M c="#a7845e" r={0.95} /></mesh>)}
  </group>
);

// ---------- car (extruded side profile) ----------
const carShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(-2.9, 0.35); s.lineTo(-2.9, 1.0); s.quadraticCurveTo(-2.85, 1.25, -2.3, 1.3);
  s.lineTo(-1.4, 2.2); s.quadraticCurveTo(-1.25, 2.35, -1.0, 2.35); s.lineTo(0.9, 2.35); s.quadraticCurveTo(1.2, 2.35, 1.4, 2.1);
  s.lineTo(2.1, 1.35); s.quadraticCurveTo(2.95, 1.25, 3.0, 0.8); s.lineTo(3.0, 0.35); s.closePath();
  return s;
})();
const winShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(-1.95, 1.35); s.lineTo(-1.25, 2.12); s.lineTo(0.85, 2.12); s.quadraticCurveTo(1.05, 2.12, 1.2, 1.95); s.lineTo(1.75, 1.35); s.closePath();
  return s;
})();
const carGeo = new THREE.ExtrudeGeometry(carShape, {depth: 2.0, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 6, curveSegments: 16});
carGeo.translate(0, 0, -1.0);
const winGeo = new THREE.ExtrudeGeometry(winShape, {depth: 2.3, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 3});
winGeo.translate(0, 0, -1.15);

export const Car: React.FC<{pos?: V3; rot?: V3; s?: number; wheel?: number; pitch?: number; xray?: boolean; people?: boolean}> = ({pos = [0, 0, 0], rot = [0, 0, 0], s = 1, wheel = 0, pitch = 0, xray, people = true}) => (
  <group position={pos} rotation={rot} scale={s}>
    <group rotation={[0, 0, -pitch]} position={[0, 0, 0]}>
      <mesh geometry={carGeo} castShadow receiveShadow>{xray ? <meshBasicMaterial color="#5fb8ff" wireframe transparent opacity={0.35} /> : <meshStandardMaterial color="#e5383b" roughness={0.3} metalness={0.1} />}</mesh>
      {!xray && <mesh geometry={winGeo}><meshStandardMaterial color="#9fd3ff" roughness={0.05} metalness={0.3} transparent opacity={0.75} /></mesh>}
      {!xray && <>
        <mesh position={[3.18, 0.85, 0.7]}><sphereGeometry args={[0.18, 12, 10]} /><M c="#fff6bf" e="#fff3a0" ei={1} /></mesh>
        <mesh position={[3.18, 0.85, -0.7]}><sphereGeometry args={[0.18, 12, 10]} /><M c="#fff6bf" e="#fff3a0" ei={1} /></mesh>
        <mesh position={[-3.12, 0.95, 0.75]}><boxGeometry args={[0.1, 0.22, 0.4]} /><M c="#ff2d2d" e="#ff0000" ei={0.8} /></mesh>
        <mesh position={[-3.12, 0.95, -0.75]}><boxGeometry args={[0.1, 0.22, 0.4]} /><M c="#ff2d2d" e="#ff0000" ei={0.8} /></mesh>
      </>}
      {people && !xray && <>
        <mesh position={[0.35, 1.75, 0.55]}><sphereGeometry args={[0.36, 20, 16]} /><M c="#e9a877" /></mesh>
        <mesh position={[0.35, 1.95, 0.55]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.37, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#e63946" /></mesh>
        <mesh position={[0.35, 1.75, -0.55]}><sphereGeometry args={[0.36, 20, 16]} /><M c="#f4c493" /></mesh>
        <mesh position={[0.35, 1.95, -0.55]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.37, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#5a3b2e" /></mesh>
      </>}
    </group>
    {[[-1.85, 1.15], [-1.85, -1.15], [1.95, 1.15], [1.95, -1.15]].map(([x, z], i) => (
      <group key={i} position={[x, 0.55, z]} rotation={[Math.PI / 2, wheel, 0]}>
        <mesh castShadow>{xray ? <cylinderGeometry args={[0.55, 0.55, 0.45, 20]} /> : <cylinderGeometry args={[0.58, 0.58, 0.45, 28]} />}{xray ? <meshBasicMaterial color="#5fb8ff" wireframe transparent opacity={0.4} /> : <meshStandardMaterial color="#1c1c22" roughness={0.8} />}</mesh>
        {!xray && <mesh position={[0, z > 0 ? 0.23 : -0.23, 0]}><cylinderGeometry args={[0.3, 0.3, 0.04, 6]} /><M c="#c3c9d3" m={0.6} r={0.3} /></mesh>}
      </group>
    ))}
  </group>
);

// ---------- city / road ----------
export const City: React.FC<{off: number; sideZ?: number}> = ({off, sideZ = -9}) => {
  const cols = ['#7b4b7a', '#5c3a6e', '#8f5a83', '#4b2c5e'];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 60]} /><M c="#3d3a4b" r={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -4.2]} receiveShadow><planeGeometry args={[400, 2.4]} /><M c="#8d8aa0" r={0.9} /></mesh>
      {Array.from({length: 14}).map((_, i) => { const x = (((i * 6 - off) % 84) + 84) % 84 - 42; return <mesh key={'d' + i} position={[x, 0.02, 1.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.6, 0.22]} /><M c="#ffd23f" /></mesh>; })}
      {Array.from({length: 16}).map((_, i) => { const x = (((i * 5.5 - off * 0.8) % 88) + 88) % 88 - 44; const h = 5 + (i * 37 % 9); return (
        <group key={'b' + i} position={[x, h / 2, sideZ - (i % 3)]}>
          <mesh castShadow receiveShadow><boxGeometry args={[4.4, h, 4]} /><M c={cols[i % 4]} r={0.85} /></mesh>
          {Array.from({length: Math.floor(h / 1.6)}).map((_, j) => <mesh key={j} position={[(j % 2 ? 0.9 : -0.9), -h / 2 + 1.2 + j * 1.5, 2.01]}><planeGeometry args={[0.8, 0.8]} /><M c="#ffd166" e="#ffb703" ei={0.5} /></mesh>)}
        </group>); })}
      {Array.from({length: 10}).map((_, i) => { const x = (((i * 8.5 - off) % 85) + 85) % 85 - 42; return (
        <group key={'t' + i} position={[x, 0, -5.6]}><mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.12, 0.15, 1.6, 8]} /><M c="#6b4a2f" /></mesh><mesh position={[0, 2.1, 0]} castShadow><icosahedronGeometry args={[0.9, 0]} /><M c="#3aa76d" r={0.8} /></mesh></group>); })}
    </group>
  );
};

export const Dummy: React.FC<{pos?: V3; rot?: V3; s?: number; color?: string; pose?: 'sit' | 'stand' | 'fall'; basic?: boolean}> = ({pos = [0, 0, 0], rot = [0, 0, 0], s = 1, color = '#f3dcc0', pose = 'stand'}) => {
  const limb = (p: V3, r: V3, l: number, k: string) => <mesh key={k} position={p} rotation={r} castShadow><capsuleGeometry args={[0.16, l, 6, 12]} /><M c={color} r={0.5} /></mesh>;
  const sit = pose === 'sit';
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh position={[0, 2.05, 0]} castShadow><sphereGeometry args={[0.38, 24, 20]} /><M c={color} r={0.5} /></mesh>
      <mesh position={[0, 1.2, 0]} castShadow><capsuleGeometry args={[0.38, 0.8, 8, 16]} /><M c={color} r={0.5} /></mesh>
      {limb([-0.52, 1.25, sit ? 0.25 : 0], [sit ? -1.0 : 0, 0, 0.15], 0.7, 'la')}
      {limb([0.52, 1.25, sit ? 0.25 : 0], [sit ? -1.0 : 0, 0, -0.15], 0.7, 'ra')}
      {sit ? <>{limb([-0.2, 0.55, 0.45], [Math.PI / 2, 0, 0], 0.7, 'lt')}{limb([0.2, 0.55, 0.45], [Math.PI / 2, 0, 0], 0.7, 'rt')}{limb([-0.2, 0.05, 0.9], [0, 0, 0], 0.7, 'll')}{limb([0.2, 0.05, 0.9], [0, 0, 0], 0.7, 'rl')}</>
        : <>{limb([-0.2, 0.15, 0], [0, 0, 0.05], 0.9, 'll')}{limb([0.2, 0.15, 0], [0, 0, -0.05], 0.9, 'rl')}</>}
    </group>
  );
};
