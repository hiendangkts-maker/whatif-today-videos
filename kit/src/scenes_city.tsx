// Cảnh cho tập "Nếu Sài Gòn cấm sạch xe máy 24 giờ" — phố ban ngày, tông sáng.
import React from 'react';
import {useCurrentFrame, interpolate, random, Easing} from 'remotion';
import {CamRig, Lights, M} from './models';
import {Person} from './chars_horror';

const W: React.FC<{children: React.ReactNode}> = ({children}) => <>{children}</>;
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const BIKE = ['#2f3d57', '#7a2f34', '#2b5c45', '#5a4a2c', '#3b3b44', '#6b3a5c'];
const SHIRT = ['#c94f4f', '#4f7cc9', '#d7a13b', '#4fa06a', '#8a5bb5', '#d9d2c4'];

/* một chiếc xe máy có người lái, rất đơn giản */
const Bike: React.FC<{seed: string; s?: number}> = ({seed, s = 1}) => {
  const c = BIKE[Math.floor(random(`b${seed}`) * BIKE.length)];
  const sh = SHIRT[Math.floor(random(`s${seed}`) * SHIRT.length)];
  const helmet = random(`h${seed}`) > 0.35;
  return (
    <group scale={s}>
      {/* bánh */}
      {[-0.52, 0.52].map((z) => (
        <mesh key={z} position={[0, 0.26, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.11, 14]} /><M c="#1a1a1e" r={0.95} />
        </mesh>
      ))}
      {/* thân xe */}
      <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.3, 0.26, 1.05]} /><M c={c} r={0.5} m={0.3} /></mesh>
      <mesh position={[0, 0.66, -0.18]} castShadow><boxGeometry args={[0.3, 0.1, 0.5]} /><M c="#1f1f24" r={0.8} /></mesh>
      {/* ghi đông */}
      <mesh position={[0, 0.82, 0.45]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.56, 8]} /><M c="#2a2a30" m={0.7} r={0.4} /></mesh>
      <mesh position={[0, 0.84, 0.58]}><boxGeometry args={[0.2, 0.14, 0.1]} /><M c="#e8e2cf" e="#ffeec2" ei={0.3} /></mesh>
      {/* người lái */}
      <mesh position={[0, 0.95, -0.12]} castShadow><capsuleGeometry args={[0.17, 0.4, 6, 12]} /><M c={sh} r={0.8} /></mesh>
      <mesh position={[0, 1.38, -0.1]} castShadow><sphereGeometry args={[0.17, 14, 12]} /><M c={helmet ? '#23252c' : '#e0b188'} r={helmet ? 0.4 : 0.7} /></mesh>
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, 1.0, 0.16]} rotation={[-1.15, 0, 0]}><capsuleGeometry args={[0.055, 0.34, 5, 8]} /><M c={sh} r={0.8} /></mesh>
      ))}
    </group>
  );
};

/* ---------- 1. dòng xe máy: chạy / đứng im / đường trống ---------- */
const Bikes: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const state = shot.state ?? 'run';          // run | frozen | empty
  const n = state === 'empty' ? 0 : (shot.n ?? 56);
  const sp = state === 'run' ? 0.26 : 0;
  const high = shot.high;                      // góc cao nhìn cả dòng xe
  return (
    <W>
      <Lights bg={shot.dusk ? '#f0a070' : '#bcd8f0'} sky="#ffffff" ground="#6d6a72" sun={[5, 9, 4]} intensity={0.95} fog={[30, 95]} />
      {high
        ? <CamRig k={1.1} fov={48} from={[3.6, 7.2, 7.5]} to={[2.2, 6.2, 5.6]} look={[0, 0.4, -13]} dur={dur} />
        : <CamRig k={1.25} fov={46} from={[2.4, 1.5, 3.2]} to={[1.6, 1.4, 2.0]} look={[0, 0.9, -13]} dur={dur} />}
      {/* mặt đường + vạch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} receiveShadow><planeGeometry args={[15, 120]} /><M c="#55525a" r={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -20]}><planeGeometry args={[140, 130]} /><M c="#8d9185" r={1} /></mesh>
      {Array.from({length: 16}).map((_, i) => {
        const z = -(((i * 7 + f * sp * 3) % 112)) + 6;
        return <mesh key={i} position={[0, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.22, 3]} /><M c="#efeada" /></mesh>;
      })}
      {/* vỉa hè + nhà phố hai bên */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 8.6, 0.16, -20]} receiveShadow><boxGeometry args={[2.4, 0.32, 120]} /><M c="#b9b4a6" r={1} /></mesh>
          {Array.from({length: 11}).map((_, i) => {
            const h = 3.4 + random(`bh${sd}${i}`) * 5.5;
            const col = ['#d9c9a8', '#c8b9a0', '#e2d2b4', '#bfb49c', '#d2bfa4'][Math.floor(random(`bc${sd}${i}`) * 5)];
            return (
              <group key={i} position={[sd * 12.4, 0, 4 - i * 9.5]}>
                <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[4.6, h, 7.6]} /><M c={col} r={1} /></mesh>
                <mesh position={[sd * -2.33, 1.3, 0]}><boxGeometry args={[0.1, 2.2, 4.4]} /><M c="#3f4b58" r={0.4} m={0.2} /></mesh>
              </group>
            );
          })}
        </group>
      ))}
      {/* dòng xe */}
      {Array.from({length: n}).map((_, i) => {
        const lane = (i % 7) - 3;
        const row = Math.floor(i / 7);
        const base = -1.5 - row * 2.7 - random(`oz${i}`) * 0.8;      // dày từ ngay trước máy quay lùi về
        const z = state === 'run' ? ((base + f * sp * 3 + 40) % 40) - 38.5 : base;
        const x = lane * 1.7 + (random(`ox${i}`) - 0.5) * 0.5;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, Math.PI, 0]}>
            <Bike seed={`${i}`} s={1.02} />
          </group>
        );
      })}
      {/* người đi bộ khi đường trống */}
      {state === 'empty' && shot.walkers && [[-1.2, -2.6], [1.1, -5.5], [-0.3, -9]].map(([x, z], i) => (
        <Person key={i} who={i === 1 ? 'linh' : 'nam'} pose="walk" expr="calm" pos={[x, 0, z]} rot={[0, Math.PI + (i - 1) * 0.3, 0]} s={0.78} />
      ))}
    </W>
  );
};

/* ---------- 2. bản đồ nhìn từ trên: vòng tròn bán kính co lại ---------- */
const MapTown: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const shrink = shot.shrink ? interpolate(f, [10, Math.max(30, dur - 10)], [1, 0.135], {...cl, easing: Easing.inOut(Easing.cubic)}) : 1;
  const R = 5.2 * shrink;
  return (
    <W>
      <Lights bg="#dfe7ee" sky="#ffffff" ground="#cfd6cf" sun={[3, 10, 4]} intensity={1.0} />
      <CamRig k={1.02} fov={42} from={[0.15, 19.5, 0.9]} to={[0.05, 18.0, 0.5]} look={[0, 0, -0.2]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[70, 70]} /><M c="#c9d2c6" r={1} /></mesh>
      {/* lưới đường */}
      {[-9, -4.5, 0, 4.5, 9].map((v) => (
        <group key={v}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[v, 0.02, 0]}><planeGeometry args={[1.1, 40]} /><M c="#8d9094" r={1} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, v]}><planeGeometry args={[40, 1.1]} /><M c="#8d9094" r={1} /></mesh>
        </group>
      ))}
      {/* khối nhà */}
      {Array.from({length: 40}).map((_, i) => {
        const gx = (i % 8) - 3.5, gz = Math.floor(i / 8) - 2;
        const h = 0.4 + random(`mh${i}`) * 1.5;
        return (
          <mesh key={i} position={[gx * 2.25 + 1.12, h / 2, gz * 2.25 + 1.12]} castShadow receiveShadow>
            <boxGeometry args={[1.5, h, 1.5]} /><M c={['#e4ddd0', '#d6cfc2', '#eae3d6'][i % 3]} r={1} />
          </mesh>
        );
      })}
      {/* vòng tròn bán kính */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[R - 0.12, R, 72]} /><M c="#f0a500" e="#ffbe2e" ei={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[R, 72]} /><M c="#ffce5c" o={0.2} />
      </mesh>
      {/* nhà của bạn ở tâm */}
      <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.9, 1.0, 0.9]} /><M c="#c0392b" r={0.85} /></mesh>
      {/* các điểm đến: chỗ làm, trường, bệnh viện */}
      {shot.pins && [[-3.3, -2.2, '#2b7fd4'], [2.9, 2.5, '#2e9e5b'], [3.4, -2.7, '#c0392b']].map(([x, z, c], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <mesh position={[0, 1.15, 0]}><sphereGeometry args={[0.34, 16, 14]} /><M c={c as string} e={c as string} ei={0.45} /></mesh>
          <mesh position={[0, 0.55, 0]}><coneGeometry args={[0.16, 0.8, 10]} /><M c={c as string} /></mesh>
        </group>
      ))}
    </W>
  );
};

/* ---------- 3. sạp chợ lúc năm giờ sáng ---------- */
const Market: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <W>
    <Lights bg={shot.empty ? '#8e9bb0' : '#f3c892'} sky="#ffe9c8" ground="#6b6256" sun={[-4, 6, 5]} intensity={0.8} fog={[18, 60]} />
    <CamRig k={1.2} fov={46} from={[2.6, 1.6, 6.2]} to={[1.6, 1.4, 5.0]} look={[0, 0.3, -3]} dur={dur} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><M c="#7b7268" r={1} /></mesh>
    {/* hai dãy sạp */}
    {[-1, 1].map((sd) => (
      <group key={sd}>
        {Array.from({length: 4}).map((_, i) => (
          <group key={i} position={[sd * 3.1, 0, -1 - i * 3.2]}>
            <mesh position={[0, 0.5, 0]} castShadow receiveShadow><boxGeometry args={[2.0, 1.0, 2.4]} /><M c="#8a6a45" r={0.95} /></mesh>
            <mesh position={[0, 2.1, 0]} rotation={[0, 0, sd * 0.12]} castShadow><boxGeometry args={[2.8, 0.06, 2.8]} /><M c={sd > 0 ? '#2f7fbf' : '#c0392b'} r={1} /></mesh>
            {[-0.8, 0, 0.8].map((z) => (
              <mesh key={z} position={[0, 2.06, 0]} />
            ))}
            {/* rau củ trên sạp */}
            {!shot.empty && Array.from({length: 6}).map((_, k) => (
              <mesh key={k} position={[-0.7 + (k % 3) * 0.7, 1.1, -0.7 + Math.floor(k / 3) * 1.0]} castShadow>
                <sphereGeometry args={[0.2 + random(`v${sd}${i}${k}`) * 0.12, 12, 10]} />
                <M c={['#4f9e3a', '#d4642a', '#c9b33a', '#8c3f5f'][Math.floor(random(`vc${sd}${i}${k}`) * 4)]} r={0.85} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    ))}
    {shot.who && <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'stand'} pos={[0.2, 0, -2.2]} rot={[0, Math.PI - 0.3, 0]} s={0.62} />}
    {!shot.empty && shot.bike && <group position={[-1.3, 0, -0.6]} rotation={[0, 1.2, 0]}><Bike seed="mk" s={0.95} /></group>}
  </W>
);

/* ---------- 4. hẻm ban ngày, người giúp nhau ---------- */
const AlleyDay: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <W>
    <Lights bg="#cfe0f0" sky="#ffffff" ground="#8a8378" sun={[3, 9, 5]} intensity={0.95} fog={[22, 70]} />
    <CamRig k={1.2} fov={47} from={[1.8, 1.7, 7.0]} to={[1.0, 1.5, 5.6]} look={[0, 0.9, -7]} dur={dur} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} receiveShadow><planeGeometry args={[4.2, 40]} /><M c="#9a958b" r={1} /></mesh>
    {[-1, 1].map((sd) => (
      <group key={sd}>
        {Array.from({length: 8}).map((_, i) => {
          const h = 3.2 + random(`ah${sd}${i}`) * 3.2;
          return (
            <group key={i} position={[sd * 4.2, 0, 2 - i * 4.4]}>
              <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[4.2, h, 4.2]} /><M c={['#e0d3bb', '#cfc3ab', '#d8cdb6'][i % 3]} r={1} /></mesh>
              <mesh position={[sd * -2.12, 1.4, 0]}><boxGeometry args={[0.08, 1.8, 1.4]} /><M c="#4b5a4e" r={0.8} /></mesh>
            </group>
          );
        })}
      </group>
    ))}
    {/* dây phơi */}
    {[-3, -8].map((z) => (
      <mesh key={z} position={[0, 3.4, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, 8, 6]} /><M c="#3a3a3a" /></mesh>
    ))}
    {shot.who && <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'walk'} pos={[-0.7, 0, -2.6]} rot={[0, Math.PI - 0.25, 0]} s={0.66} />}
    {shot.who2 && <Person who={shot.who2} expr={shot.expr2 ?? 'calm'} pose={shot.pose2 ?? 'stand'} pos={[0.95, 0, -3.6]} rot={[0, 0.35, 0]} s={0.66} />}
    {shot.bike && <group position={[1.5, 0, -3.4]} rotation={[0, 1.4, 0]}><Bike seed="al" s={0.9} /></group>}
  </W>
);

export const SCENES_CITY: Record<string, React.FC<any>> = {
  bikes: Bikes, maptown: MapTown, market: Market, alleyday: AlleyDay,
};
