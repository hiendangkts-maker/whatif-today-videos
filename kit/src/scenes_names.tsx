// Cảnh tập "Mười hai phòng, mười một cái tên" — bảng tên trên cửa, phòng cuối dãy.
import React from 'react';
import {useCurrentFrame, interpolate, random} from 'remotion';
import {CamRig, Lights, M} from './models';
import {Person} from './chars_horror';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const flick = (f: number, k: string) => 0.72 + 0.28 * random(`${k}${Math.floor(f / 4)}`);

/* bảng tên đồng gắn trên cửa — chữ khắc giả bằng các vạch nhỏ */
const Plate: React.FC<{blank?: boolean; glow?: number; n?: number}> = ({blank, glow = 0, n = 7}) => (
  <group>
    {!blank && (
      <>
        <mesh castShadow><boxGeometry args={[0.72, 0.26, 0.022]} /><M c="#9a8a5e" r={0.45} m={0.65} e="#6a5a2e" ei={glow} /></mesh>
        {Array.from({length: n * 2}).map((_, i) => (
          <mesh key={i} position={[-0.285 + i * (0.57 / (n * 2 - 1)), -0.008 + (i % 3 === 1 ? 0.012 : 0), 0.015]}>
            <boxGeometry args={[0.018 + random(`w${i}`) * 0.012, 0.06 + random(`g${i}`) * 0.05, 0.006]} />
            <M c="#2b2419" r={0.9} />
          </mesh>
        ))}
      </>
    )}
    {/* bốn lỗ vít: còn nguyên khi bảng đã bị tháo */}
    {[[-0.3, 0.09], [0.3, 0.09], [-0.3, -0.09], [0.3, -0.09]].map(([x, y], i) => (
      <mesh key={i} position={[x, y, blank ? 0.004 : 0.016]}>
        <cylinderGeometry args={[0.016, 0.016, 0.01, 10]} />
        <M c={blank ? '#2a211a' : '#6d6246'} r={0.7} m={blank ? 0 : 0.6} />
      </mesh>
    ))}
  </group>
);

/* ---------- 1. cận cảnh bảng tên trên cánh cửa ---------- */
const PlateShot: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lamp = flick(f, 'p');
  return (
    <>
      <Lights bg="#0a0a0e" sky="#2b2b3a" ground="#0b0a0d" sun={[2, 4, 4]} intensity={0.2} fog={[4, 13]} />
      <CamRig k={1} fov={42} from={[1.15, 1.52, 2.75]} to={[0.95, 1.48, 2.3]} look={[0, 1.18, 0]} dur={dur} shake={shot.shake ?? 0} />
      {/* tường + cánh cửa */}
      <mesh position={[0, 1.4, -0.12]} receiveShadow><boxGeometry args={[6, 3.4, 0.2]} /><M c="#3b3630" r={1} /></mesh>
      <mesh position={[0, 1.08, 0]} castShadow receiveShadow><boxGeometry args={[1.05, 2.16, 0.07]} /><M c={shot.open ? '#191a1f' : '#6a5440'} r={0.95} /></mesh>
      {!shot.open && <mesh position={[0.4, 1.0, 0.06]}><sphereGeometry args={[0.05, 12, 10]} /><M c="#b9a46a" r={0.35} m={0.75} /></mesh>}
      {shot.open && <mesh position={[0, 1.08, -0.3]}><planeGeometry args={[1.0, 2.1]} /><M c="#07070a" /></mesh>}
      <group position={[0, 1.33, 0.04]}>
        <Plate blank={shot.blank} glow={shot.glow ?? 0} n={shot.n ?? 7} />
      </group>
      {/* con dao khắc đặt tựa vào chân cửa */}
      {shot.knife && (
        <mesh position={[0.52, 0.09, 0.22]} rotation={[0.2, 0.4, 1.35]} castShadow>
          <boxGeometry args={[0.035, 0.52, 0.02]} /><M c="#9aa0a8" r={0.3} m={0.85} />
        </mesh>
      )}
      <pointLight position={[1.5, 2.4, 1.6]} color="#ffbe72" intensity={16 * lamp} distance={7} />
      <pointLight position={[-1.4, 1.6, 1.2]} color="#5f7098" intensity={5} distance={6} />
    </>
  );
};

/* ---------- 2. phòng cuối dãy: trống, chỉ có giường, bàn, bảng trắng ---------- */
const EmptyRoom: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lamp = flick(f, 'e');
  const moon = interpolate(f, [0, dur], [0.9, 1.05], cl);
  return (
    <>
      <Lights bg="#090a0f" sky="#48526e" ground="#15151c" sun={[-3, 5, 2]} intensity={0.45} fog={[9, 26]} />
      <CamRig k={1} fov={52} from={[2.2, 1.75, 3.5]} to={[1.8, 1.68, 2.9]} look={[-0.4, 0.95, -1.8]} dur={dur} shake={shot.shake ?? 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><M c="#4a4038" r={1} /></mesh>
      {/* ba bức tường */}
      <mesh position={[0, 1.6, -3.2]} receiveShadow><boxGeometry args={[6.4, 3.2, 0.16]} /><M c="#473f39" r={1} /></mesh>
      <mesh position={[-3.2, 1.6, 0]} receiveShadow><boxGeometry args={[0.16, 3.2, 6.4]} /><M c="#413934" r={1} /></mesh>
      <mesh position={[3.2, 1.6, 0]} receiveShadow><boxGeometry args={[0.16, 3.2, 6.4]} /><M c="#3c352f" r={1} /></mesh>
      <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[6.4, 6.4]} /><M c="#2e2a27" r={1} /></mesh>
      {/* cửa sổ hắt trăng */}
      <mesh position={[-3.1, 1.75, -1.1]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 1.2]} /><M c="#141c2c" e="#5f7bb0" ei={0.9 * moon} />
      </mesh>
      <pointLight position={[-2.6, 1.9, -1.1]} color="#8fa8d8" intensity={26 * moon} distance={12} />
      {/* giường sắt trơ khung */}
      <group position={[-1.5, 0, -2.0]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[1.1, 0.14, 2.1]} /><M c="#6b6258" r={1} /></mesh>
        {[[-0.5, -1.0], [0.5, -1.0], [-0.5, 1.0], [0.5, 1.0]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.18, z]}><boxGeometry args={[0.08, 0.36, 0.08]} /><M c="#33302c" r={0.8} m={0.4} /></mesh>
        ))}
        <mesh position={[0, 0.78, -1.04]}><boxGeometry args={[1.1, 0.72, 0.06]} /><M c="#33302c" r={0.8} m={0.4} /></mesh>
      </group>
      {/* bàn gỗ: bảng tên trắng + dao khắc + tờ giấy */}
      <group position={[1.35, 0, -2.3]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.08, 0.8]} /><M c="#6a5440" r={0.95} /></mesh>
        {[[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.37, z]}><boxGeometry args={[0.07, 0.74, 0.07]} /><M c="#55422f" r={0.95} /></mesh>
        ))}
        <group position={[-0.2, 0.79, 0.05]} rotation={[-Math.PI / 2, 0, 0.18]} scale={0.8}>
          <Plate blank={shot.carved ? false : true} n={shot.n ?? 5} />
        </group>
        {shot.knife !== false && (
          <mesh position={[0.42, 0.81, -0.1]} rotation={[0, 0.7, Math.PI / 2]} castShadow>
            <boxGeometry args={[0.03, 0.5, 0.018]} /><M c="#9aa0a8" r={0.3} m={0.85} />
          </mesh>
        )}
        {shot.paper && (
          <mesh position={[0.3, 0.79, 0.26]} rotation={[-Math.PI / 2, 0, -0.25]}>
            <planeGeometry args={[0.42, 0.58]} /><M c="#ded6c4" e="#cfc6b2" ei={0.18} />
          </mesh>
        )}
      </group>
      {shot.lamp !== false && <pointLight position={[1.4, 2.5, -1.4]} color="#ffb964" intensity={30 * lamp} distance={11} />}
      <pointLight position={[1.2, 1.9, 1.6]} color="#9fb0d0" intensity={6} distance={7} />
      {shot.who && <Person who={shot.who} expr={shot.expr ?? 'tired'} pose={shot.pose ?? 'stand'} pos={[0.3, 0, -0.5]} rot={[0, 2.5, 0]} s={0.95} />}
    </>
  );
};

export const SCENES_NAMES: Record<string, React.FC<any>> = {plate: PlateShot, room12: EmptyRoom};
