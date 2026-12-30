// Cảnh 3D cho video "Nếu mỗi lời nói dối thành sự thật sau 24 giờ?"
import React from 'react';
import {useCurrentFrame, interpolate, Easing, spring, useVideoConfig} from 'remotion';
import {CamRig, Lights, Character, Dummy, M, lerp, ease} from './models';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W: React.FC<{children: React.ReactNode}> = ({children}) => <>{children}</>;
const NIGHT = '#141a33';
const DAY = '#2b3a6b';

/* ---------- bộ phòng dùng chung ---------- */
const Floor: React.FC<{c?: string}> = ({c = '#2a2f52'}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]} receiveShadow>
    <planeGeometry args={[60, 60]} /><M c={c} r={0.95} />
  </mesh>
);

const Window: React.FC<{x?: number; y?: number; z?: number; night?: boolean; glow?: number}> =
  ({x = 3.4, y = 1.4, z = -5.6, night = true, glow = 1}) => (
    <group position={[x, y, z]}>
      <mesh><boxGeometry args={[3.4, 3.4, 0.2]} /><M c="#0c1026" /></mesh>
      <mesh position={[0, 0, 0.12]}>
        <planeGeometry args={[3, 3]} />
        <M c={night ? '#2b3f7a' : '#ffd79a'} e={night ? '#2b3f7a' : '#ffcf8a'} ei={glow * (night ? 0.5 : 0.9)} />
      </mesh>
      <mesh position={[0, 0, 0.16]}><boxGeometry args={[0.12, 3, 0.06]} /><M c="#0c1026" /></mesh>
      <mesh position={[0, 0, 0.16]}><boxGeometry args={[3, 0.12, 0.06]} /><M c="#0c1026" /></mesh>
    </group>
  );

const Wall: React.FC<{night?: boolean}> = ({night = true}) => (
  <group>
    <mesh position={[0, 2, -6]} receiveShadow><boxGeometry args={[26, 14, 0.6]} /><M c={night ? '#1b2145' : '#3d4a85'} r={0.95} /></mesh>
    <Window night={night} />
  </group>
);

const Desk: React.FC<{y?: number; lamp?: boolean; w?: number}> = ({y = -1.1, lamp = true, w = 7.2}) => (
  <group>
    <mesh position={[0, y, -0.6]} castShadow receiveShadow><boxGeometry args={[w, 0.3, 2.6]} /><M c="#8a5a3b" r={0.8} /></mesh>
    {[-w / 2 + 0.4, w / 2 - 0.4].map((x) => (
      <mesh key={x} position={[x, y - 1, -0.6]} castShadow><boxGeometry args={[0.3, 1.9, 2.2]} /><M c="#6f4830" r={0.9} /></mesh>
    ))}
    {lamp && (
      <group position={[-w / 2 + 0.7, y + 0.15, -1.1]} scale={0.8}>
        <mesh><cylinderGeometry args={[0.45, 0.55, 0.12, 20]} /><M c="#2a2d44" /></mesh>
        <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.06, 0.06, 1.8, 10]} /><M c="#2a2d44" /></mesh>
        <mesh position={[0.35, 1.75, 0]} rotation={[0, 0, -0.7]}><coneGeometry args={[0.55, 0.7, 20, 1, true]} /><M c="#f2c14e" e="#f2c14e" ei={0.35} /></mesh>
        <pointLight position={[0.6, 1.5, 0.4]} color="#ffcf8a" intensity={14} distance={11} />
      </group>
    )}
  </group>
);

const Notebook: React.FC<{pos?: [number, number, number]; rot?: [number, number, number]; s?: number; lines?: number; rows?: number; accent?: string}> =
  ({pos = [0, 0, 0], rot = [0, 0, 0], s = 1, lines = 0, rows = 6, accent = '#1b2454'}) => (
    <group position={pos} rotation={rot} scale={s}>
      <mesh receiveShadow castShadow><boxGeometry args={[4.6, 0.12, 3.2]} /><M c="#f7f4ea" r={0.9} /></mesh>
      <mesh position={[0, 0.07, 0]}><boxGeometry args={[0.05, 0.03, 3.1]} /><M c="#c8cde0" /></mesh>
      {Array.from({length: rows}).map((_, i) => {
        const side = i % 2 === 0 ? -1.12 : 1.12;
        const row = Math.floor(i / 2);
        const w = Math.max(0, Math.min(1, lines - i * 0.9)) * 1.9;
        return (
          <mesh key={i} position={[side - 0.95 + w / 2, 0.07, -0.9 + row * 0.75]}>
            <boxGeometry args={[Math.max(0.001, w), 0.05, 0.12]} /><M c={accent} />
          </mesh>
        );
      })}
    </group>
  );

/* ---------- 1. chân dung ---------- */
const Portrait: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const cams: Record<string, any> = {
    a: {from: [0.2, 0.3, 4.6], to: [0, 0.2, 3.7], look: [0, 0, 0]},
    b: {from: [1.7, 0.5, 4.1], to: [0.8, 0.3, 3.4], look: [0, 0, 0]},
    c: {from: [-1.5, -0.2, 3.9], to: [-0.6, 0.1, 3.3], look: [0, 0.1, 0]},
    d: {from: [0, 0.1, 3.1], to: [0, 0.1, 2.6], look: [0, 0, 0], shake: 0.16},
  };
  const night = shot.time !== 'day';
  return (
    <W>
      <Lights bg={night ? NIGHT : DAY} sky={night ? '#8fa0d8' : '#ffe6c2'} ground="#20264a" sun={[3, 5, 6]} intensity={night ? 1.1 : 1.7} />
      <pointLight position={[-2.6, 1.6, 2.2]} color={night ? '#ffcf8a' : '#fff3df'} intensity={10} distance={12} />
      <CamRig k={1.85} {...cams[shot.cam || 'a']} dur={dur} />
      <Wall night={night} />
      <Floor />
      <Desk y={-2.3} lamp={night} />
      <Character who={shot.who || 'long'} expr={shot.expr || 'talk'} pos={[0, -0.2, 0]} />
    </W>
  );
};

/* ---------- 2. bàn học buổi tối ---------- */
const DeskNight: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const night = shot.time !== 'day';
  return (
    <W>
      <Lights bg={night ? NIGHT : DAY} sky={night ? '#9fb0e8' : '#ffe6c2'} ground="#2a3158" sun={[4, 7, 5]} intensity={night ? 1.3 : 2} />
      {shot.cam === 'b'
        ? <CamRig fov={52} k={1.35} from={[-2.2, 1.6, 4.6]} to={[-0.9, 1.1, 4.0]} look={[0.2, -0.9, -0.3]} dur={dur} />
        : <CamRig fov={52} k={1.35} from={[2.6, 1.7, 5.0]} to={[1.1, 1.2, 4.4]} look={[0, -0.9, -0.3]} dur={dur} />}
      <Wall night={night} />
      <Floor />
      <Desk y={-1.3} lamp={night} w={4.6} />
      <Notebook pos={[0.3, -1.08, -0.3]} rot={[0, -0.2, 0]} s={0.42} lines={shot.lines ?? 0} />
      <mesh position={[-0.9, -1.09, 0.25]} rotation={[-Math.PI / 2, 0, 0.4]}><planeGeometry args={[0.9, 1.2]} /><M c="#e8ecf8" /></mesh>
      <Dummy pos={[0.1, -3, 1.5]} s={0.95} pose="sit" color="#e9c49a" rot={[0, Math.PI + Math.sin(f / 36) * 0.07, 0]} />
      <mesh position={[0.1, -1.25, 1.1]} castShadow><boxGeometry args={[1.25, 1.5, 0.3]} /><M c="#ffb703" r={0.8} /></mesh>
    </W>
  );
};

/* ---------- 3. trang vở macro ---------- */
const BookMacro: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [4, Math.max(14, dur - 4)], [0, 6], cl);
  const thanks = shot.state === 'thanks';
  return (
    <W>
      <Lights bg={NIGHT} sky="#cfd9ff" ground="#2a3158" sun={[2, 6, 5]} intensity={1.6} />
      <pointLight position={[-1.6, 3, 3]} color="#ffcf8a" intensity={18} distance={14} />
      <CamRig fov={46} k={1.5} from={[0.9, 2.2, 2.9]} to={[-0.5, 1.7, 2.6]} look={[0, -2.3, 0]} dur={dur} />
      <Floor c="#6f4830" />
      <Notebook pos={[0, -2.6, 0]} rot={[0, 0.1, 0]} s={0.78} lines={thanks ? 4 : p} />
      {thanks && (
        <mesh position={[-0.45, -2.5, 0.72]} rotation={[0, 0.1, 0.03]}>
          <boxGeometry args={[Math.max(0.01, interpolate(f, [4, 34], [0, 2.1], cl)), 0.06, 0.14]} />
          <M c="#ff7a2e" e="#ff7a2e" ei={0.5} />
        </mesh>
      )}
      {!thanks && (
        <group position={[-0.9 + (p % 1) * 1.5, -2.1, -0.7 + Math.floor(Math.min(5, p) / 2) * 0.58]} rotation={[0.5, 0, -0.5]}>
          <mesh castShadow><cylinderGeometry args={[0.06, 0.06, 1.2, 12]} /><M c="#2e3350" /></mesh>
          <mesh position={[0, -0.68, 0]}><coneGeometry args={[0.06, 0.26, 12]} /><M c="#f2c14e" e="#f2c14e" ei={0.3} /></mesh>
        </group>
      )}
    </W>
  );
};

/* ---------- 4. ví tiền ---------- */
const Wallet: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const up = spring({frame: f - 6, fps, config: {damping: 12, stiffness: 90}});
  return (
    <W>
      <Lights bg={NIGHT} sky="#cfd9ff" ground="#2a3158" sun={[3, 6, 5]} intensity={1.6} />
      <pointLight position={[1.6, 2.6, 3]} color="#bff5d6" intensity={16} distance={12} />
      <CamRig fov={46} k={1.5} from={[1.5, 1.1, 3.0]} to={[-0.4, 0.8, 2.7]} look={[0, -2.25, 0]} dur={dur} />
      <Floor c="#6f4830" />
      <mesh rotation={[-Math.PI / 2, 0, 0.15]} position={[0, -2.96, 0]} receiveShadow><planeGeometry args={[7, 5]} /><M c="#24407a" r={0.95} /></mesh>
      <group position={[0, -2.6, 0]} rotation={[0, 0.3, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[2.9, 0.3, 1.9]} /><M c="#8f5a36" r={0.8} /></mesh>
        <mesh position={[0, 0.42, -0.92]} rotation={[-0.55, 0, 0]} castShadow><boxGeometry args={[2.9, 0.22, 1.8]} /><M c="#925c3a" r={0.8} /></mesh>
        <mesh position={[0, lerp(0.1, 0.95, up), lerp(-0.2, 0.5, up)]} rotation={[lerp(0.25, -0.5, up), 0.12, 0.05]} castShadow>
          <boxGeometry args={[2.0, 0.05, 0.92]} /><M c="#d7ecc8" e="#9fe08a" ei={0.3} r={0.6} />
        </mesh>
        <mesh position={[0, lerp(0.14, 0.99, up), lerp(-0.2, 0.51, up)]} rotation={[lerp(0.25, -0.5, up), 0.12, 0.05]}>
          <boxGeometry args={[0.85, 0.03, 0.36]} /><M c="#2e7d32" e="#2e7d32" ei={0.3} />
        </mesh>
        <mesh position={[0, 0.05, -0.1]} rotation={[0.15, 0.1, 0]}><boxGeometry args={[2.2, 0.12, 1.0]} /><M c="#cfe3bf" r={0.7} /></mesh>
      </group>
      {[0, 1, 2, 3].map((i) => {
        const t = ((f + i * 9) % 36) / 36;
        return <mesh key={i} position={[-1.0 + i * 0.7, -1.6 + t * 1.5, 0.8]} scale={0.08 * (1 - t)}>
          <sphereGeometry args={[1, 8, 8]} /><M c="#ffe08a" e="#ffe08a" ei={0.9} /></mesh>;
      })}
    </W>
  );
};

/* ---------- 5. đường chạy ---------- */
const Track: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const run = interpolate(f, [0, dur], [0, 1], cl);
  const x = lerp(-3.4, 1.6, ease(run));
  return (
    <W>
      <Lights bg="#3a5aa8" sky="#ffe6c2" ground="#6b4030" sun={[4, 8, 6]} intensity={1.9} fog={[26, 70]} />
      <CamRig fov={50} k={1.35} from={[2.2, 1.0, 5.2]} to={[0.4, 0.8, 4.6]} look={[x * 0.6, -1.5, 0]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]} receiveShadow><planeGeometry args={[90, 34]} /><M c="#b05437" r={1} /></mesh>
      {Array.from({length: 18}).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-34 + i * 4, -2.97, -1.6]}><planeGeometry args={[2.4, 0.16]} /><M c="#f7f4ea" /></mesh>
      ))}
      <mesh position={[0, -3.0, -14]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[90, 24]} /><M c="#3f6b3a" r={1} /></mesh>
      {[-4.4, -3.0].map((bx, i) => <Dummy key={i} pos={[bx, -3, -1.4 + i * 0.7]} s={0.9} color="#8f9bc4" />)}
      <group position={[x, -3 + Math.abs(Math.sin(f * 0.5)) * 0.16, 0.6]} rotation={[0, 0, 0.14]}>
        <Dummy s={1} color="#e9c49a" />
        <mesh position={[0, 2.1, 0]}><sphereGeometry args={[0.4, 20, 16]} /><M c="#e63946" r={0.5} /></mesh>
      </group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[x - 1.3 - i * 0.45, -1.4 + i * 0.6, 0.6]}>
          <boxGeometry args={[1.3 - i * 0.25, 0.08, 0.08]} /><M c="#ffd23f" e="#ffd23f" ei={0.7} />
        </mesh>
      ))}
    </W>
  );
};

/* ---------- 6. mẹ ---------- */
const Mom: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const well = shot.state === 'well';
  const heal = interpolate(f, [2, Math.max(18, dur - 6)], [0, 1], cl);
  return (
    <W>
      <Lights bg={well ? DAY : NIGHT} sky={well ? '#ffe6c2' : '#9fb0e8'} ground="#2a3158" sun={[3, 6, 5]} intensity={well ? 2.1 : 1.2} />
      <CamRig fov={54} k={1.4} from={[2.4, 1.6, 5.0]} to={[0.8, 1.1, 4.4]} look={[0, -1.6, -0.4]} dur={dur} />
      <Wall night={!well} />
      <Floor />
      <group position={[0, -2.3, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[4.4, 0.6, 2.2]} /><M c="#d8d2c4" r={0.95} /></mesh>
        <mesh position={[-2.35, 0.75, 0]}><boxGeometry args={[0.3, 1.7, 2.2]} /><M c="#6f4830" r={0.9} /></mesh>
        <mesh position={[-1.5, 0.4, 0]}><boxGeometry args={[1.1, 0.25, 1.2]} /><M c="#f7f4ea" /></mesh>
        {!well && <mesh position={[0.5, 0.35, 0]}><boxGeometry args={[2.8, 0.2, 1.9]} /><M c="#8f6fa8" r={0.95} /></mesh>}
      </group>
      {well
        ? <group position={[-0.6, -1.7, 0.9]} rotation={[0, 0.5, 0]}><Dummy s={0.92} color="#f0b9a0" pose="sit" /></group>
        : <group position={[-0.2, -1.75, 0]} rotation={[0, 0, Math.PI / 2]}><Dummy s={0.85} color="#f0b9a0" /></group>}
      {!well && [0, 1].map((i) => {
        const t = ((f + i * 14) % 40) / 40;
        return <mesh key={i} position={[-1.3 + t * 1.0, -1.2 + t * 1.3, 0.9]} scale={0.13 * (1 - t)}>
          <sphereGeometry args={[1, 8, 8]} /><M c="#b9c6ee" o={0.75 * (1 - t)} /></mesh>;
      })}
      {well && <mesh position={[3.4, 1.0 + heal * 0.7, -5.2]}><sphereGeometry args={[1.0, 24, 20]} /><M c="#ffd98a" e="#ffd98a" ei={1} /></mesh>}
    </W>
  );
};

/* ---------- 7. cân một đổi một ---------- */
const Scale: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [4, Math.max(20, dur - 4)], [0, 1], {...cl, easing: Easing.inOut(Easing.quad)});
  const tilt = 0.3 * p;
  return (
    <W>
      <Lights bg="#1a1535" sky="#cbb8ff" ground="#2a2056" sun={[3, 7, 5]} intensity={1.6} />
      <CamRig fov={50} k={1.95} from={[1.5, 0.8, 5.4]} to={[-0.8, 0.5, 5.0]} look={[0, -1.15, 0]} dur={dur} />
      <Floor c="#2a2056" />
      <mesh position={[0, -1.7, 0]} castShadow><cylinderGeometry args={[0.13, 0.18, 2.6, 16]} /><M c="#cfc9f0" m={0.4} r={0.35} /></mesh>
      <mesh position={[0, -2.92, 0]}><cylinderGeometry args={[1.0, 1.2, 0.22, 24]} /><M c="#cfc9f0" m={0.4} r={0.35} /></mesh>
      <group position={[0, -0.42, 0]} rotation={[0, 0, tilt]}>
        <mesh castShadow><boxGeometry args={[4.4, 0.13, 0.13]} /><M c="#cfc9f0" m={0.4} r={0.35} /></mesh>
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 2.1, 0, 0]}>
            <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.025, 0.025, 0.9, 8]} /><M c="#a79ed8" /></mesh>
            <mesh position={[0, -0.98, 0]} castShadow><cylinderGeometry args={[0.8, 0.62, 0.14, 24]} /><M c="#9a90cc" m={0.3} /></mesh>
            {sd < 0
              ? <mesh position={[0, -0.6, 0]} scale={0.4 + 0.3 * p}><boxGeometry args={[1.3, 1.3, 1.3]} /><M c="#ff7a2e" e="#ff7a2e" ei={0.35 + 0.3 * p} /></mesh>
              : <mesh position={[0, -0.6, 0]} scale={0.85 - 0.3 * p}><boxGeometry args={[1.3, 1.3, 1.3]} /><M c="#e6ebff" o={Math.max(0.06, 1 - p)} w={p > 0.45} /></mesh>}
          </group>
        ))}
      </group>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((f + i * 11) % 44) / 44;
        return <mesh key={i} position={[2.1 + Math.sin(i) * 0.35, -1.2 + t * 2.2, 0.3]} scale={0.09 * (1 - t)}>
          <boxGeometry args={[1, 1, 1]} /><M c="#e6ebff" o={0.85 * (1 - t)} /></mesh>;
      })}
    </W>
  );
};

/* ---------- 8. đổ nước lên bài kiểm tra ---------- */
const Spill: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const sp = interpolate(f, [3, Math.max(16, dur - 6)], [0, 1], cl);
  return (
    <W>
      <Lights bg={NIGHT} sky="#9fb0e8" ground="#2a3158" sun={[3, 7, 4]} intensity={1.4} />
      <pointLight position={[-2, 2.6, 2.4]} color="#ffcf8a" intensity={16} distance={12} />
      <CamRig fov={48} k={1.5} from={[1.0, 1.7, 3.0]} to={[-0.8, 1.2, 2.6]} look={[0, -2.6, 0]} dur={dur} shake={sp > 0.1 ? 0.1 : 0} />
      <Floor c="#6f4830" />
      <mesh rotation={[-Math.PI / 2, 0, 0.1]} position={[0, -2.9, 0]} receiveShadow><planeGeometry args={[6, 4]} /><M c="#8a5a3b" r={0.95} /></mesh>
      <mesh position={[-0.2, -2.84, 0.1]} rotation={[-Math.PI / 2, 0, 0.1]} receiveShadow><planeGeometry args={[2.6, 1.9]} /><M c="#f7f4ea" r={0.95} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.3, -2.81, -0.45 + i * 0.36]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[1.7, 0.06]} /><M c="#97a2c8" /></mesh>
      ))}
      <mesh position={[0.25, -2.78, 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[Math.max(0.01, sp * 1.1), Math.max(0.01, sp * 0.85), 1]}>
        <circleGeometry args={[1.2, 28]} /><M c="#4ecdc4" e="#4ecdc4" ei={0.4} o={0.85} />
      </mesh>
      <group position={[1.25 - sp * 0.35, -2.5 + Math.abs(Math.sin(sp * Math.PI)) * 0.12, 0.45]} rotation={[0, 0, sp * 1.5]}>
        <mesh castShadow><cylinderGeometry args={[0.33, 0.27, 0.8, 20, 1, true]} /><M c="#e6ebff" o={0.75} /></mesh>
        <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.27, 0.27, 0.05, 20]} /><M c="#e6ebff" o={0.85} /></mesh>
      </group>
    </W>
  );
};

/* ---------- 9. phòng trống ---------- */
const GoneRoom: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const g = interpolate(f, [2, Math.max(20, dur - 4)], [1, 0], cl);
  return (
    <W>
      <Lights bg="#1b2142" sky="#9fb0e8" ground="#2a3158" sun={[4, 7, 4]} intensity={1.5} />
      <pointLight position={[0, 3, 3]} color="#9fb6ff" intensity={14} distance={16} />
      <CamRig fov={54} k={1.4} from={[2.6, 1.5, 5.4]} to={[0.6, 1.0, 4.6]} look={[0, -1.6, -0.6]} dur={dur} />
      <Wall />
      <Floor />
      {[[-2.0, 0.2, 0], [-0.9, -0.5, 0], [-1.6, 0.4, 1]].map(([x, z, up], i) => (
        <mesh key={i} position={[x, -2.4 + (up ? 1.1 : 0), z]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 1.1, 1.0]} /><M c="#b58a62" r={0.95} />
        </mesh>
      ))}
      <group position={[1.7, -2.4, 0]}>
        <mesh><boxGeometry args={[2.6, 0.5, 1.7]} /><M c="#ff9ec4" e="#ff9ec4" ei={0.35} o={Math.max(0.08, g * 0.9)} w={g < 0.6} /></mesh>
        <mesh position={[-1.35, 0.6, 0]}><boxGeometry args={[0.25, 1.3, 1.7]} /><M c="#ff9ec4" e="#ff9ec4" ei={0.35} o={Math.max(0.08, g * 0.9)} w={g < 0.6} /></mesh>
      </group>
    </W>
  );
};

/* ---------- 10. điện thoại của mẹ ---------- */
const Phone: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const g = interpolate(f, [6, Math.max(22, dur - 4)], [1, 0], cl);
  return (
    <W>
      <Lights bg="#11162e" sky="#8fa0d8" ground="#20264a" sun={[2, 6, 6]} intensity={1.2} />
      <CamRig fov={40} k={2.3} from={[1.1, 0.8, 3.6]} to={[-0.4, 0.3, 3.2]} look={[0, 0, 0]} dur={dur} />
      <group rotation={[0, 0.2, 0.05]}>
        <mesh castShadow><boxGeometry args={[2.4, 4.8, 0.25]} /><M c="#1b2042" r={0.4} m={0.3} /></mesh>
        <mesh position={[0, 0, 0.14]}><planeGeometry args={[2.1, 4.4]} /><M c="#0e1430" e="#223" ei={0.3} /></mesh>
        <mesh position={[0, 1.0, 0.16]}><planeGeometry args={[1.7, 1.7]} /><M c="#4a6fb5" e="#4a6fb5" ei={0.35} /></mesh>
        <mesh position={[0, 1.0, 0.18]}><circleGeometry args={[0.32, 20]} /><M c="#ffd6ad" e="#ffd6ad" ei={0.3} /></mesh>
        <mesh position={[0, -1.1, 0.16]}><planeGeometry args={[1.7, 1.7]} /><M c="#b56f8f" e="#b56f8f" ei={0.3} o={Math.max(0.02, g)} /></mesh>
        <mesh position={[0, -1.1, 0.18]}><circleGeometry args={[0.3, 20]} /><M c="#ffd6ad" e="#ffd6ad" ei={0.3} o={Math.max(0.02, g)} /></mesh>
      </group>
      <pointLight position={[0, 0, 2.4]} color="#9fb6ff" intensity={9} distance={9} />
    </W>
  );
};

/* ---------- 11. chiếc cốc vỡ ---------- */
const BrokenCup: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const glow = 0.5 + 0.5 * Math.sin(f * 0.12);
  return (
    <W>
      <Lights bg="#141a36" sky="#9fb0e8" ground="#2a3158" sun={[2, 6, 4]} intensity={0.9} />
      <spotLight position={[0.5, 5, 2.5]} angle={0.55} penumbra={0.7} intensity={160} color="#ffd98a" castShadow />
      <CamRig fov={46} k={1.5} from={[1.0, -2.05, 2.5]} to={[-0.7, -2.15, 2.2]} look={[0, -2.6, 0]} dur={dur} />
      <Floor c="#6f4830" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.9, 0]} receiveShadow><planeGeometry args={[6, 4.5]} /><M c="#8a5a3b" r={0.95} /></mesh>
      {/* đáy cốc còn lại */}
      <group position={[-0.25, -2.62, 0.1]} rotation={[0, 0.3, 0.08]}>
        <mesh castShadow><cylinderGeometry args={[0.46, 0.38, 0.95, 22, 1, true]} /><M c="#e6ebff" o={0.8} /></mesh>
        <mesh position={[0, -0.47, 0]}><cylinderGeometry args={[0.38, 0.38, 0.05, 22]} /><M c="#e6ebff" o={0.9} /></mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos(i * 2.1) * 0.43, 0.3 + i * 0.07, Math.sin(i * 2.1) * 0.43]} rotation={[0.25, i, 0.3]}>
            <boxGeometry args={[0.3, 0.3, 0.03]} /><M c="#e6ebff" o={0.85} />
          </mesh>
        ))}
      </group>
      {[[0.75, 0.3, 0.5], [1.25, -0.2, -0.35], [-1.05, 0.1, 0.65], [0.25, 0.2, -0.85]].map(([x, r, z], i) => (
        <mesh key={i} position={[x, -2.86, z]} rotation={[Math.PI / 2 + r * 0.4, r, i]} castShadow>
          <boxGeometry args={[0.34, 0.04, 0.22]} /><M c="#e6ebff" o={0.9} e="#e6ebff" ei={0.2 * glow} />
        </mesh>
      ))}
      <pointLight position={[0, -2.0, 1.2]} color="#ffd98a" intensity={7 * glow} distance={7} />
    </W>
  );
};

/* ---------- 12. bóng đèn WHAT IF ---------- */
const BulbScene: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const off = shot.state === 'off' ? interpolate(f, [8, Math.max(26, dur - 6)], [0, 1], cl) : 0;
  const on = 1 - off * 0.93;
  return (
    <W>
      <Lights bg="#0f1430" sky="#ffd9a8" ground="#20264a" sun={[3, 6, 5]} intensity={0.8 + on * 0.6} />
      <CamRig fov={42} k={1.5} from={[1.8, 0.8, 5.2]} to={[-1.0, 0.3, 4.6]} look={[0, 0.4, 0]} dur={dur} />
      <Floor c="#1a2144" />
      <group position={[0, 0.8, 0]}>
        <mesh castShadow><sphereGeometry args={[1.5, 36, 28]} /><M c="#ffcf5c" e="#ffcf5c" ei={0.9 * on} o={0.92} /></mesh>
        <mesh position={[0, -1.6, 0]}><cylinderGeometry args={[0.6, 0.7, 0.8, 20]} /><M c="#b9c0d4" m={0.8} r={0.3} /></mesh>
        <mesh position={[0, -2.1, 0]}><cylinderGeometry args={[0.45, 0.5, 0.35, 20]} /><M c="#8a91a8" m={0.8} r={0.3} /></mesh>
        {/* tóc đèn */}
        <mesh position={[0, 0.1, 0]} rotation={[0, 0, 0.3]}><torusGeometry args={[0.45, 0.05, 8, 24, Math.PI * 1.4]} /><M c="#fff1c2" e="#fff1c2" ei={1.2 * on} /></mesh>
        {off > 0.15 && [0, 1, 2].map((i) => (
          <mesh key={i} position={[-0.5 + i * 0.45, 0.6 - i * 0.5, 1.35]} rotation={[0, 0, 0.8 - i * 0.6]}>
            <boxGeometry args={[0.07, 0.9 + i * 0.2, 0.05]} /><M c="#1a1f3a" />
          </mesh>
        ))}
      </group>
      <pointLight position={[0, 1.2, 1.6]} color="#ffd98a" intensity={28 * on} distance={16} />
    </W>
  );
};

/* ---------- 13. bữa sáng ---------- */
const Breakfast: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  return (
    <W>
      <Lights bg={DAY} sky="#ffe6c2" ground="#3a3f6a" sun={[4, 8, 5]} intensity={2} />
      {shot.cam === 'b'
        ? <CamRig fov={44} k={1.6} from={[0.9, 0.5, 3.0]} to={[-0.2, 0.3, 2.7]} look={[1.05, -1.5, -1.3]} dur={dur} />
        : <CamRig fov={54} k={1.45} from={[1.7, 1.2, 4.8]} to={[0.3, 0.9, 4.3]} look={[0, -1.7, -0.6]} dur={dur} />}
      <Wall night={false} />
      <Floor c="#3a3f6a" />
      <mesh position={[0, -1.9, 0]} castShadow receiveShadow><boxGeometry args={[4.6, 0.25, 2.4]} /><M c="#c8a27a" r={0.85} /></mesh>
      {[-1.8, 1.8].map((x) => <mesh key={x} position={[x, -2.6, 0]}><boxGeometry args={[0.25, 1.2, 2.0]} /><M c="#a7845e" r={0.9} /></mesh>)}
      {[-1.0, 1.0].map((x, i) => (
        <group key={x}>
          <mesh position={[x, -1.63, 0.35]} castShadow><sphereGeometry args={[0.46, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#f7f4ea" /></mesh>
          {[0, 1, 2].map((k) => {
            const t = ((f * 1.6 + k * 16 + i * 12) % 60) / 60;
            return <mesh key={k} position={[x + Math.sin(t * 6 + k) * 0.14, -1.2 + t * 1.1, 0.35]} scale={0.08 * (1 - t)}>
              <sphereGeometry args={[1, 8, 8]} /><M c="#ffffff" o={0.55 * (1 - t)} /></mesh>;
          })}
        </group>
      ))}
      <Dummy pos={[-1.05, -2.75, -1.5]} s={0.95} pose="sit" color="#e9c49a" rot={[0, 0.25, 0]} />
      <Dummy pos={[1.05, -2.75, -1.5]} s={0.8} pose="sit" color="#f0a8bd" rot={[0, -0.25, 0]} />
      <mesh position={[1.05, -1.05, -1.5]}><sphereGeometry args={[0.3, 20, 16]} /><M c="#d2648f" r={0.6} /></mesh>
    </W>
  );
};

/* ---------- 14. outro ---------- */
const Logo: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  return (
    <W>
      <Lights bg="#0f1430" sky="#ffd9a8" ground="#20264a" sun={[3, 6, 5]} intensity={1.2} />
      <CamRig fov={44} k={1.5} from={[1.6, 0.8, 5.4]} to={[-1.4, 0.4, 5.0]} look={[0, 0.7, 0]} dur={dur} />
      <Floor c="#1a2144" />
      <group position={[0, 1.0, 0]} rotation={[0, f * 0.012, 0]}>
        <mesh><sphereGeometry args={[1.5, 36, 28]} /><M c="#ffcf5c" e="#ffcf5c" ei={0.85 + 0.15 * Math.sin(f * 0.1)} o={0.92} /></mesh>
        <mesh position={[0, -1.6, 0]}><cylinderGeometry args={[0.6, 0.7, 0.8, 20]} /><M c="#b9c0d4" m={0.8} r={0.3} /></mesh>
        <mesh position={[0, 0.1, 0]} rotation={[0, 0, 0.3]}><torusGeometry args={[0.45, 0.05, 8, 24, Math.PI * 1.4]} /><M c="#fff1c2" e="#fff1c2" ei={1.2} /></mesh>
      </group>
      <pointLight position={[0, 1.4, 2]} color="#ffd98a" intensity={30} distance={18} />
    </W>
  );
};

export const SCENES_LIE: Record<string, React.FC<any>> = {
  por: Portrait, desk: DeskNight, book: BookMacro, money: Wallet, track: Track, mom: Mom,
  scaleq: Scale, spill: Spill, gone: GoneRoom, phone: Phone, cup: BrokenCup, bulb: BulbScene,
  breakfast: Breakfast, logo: Logo,
};
