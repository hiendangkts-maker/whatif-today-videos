// Cảnh 3D cho truyện ma "Phòng số 7" — tông tối, sương mù, đèn hành lang chập chờn.
import React from 'react';
import {useCurrentFrame, interpolate, random, Easing} from 'remotion';
import {CamRig, Lights, M, lerp, ease} from './models';
import {Person} from './chars_horror';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W: React.FC<{children: React.ReactNode}> = ({children}) => <>{children}</>;
const DARK = '#05070e';

/* đèn huỳnh quang chập chờn */
const flick = (f: number, seed = 'a') => {
  const r = random(`${seed}${Math.floor(f / 2)}`);
  return r > 0.86 ? 0.3 + random(`${seed}b${f}`) * 0.4 : 1;
};

/* bụi lơ lửng trong luồng sáng */
const Dust: React.FC<{n?: number; x?: number; y?: number; z?: number; s?: number}> =
  ({n = 14, x = 0, y = 0, z = 0, s = 3}) => {
    const f = useCurrentFrame();
    return (
      <group position={[x, y, z]}>
        {Array.from({length: n}).map((_, i) => {
          const sx = (random(`dx${i}`) - 0.5) * s * 2;
          const sz = (random(`dz${i}`) - 0.5) * s;
          const t = ((f * (0.2 + random(`dv${i}`) * 0.3) + i * 20) % 140) / 140;
          return (
            <mesh key={i} position={[sx, -1.6 + t * 3.2, sz]} scale={0.022 + random(`ds${i}`) * 0.02}>
              <sphereGeometry args={[1, 6, 6]} /><M c="#ffe9c2" e="#ffe9c2" ei={0.9} o={0.5 * (1 - Math.abs(t - 0.5) * 1.4)} />
            </mesh>
          );
        })}
      </group>
    );
  };

/* một cánh cửa phòng trọ */
const DoorPanel: React.FC<{x?: number; z?: number; num?: boolean; open?: number; dim?: number}> =
  ({x = 0, z = -4, num = false, open = 0, dim = 1}) => (
    <group position={[x, -1.1, z]}>
      <mesh position={[0, 0, -0.08]}><boxGeometry args={[2.1, 4.1, 0.1]} /><M c="#15161f" /></mesh>
      <group position={[-0.95, 0, 0]} rotation={[0, open, 0]}>
        <mesh position={[0.95, 0, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 3.9, 0.12]} /><M c="#4a3328" r={0.9} /></mesh>
        <mesh position={[0.95, 0.9, 0.08]}><boxGeometry args={[1.3, 1.4, 0.03]} /><M c="#3c2a21" r={0.95} /></mesh>
        <mesh position={[0.95, -0.9, 0.08]}><boxGeometry args={[1.3, 1.4, 0.03]} /><M c="#3c2a21" r={0.95} /></mesh>
        <mesh position={[1.7, -0.1, 0.12]}><sphereGeometry args={[0.09, 14, 12]} /><M c="#c9a227" m={0.9} r={0.3} /></mesh>
        <mesh position={[0.95, 1.75, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.055, 0.055, 0.06, 14]} /><M c="#2a2a30" m={0.8} /></mesh>
        {num && (
          <group position={[0.95, 1.2, 0.11]}>
            <mesh position={[-0.02, 0.1, 0]} rotation={[0, 0, -0.25]}><boxGeometry args={[0.34, 0.055, 0.03]} /><M c="#d9c38a" e="#d9c38a" ei={0.25 * dim} m={0.8} /></mesh>
            <mesh position={[0.05, -0.2, 0]} rotation={[0, 0, -0.45]}><boxGeometry args={[0.055, 0.66, 0.03]} /><M c="#d9c38a" e="#d9c38a" ei={0.25 * dim} m={0.8} /></mesh>
          </group>
        )}
      </group>
    </group>
  );

/* hành lang: trần, sàn, hai dãy cửa, đèn tuýp */
const HallSet: React.FC<{lit?: number; boost?: number}> = ({lit = 1, boost = 1}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, -10]} receiveShadow><planeGeometry args={[7, 46]} /><M c="#2a2520" r={1} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.3, -10]}><planeGeometry args={[7, 46]} /><M c="#15151c" r={1} /></mesh>
    {[-3.5, 3.5].map((x) => (
      <mesh key={x} position={[x, 0, -10]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[46, 6.4]} /><M c="#2e2a2a" r={1} />
      </mesh>
    ))}
    {[-6, -12, -18].map((z) => <DoorPanel key={z} x={-3.4} z={z} dim={lit} />)}
    {[-9, -15].map((z) => <DoorPanel key={z} x={3.4} z={z} dim={lit} />)}
    {[-4, -11, -18].map((z, i) => (
      <group key={z} position={[0, 3.1, z]}>
        <mesh><boxGeometry args={[0.5, 0.18, 2.4]} /><M c="#e8e2c8" e="#ffe9b8" ei={1.3 * lit * boost} /></mesh>
        <pointLight position={[0, -0.6, 0]} color="#ffd9a0" intensity={(i === 0 ? 26 : 16) * lit * boost} distance={13} decay={2} />
      </group>
    ))}
  </group>
);

/* ---------- 1. hành lang ---------- */
const Hall: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lit = shot.flick ? flick(f, 'h') : 1;
  const who = shot.who as any;
  return (
    <W>
      <Lights bg={DARK} sky="#38405e" ground="#14121a" sun={[0, 6, 2]} intensity={0.1} fog={[6, 30]} />
      <CamRig fov={50} k={1.25} from={[0.4, 0.2, 4.2]} to={[0, 0, 2.2]} look={[0, -0.4, -12]} dur={dur} />
      <HallSet lit={lit} />
      <Dust x={0} y={1.4} z={-4} s={2.4} />
      {who && (
        <Person who={who} expr={shot.expr ?? 'dead'} pose={shot.pose ?? 'stand'} glow={shot.glow !== false}
          pos={[shot.x ?? 0, -3.1, shot.z ?? -16]} rot={[0, Math.PI, 0]} s={1.05} breathe={false} />
      )}
      {shot.rim !== false && <pointLight position={[0, 0.5, -19]} color="#6f86c8" intensity={10} distance={14} />}
    </W>
  );
};

/* ---------- 2. cửa phòng số 7 ---------- */
const Door7: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lit = shot.flick ? flick(f, 'd') : 1;
  const hit = shot.state === 'knock'
    ? [0, 11, 22].reduce((a, k) => a + Math.max(0, 1 - Math.abs(f - 6 - k) / 2.5), 0) : 0;
  return (
    <W>
      <Lights bg={DARK} sky="#38405e" ground="#14121a" sun={[1, 5, 3]} intensity={0.12} fog={[4, 22]} />
      <CamRig fov={44} k={1.2} from={[1.1, 0.25, 4.3]} to={[0.3, 0.1, 3.3]} look={[0, -0.3, -1]} dur={dur} shake={hit > 0.4 ? 0.1 : 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow><planeGeometry args={[14, 14]} /><M c="#2a2520" r={1} /></mesh>
      <mesh position={[0, 0, -1.4]}><planeGeometry args={[14, 9]} /><M c="#2e2a2a" r={1} /></mesh>
      <group position={[0, 0, -0.1 + hit * 0.06]}>
        <DoorPanel x={0} z={-1} num dim={lit} open={shot.open ?? 0} />
      </group>
      <pointLight position={[1.4, 2.6, 2.2]} color="#ffd9a0" intensity={22 * lit} distance={11} />
      <pointLight position={[-2.2, -1.0, 1.6]} color="#4f69a8" intensity={7} distance={9} />
      <Dust x={0.4} y={1.2} z={0.6} s={1.6} n={10} />
    </W>
  );
};

/* ---------- 3. nhìn qua mắt thần ---------- */
const Peep: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lit = flick(f, 'p');
  const self = shot.state === 'self';
  const step = self ? interpolate(f, [0, dur], [0, 1], cl) : 0;
  return (
    <W>
      <Lights bg={DARK} sky="#38405e" ground="#14121a" sun={[0, 6, 2]} intensity={0.1} fog={[5, 26]} />
      <CamRig fov={58} k={1.05} from={[0, -0.35, 1.2]} to={[0, -0.45, 0.8]} look={[0, -0.75, -9]} dur={dur} />
      <HallSet lit={lit} boost={2.6} />
      {self && (
        <>
          <Person who="copy" expr={shot.expr ?? 'dead'} glow pos={[0, -3.1, lerp(-7.5, -4.2, ease(step))]}
            rot={[0, Math.PI, 0]} s={1.05} breathe={false} />
          <pointLight position={[0, -0.8, lerp(-9, -5.6, ease(step))]} color="#8aa2dd" intensity={16} distance={8} />
        </>
      )}
      {shot.state === 'late' && <Person who="copy" expr="smirk" glow pos={[0.3, -3.1, -12]} rot={[0, Math.PI, 0]} breathe={false} />}
    </W>
  );
};

/* ---------- 4. phòng trọ ---------- */
const RoomSet: React.FC<{lamp?: number}> = ({lamp = 1}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow><planeGeometry args={[16, 16]} /><M c="#3a2f27" r={1} /></mesh>
    <mesh position={[0, 0.4, -4.6]} receiveShadow><boxGeometry args={[12, 7, 0.4]} /><M c="#2b2a33" r={1} /></mesh>
    <mesh position={[-4.6, 0.4, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[12, 7]} /><M c="#262630" r={1} /></mesh>
    <group position={[-1.6, -2.5, -1.4]}>
      <mesh castShadow receiveShadow><boxGeometry args={[3.4, 0.9, 5.4]} /><M c="#4a3f38" r={0.95} /></mesh>
      <mesh position={[0, 0.5, -0.4]} receiveShadow><boxGeometry args={[3.2, 0.25, 4.2]} /><M c="#8d8373" r={1} /></mesh>
      <mesh position={[0, 0.72, -2.1]}><boxGeometry args={[1.5, 0.35, 0.9]} /><M c="#b9ad96" r={1} /></mesh>
    </group>
    <group position={[2.6, -2.2, -2.6]}>
      <mesh castShadow><boxGeometry args={[1.8, 0.2, 1.4]} /><M c="#4a3328" r={0.9} /></mesh>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.1, 0.14, 0.8, 12]} /><M c="#23232b" /></mesh>
      <mesh position={[0, 1.05, 0]}><coneGeometry args={[0.52, 0.6, 18, 1, true]} /><M c="#e8c98a" e="#ffcf8a" ei={0.9 * lamp} /></mesh>
      <pointLight position={[0, 0.95, 0.2]} color="#ffbe72" intensity={20 * lamp} distance={10} decay={2} />
    </group>
  </group>
);

const RoomDark: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lamp = shot.flick ? flick(f, 'r') : 1;
  return (
    <W>
      <Lights bg={DARK} sky="#2e3550" ground="#14121a" sun={[2, 5, 3]} intensity={0.12} fog={[6, 24]} />
      <CamRig fov={50} k={1.25} from={[2.6, 0.6, 5.2]} to={[1.1, 0.35, 4.4]} look={[-0.1, -1.8, 0.2]} dur={dur} />
      <RoomSet lamp={lamp} />
      {shot.who && (
        <>
          <Person who={shot.who} expr={shot.expr ?? 'tired'} pose={shot.pose ?? 'sit'} pos={[-0.3, -2.1, 1.0]} rot={[0, 0.5, 0]} s={0.96} />
          <pointLight position={[1.6, -0.5, 2.8]} color="#ffbe72" intensity={12} distance={9} />
        </>
      )}
      <Dust x={2.6} y={-0.6} z={-2} s={1.4} n={10} />
    </W>
  );
};

/* ---------- 5. tủ quần áo ---------- */
const Closet: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  // gõ từ bên trong: tủ giật ba nhịp
  const bump = shot.knock ? [0, 11, 22].reduce((a, k) => a + Math.max(0, 1 - Math.abs(f - 8 - k) / 2.5), 0) : 0;
  const open = shot.state === 'open'
    ? interpolate(f, [4, Math.max(20, dur - 4)], [0.05, 1.15], {...cl, easing: Easing.inOut(Easing.quad)}) : 0.05;
  const lamp = flick(f, 'c');
  return (
    <W>
      <Lights bg={DARK} sky="#2e3550" ground="#14121a" sun={[2, 5, 3]} intensity={0.1} fog={[5, 20]} />
      <CamRig fov={50} k={1.25} from={[0.4, 0.4, 5.2]} to={[-0.2, 0.2, 4.5]} look={[-0.3, -0.7, -1]} dur={dur} shake={bump > 0.4 ? 0.1 : 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow><planeGeometry args={[14, 14]} /><M c="#3a2f27" r={1} /></mesh>
      <mesh position={[0, 0, -2.2]}><planeGeometry args={[14, 9]} /><M c="#2b2a33" r={1} /></mesh>
      <group position={[bump * 0.07, -0.6, -1.2 + bump * 0.05]} rotation={[0, 0, bump * 0.012]}>
        {/* khung tủ rỗng: lưng, hai hông, nóc và đáy */}
        <mesh position={[0, 0, -0.78]} receiveShadow><boxGeometry args={[3.3, 5, 0.1]} /><M c="#1b1410" r={1} /></mesh>
        <mesh position={[-1.6, 0, 0]} receiveShadow><boxGeometry args={[0.12, 5, 1.6]} /><M c="#3a2a22" r={0.95} /></mesh>
        <mesh position={[1.6, 0, 0]} receiveShadow><boxGeometry args={[0.12, 5, 1.6]} /><M c="#3a2a22" r={0.95} /></mesh>
        <mesh position={[0, 2.45, 0]} castShadow><boxGeometry args={[3.3, 0.12, 1.6]} /><M c="#43312a" r={0.95} /></mesh>
        <mesh position={[0, -2.45, 0]} receiveShadow><boxGeometry args={[3.3, 0.12, 1.6]} /><M c="#43312a" r={0.95} /></mesh>
        {/* thanh treo */}
        <mesh position={[0, 1.9, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 3.1, 10]} /><M c="#6b6b74" m={0.7} /></mesh>
        {/* đồ bên trong nửa trái */}
        {open > 0.3 && [-1.25, -0.85, -0.45].map((x, i) => (
          <mesh key={i} position={[x, 0.1, 0.0]} scale={[0.3, 1.5, 0.12]}><boxGeometry args={[1, 1, 1]} />
            <M c={['#8e8571', '#5f6878', '#7d6d58'][i]} e={['#3a3730', '#2e343f', '#352e26'][i]} ei={0.45} r={1} /></mesh>
        ))}
        {shot.mirror && (
          <mesh position={[-0.55, -1.5, 0.35]} rotation={[0.12, 0.4, -0.06]}><boxGeometry args={[0.66, 1.3, 0.07]} />
            <M c="#2a3142" r={0.85} e="#2b3a56" ei={0.25} /></mesh>
        )}
        {open > 0.45 && [-1.34, -1.06].map((x) => (
          <mesh key={x} position={[x, -0.75, 0.52]} scale={0.052}><sphereGeometry args={[1, 10, 8]} /><M c="#fff6d8" e="#fff6d8" ei={1.8} /></mesh>
        ))}
        {open > 0.3 && <pointLight position={[-0.9, 1.1, 1.8]} color="#bcc8e6" intensity={9} distance={4.4} decay={2.1} />}
        {/* cánh phải cố định */}
        <mesh position={[0.83, 0, 0.84]}><boxGeometry args={[1.6, 4.8, 0.1]} /><M c="#4e3a30" r={0.9} /></mesh>
        <mesh position={[0.12, -0.1, 0.9]}><sphereGeometry args={[0.08, 12, 10]} /><M c="#c9a227" m={0.9} /></mesh>
        {/* cánh trái mở ra phía người xem */}
        {/* cánh trái kiểu lùa: trượt sang trái để lộ bên trong */}
        <group position={[-0.83 - open * 2.3, 0, 0.93]}>
          <mesh castShadow><boxGeometry args={[1.62, 4.8, 0.1]} /><M c="#4e3a30" r={0.9} /></mesh>
          <mesh position={[0.68, -0.1, 0.07]}><sphereGeometry args={[0.08, 12, 10]} /><M c="#c9a227" m={0.9} /></mesh>
        </group>
      </group>
      <pointLight position={[2.2, 1.6, 3.0]} color="#ffbe72" intensity={30 * lamp} distance={14} />
      <pointLight position={[-2.8, 0.8, 2.6]} color="#7e8fc0" intensity={16} distance={13} />
    </W>
  );
};

/* ---------- 6. gương ---------- */
const Mirror: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const app = interpolate(f, [8, Math.max(26, dur - 2)], [0, 1], cl);
  const lamp = flick(f, 'm');
  const lag = shot.lag ? Math.sin((f - 9) / 14) * 0.18 : 0;   // bóng trong gương chậm nửa nhịp
  return (
    <W>
      <Lights bg={DARK} sky="#2e3550" ground="#14121a" sun={[2, 5, 3]} intensity={0.1} fog={[6, 22]} />
      <CamRig fov={48} k={1.25} from={[1.3, 0.3, 5.0]} to={[0.4, 0.15, 4.2]} look={[0, -0.9, -1]} dur={dur} />
      <mesh position={[0, 0, -2.6]}><planeGeometry args={[16, 11]} /><M c="#2b2a33" r={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow><planeGeometry args={[16, 16]} /><M c="#3a2f27" r={1} /></mesh>
      {/* khung gương */}
      <group position={[-0.6, -0.5, -2.2]}>
        <mesh castShadow><boxGeometry args={[3.4, 5.0, 0.18]} /><M c="#3a2a22" r={0.9} /></mesh>
        <mesh position={[0, 0, 0.1]}><planeGeometry args={[3.0, 4.6]} /><M c="#0d1322" m={0.9} r={0.18} e="#1b2742" ei={0.3} /></mesh>
        {/* ảnh trong gương, lệch nhịp */}
        <group position={[0, -1.55, 0.14]} rotation={[0, Math.PI + lag, 0]} scale={0.92}>
          <Person who={shot.who ?? 'nam'} expr={shot.mexpr ?? 'scared'} breathe={false} />
        </group>
        {/* cái bóng hiện dần sau lưng ảnh */}
        {app > 0.05 && (
          <group position={[0.75, -1.5, 0.12]} rotation={[0, Math.PI, 0]} scale={0.9 * (0.8 + app * 0.2)}>
            <Person who={shot.rwho ?? 'copy'} expr={shot.rexpr ?? 'smirk'} glow breathe={false} />
          </group>
        )}
      </group>
      {/* người thật, quay lưng về máy quay */}
      <Person who={shot.who ?? 'nam'} expr={shot.expr ?? 'scared'} pos={[0.9, -3.1, 0.6]} rot={[0, -2.5, 0]} s={1.0} />
      <pointLight position={[2.4, 1.2, 2.6]} color="#ffbe72" intensity={30 * lamp} distance={14} />
      <pointLight position={[-2.6, 0.4, 1.6]} color="#6f86c8" intensity={10} distance={12} />
    </W>
  );
};

/* ---------- 7. cửa sổ mưa ---------- */
const RainWindow: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  return (
    <W>
      <Lights bg="#070a14" sky="#2e3550" ground="#14121a" sun={[0, 4, 2]} intensity={0.14} fog={[5, 22]} />
      <CamRig fov={46} k={1.25} from={[1.0, 0.3, 4.2]} to={[0.2, 0.1, 3.5]} look={[0, -0.2, -1]} dur={dur} />
      <mesh position={[0, 0, -2.2]}><planeGeometry args={[14, 10]} /><M c="#23232e" r={1} /></mesh>
      <group position={[0, 0.1, -2.0]}>
        <mesh><boxGeometry args={[3.4, 3.8, 0.18]} /><M c="#2a2118" r={0.95} /></mesh>
        <mesh position={[0, 0, 0.1]}><planeGeometry args={[3.0, 3.4]} /><M c="#1a2a46" e="#24406e" ei={0.45} /></mesh>
        <mesh position={[0, 0, 0.12]}><boxGeometry args={[0.09, 3.4, 0.04]} /><M c="#2a2118" /></mesh>
        <mesh position={[0, 0, 0.12]}><boxGeometry args={[3.0, 0.09, 0.04]} /><M c="#2a2118" /></mesh>
        {Array.from({length: 26}).map((_, i) => {
          const x = (random(`rx${i}`) - 0.5) * 2.8;
          const t = ((f * (1.6 + random(`rv${i}`) * 1.6) + i * 9) % 60) / 60;
          return <mesh key={i} position={[x, 1.7 - t * 3.4, 0.13]} scale={[0.012, 0.11 + random(`rl${i}`) * 0.1, 0.01]}>
            <boxGeometry args={[1, 1, 1]} /><M c="#9fc7ff" e="#9fc7ff" ei={0.8} o={0.75} /></mesh>;
        })}
        {/* bóng ai đó in trên kính */}
        {shot.shade && <mesh position={[0.2, -0.2, 0.09]} scale={[0.5, 1.1, 0.05]}><sphereGeometry args={[1, 16, 14]} /><M c="#0a0e18" o={0.8} /></mesh>}
      </group>
      <pointLight position={[0, 0.4, -1.2]} color="#4a7ad0" intensity={13} distance={10} />
      <pointLight position={[2.6, 1.2, 2.4]} color="#ffbe72" intensity={9} distance={9} />
    </W>
  );
};

/* ---------- 8. sảnh trọ: bà Tư sau quầy ---------- */
const Landlady: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <W>
    <Lights bg="#20242e" sky="#8f9bb3" ground="#3a3228" sun={[3, 7, 4]} intensity={0.5} fog={[8, 28]} />
    <CamRig fov={46} k={1.2} from={[0.9, 0.5, 5.8]} to={[0.1, 0.35, 5.0]} look={[0, -1.7, -1.2]} dur={dur} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow><planeGeometry args={[20, 20]} /><M c="#463c33" r={1} /></mesh>
    <mesh position={[0, 0.4, -5.0]}><boxGeometry args={[16, 7, 0.4]} /><M c="#4b4740" r={1} /></mesh>
    {/* quầy lùi ra sau, không che mặt bà Tư */}
    <mesh position={[-2.6, -2.3, -3.6]} castShadow receiveShadow><boxGeometry args={[3.0, 1.6, 1.1]} /><M c="#4a3328" r={0.9} /></mesh>
    <mesh position={[-2.6, -1.46, -3.5]} rotation={[-0.1, 0.2, 0]}><boxGeometry args={[0.8, 0.06, 0.6]} /><M c="#d8cfb8" r={1} /></mesh>
    {/* bóng đèn sảnh */}
    <mesh position={[0, 2.4, -2.4]}><boxGeometry args={[0.45, 0.16, 1.8]} /><M c="#e8e2c8" e="#ffeccb" ei={1.1} /></mesh>
    <Person who="batu" expr={shot.bexpr ?? 'calm'} pose={shot.bpose ?? 'stand'} pos={[-1.25, -3.1, -1.1]} rot={[0, 0.5, 0]} />
    {shot.who2 && <Person who={shot.who2} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'stand'} pos={[1.35, -3.1, -0.5]} rot={[0, -0.6, 0]} />}
    <pointLight position={[1.2, 2.4, 1.8]} color="#e8eeff" intensity={24} distance={18} />
    <pointLight position={[-3, 1.2, 0.5]} color="#ffd9a0" intensity={10} distance={12} />
  </W>
);

/* ---------- 9. bản sao đứng ngoài cửa ---------- */
const SelfOut: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lit = flick(f, 's');
  return (
    <W>
      <Lights bg={DARK} sky="#38405e" ground="#14121a" sun={[0, 6, 2]} intensity={0.1} fog={[4, 20]} />
      <CamRig fov={46} k={1.15} from={[0.5, -0.9, 3.6]} to={[0, -1.05, 2.6]} look={[0, -1.5, -2.2]} dur={dur} shake={shot.shake ? 0.12 : 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, -4]} receiveShadow><planeGeometry args={[7, 22]} /><M c="#2a2520" r={1} /></mesh>
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 0, -6]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}><planeGeometry args={[22, 6.4]} /><M c="#2e2a2a" r={1} /></mesh>
      ))}
      <group position={[0, 0, -3.4]}><DoorPanel x={0} z={0} num dim={lit} /></group>
      <Person who={shot.who ?? 'copy'} expr={shot.expr ?? 'dead'} pose={shot.pose ?? 'stand'} glow
        pos={[0.15, -3.1, -2.1]} rot={[0, Math.PI - 0.12, 0]} s={1.04} breathe={false} />
      <pointLight position={[0.2, -0.6, -3.2]} color="#7f9ad8" intensity={14} distance={7} />
      <mesh position={[0, 3.1, -1]}><boxGeometry args={[0.5, 0.18, 2.2]} /><M c="#e8e2c8" e="#ffe9b8" ei={1.2 * lit} /></mesh>
      <pointLight position={[0, 2.6, -1]} color="#ffd9a0" intensity={26 * lit} distance={12} />
      <pointLight position={[0, 0.2, 3]} color="#6f86c8" intensity={8} distance={10} />
      <Dust x={0} y={0.6} z={-1.2} s={1.8} n={12} />
    </W>
  );
};

/* ---------- 10. hành lang lúc kết ---------- */
const EndHall: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lit = flick(f, 'e');
  const close = interpolate(f, [6, Math.max(24, dur - 6)], [0.9, 0], {...cl, easing: Easing.in(Easing.quad)});
  return (
    <W>
      <Lights bg={DARK} sky="#4e567a" ground="#1b1a22" sun={[0, 6, 2]} intensity={0.26} fog={[9, 34]} />
      <CamRig fov={48} k={1.3} from={[-0.6, 0.3, 4.6]} to={[0.2, 0.1, 3.4]} look={[0, -0.5, -3]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, -6]} receiveShadow><planeGeometry args={[7, 26]} /><M c="#2a2520" r={1} /></mesh>
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 0, -7]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}><planeGeometry args={[26, 6.4]} /><M c="#2e2a2a" r={1} /></mesh>
      ))}
      <group position={[0, 0, -3.6]}><DoorPanel x={0} z={0} num open={shot.still ? 0 : close} dim={lit} /></group>
      {shot.who && <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'stand'} pos={[1.2, -3.1, -1.2]} rot={[0, Math.PI + 0.3, 0]} />}
      <mesh position={[0, 3.1, -1.2]}><boxGeometry args={[0.5, 0.18, 2.2]} /><M c="#e8e2c8" e="#ffe9b8" ei={1.1 * lit} /></mesh>
      <pointLight position={[0, 2.6, -1.2]} color="#ffd9a0" intensity={60 * lit} distance={18} />
      <pointLight position={[0, 1.4, -3.0]} color="#8fa6d8" intensity={12} distance={9} />
      <pointLight position={[0.6, 0.4, 2.2]} color="#9fb4e0" intensity={14} distance={12} />
      <Dust x={0} y={0.8} z={-1.4} s={1.8} n={12} />
    </W>
  );
};

/* ---------- 11. đồng hồ treo tường ---------- */
const ClockWall: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const mn = (shot.min ?? 7) + f / 1800;
  const minA = -(mn / 60) * Math.PI * 2;
  const hourA = -((shot.hour ?? 0) + mn / 60) / 12 * Math.PI * 2;
  const lamp = flick(f, 'k');
  const R = 1.25;
  return (
    <W>
      <Lights bg={DARK} sky="#2e3550" ground="#14121a" sun={[2, 5, 3]} intensity={0.12} fog={[6, 22]} />
      <CamRig fov={40} k={1.3} from={[1.0, 0.5, 7.0]} to={[0.2, 0.25, 6.2]} look={[0, 0.1, -1]} dur={dur} />
      <mesh position={[0, 0, -1.7]} receiveShadow><planeGeometry args={[18, 14]} /><M c="#2b2a33" r={1} /></mesh>
      <group position={[0, 0.25, -1.5]}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[R, R, 0.16, 40]} /><M c="#cfc7b2" r={0.85} /></mesh>
        <mesh position={[0, 0, 0.1]}><circleGeometry args={[R * 0.92, 40]} /><M c="#efe7d3" /></mesh>
        {Array.from({length: 12}).map((_, i) => (
          <mesh key={i} position={[Math.sin(i * Math.PI / 6) * R * 0.78, Math.cos(i * Math.PI / 6) * R * 0.78, 0.12]}
            rotation={[0, 0, -i * Math.PI / 6]} scale={[i % 3 === 0 ? 0.07 : 0.04, i % 3 === 0 ? 0.17 : 0.1, 0.02]}>
            <boxGeometry args={[1, 1, 1]} /><M c="#2a2a30" />
          </mesh>
        ))}
        <group rotation={[0, 0, hourA]} position={[0, 0, 0.14]}>
          <mesh position={[0, R * 0.26, 0]}><boxGeometry args={[0.085, R * 0.52, 0.03]} /><M c="#1d1d24" /></mesh>
        </group>
        <group rotation={[0, 0, minA]} position={[0, 0, 0.16]}>
          <mesh position={[0, R * 0.38, 0]}><boxGeometry args={[0.055, R * 0.76, 0.03]} /><M c="#1d1d24" /></mesh>
        </group>
        <group rotation={[0, 0, -(f / 30) * Math.PI / 30]} position={[0, 0, 0.18]}>
          <mesh position={[0, R * 0.35, 0]}><boxGeometry args={[0.03, R * 0.8, 0.02]} /><M c="#8a1f1f" /></mesh>
        </group>
        <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.05, 12]} /><M c="#1d1d24" /></mesh>
      </group>
      <pointLight position={[2.2, 1.6, 2.6]} color="#ffbe72" intensity={26 * lamp} distance={14} />
      <pointLight position={[-2.4, -1.2, 2.0]} color="#5a6ea0" intensity={9} distance={12} />
    </W>
  );
};

/* ---------- 12. hẻm trọ ---------- */
const Alley: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const night = shot.time === 'night';
  return (
    <W>
      <Lights bg={night ? '#070a14' : '#242a33'} sky={night ? '#2a3350' : '#9aa6bb'} ground="#3a3228"
        sun={[2, 6, 3]} intensity={night ? 0.16 : 0.75} fog={[7, 30]} />
      <CamRig fov={50} k={1.2} from={[1.2, 0.0, 5.4]} to={[0.2, -0.1, 4.6]} look={[-0.2, -1.6, -1]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, -6]} receiveShadow><planeGeometry args={[9, 34]} /><M c="#4a443e" r={1} /></mesh>
      {[-4.0, 4.0].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.2, -8]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[30, 10]} /><M c={x > 0 ? '#5a5048' : '#4e4a46'} r={1} />
          </mesh>
          {[-3, -8, -13].map((z) => (
            <mesh key={z} position={[x > 0 ? x - 0.3 : x + 0.3, -0.4, z]}><boxGeometry args={[0.12, 1.6, 1.1]} /><M c="#2a3550" e="#3c5280" ei={night ? 0.5 : 0.1} /></mesh>
          ))}
        </group>
      ))}
      {/* bóng đèn hẻm */}
      <group position={[2.6, 2.2, -5]}>
        <mesh><sphereGeometry args={[0.22, 14, 12]} /><M c="#ffe3ae" e="#ffd9a0" ei={night ? 1.6 : 0.4} /></mesh>
        <pointLight color="#ffd9a0" intensity={night ? 26 : 6} distance={16} />
      </group>
      {/* biển số nhà */}
      <mesh position={[-3.6, 0.6, -3]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[1.5, 0.7, 0.06]} /><M c="#1d2a46" e="#2d4470" ei={0.3} /></mesh>
      {shot.who && (<>
        <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'walk'} pos={[-0.5, -3.1, 1.4]} rot={[0, 0.25, 0]} s={1.05} />
        <pointLight position={[0.6, 0.8, 3.4]} color="#ffe2b4" intensity={16} distance={9} />
      </>)}
      <Dust x={1.5} y={0.4} z={-4} s={2.6} n={12} />
    </W>
  );
};

/* ---------- 13. cửa phòng bên: Linh ---------- */
const NextDoor: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lit = shot.flick ? flick(f, 'n') : 1;
  return (
    <W>
      <Lights bg={DARK} sky="#49536e" ground="#14121a" sun={[1, 6, 3]} intensity={shot.day ? 0.45 : 0.12} fog={[5, 24]} />
      <CamRig fov={48} k={1.25} from={[1.5, 0.5, 5.0]} to={[0.4, 0.3, 4.2]} look={[0, -1.2, -1.6]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, -2]} receiveShadow><planeGeometry args={[12, 16]} /><M c="#2a2520" r={1} /></mesh>
      <mesh position={[0, 0, -2.6]}><planeGeometry args={[14, 10]} /><M c="#2e2a2a" r={1} /></mesh>
      <group position={[-1.3, 0, -2.3]}><DoorPanel x={0} z={0} open={shot.open ?? 0.5} dim={lit} /></group>
      <Person who="linh" expr={shot.expr ?? 'scared'} pose={shot.pose ?? 'stand'} pos={[-0.3, -3.1, -1.1]} rot={[0, 2.5, 0]} />
      {shot.who2 && <Person who={shot.who2} expr={shot.expr2 ?? 'calm'} pos={[1.8, -3.1, 0.2]} rot={[0, -1.0, 0]} />}
      <mesh position={[0, 3.1, -0.4]}><boxGeometry args={[0.5, 0.18, 2.2]} /><M c="#e8e2c8" e="#ffe9b8" ei={1.1 * lit} /></mesh>
      <pointLight position={[0, 2.6, -0.4]} color="#ffd9a0" intensity={24 * lit} distance={13} />
      <pointLight position={[-2.5, 0.2, 1.4]} color="#6f86c8" intensity={8} distance={11} />
    </W>
  );
};

/* ---------- 14. hồi tưởng: Khoa trong phòng ---------- */
const Flashback: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const grain = 0.75 + random(`g${f}`) * 0.25;
  return (
    <W>
      <Lights bg="#0a1018" sky="#3c5a78" ground="#161a22" sun={[2, 5, 3]} intensity={0.12} fog={[5, 20]} />
      <CamRig fov={48} k={1.25} from={[1.8, 0.5, 5.0]} to={[0.6, 0.3, 4.2]} look={[0, -1.4, -1]} dur={dur} shake={0.05} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow><planeGeometry args={[16, 16]} /><M c="#2f3238" r={1} /></mesh>
      <mesh position={[0, 0, -3.2]}><planeGeometry args={[16, 11]} /><M c="#23303c" r={1} /></mesh>
      {/* bàn + sổ + đèn */}
      <group position={[0, -2.1, -0.4]}>
        <mesh castShadow><boxGeometry args={[3.2, 0.18, 1.8]} /><M c="#4a3328" r={0.9} /></mesh>
        <mesh position={[-1.2, 0.6, 0]}><cylinderGeometry args={[0.08, 0.12, 1.1, 10]} /><M c="#23232b" /></mesh>
        <mesh position={[-1.2, 1.2, 0.1]} rotation={[0.5, 0, 0]}><coneGeometry args={[0.42, 0.5, 16, 1, true]} /><M c="#dfe8ff" e="#cfe2ff" ei={1.1 * grain} /></mesh>
        <pointLight position={[-1.0, 1.1, 0.5]} color="#bcd4ff" intensity={24 * grain} distance={9} />
        <mesh position={[0.4, 0.14, 0.2]} rotation={[0, 0.2, 0]}><boxGeometry args={[1.1, 0.07, 0.8]} /><M c="#ded5bd" r={1} /></mesh>
      </group>
      <Person who="khoa" expr={shot.expr ?? 'tired'} pose={shot.pose ?? 'sit'} pos={[0.5, -2.1, 1.2]} rot={[0, -0.35, 0]} s={1.0} />
      <Dust x={0} y={-0.4} z={0.4} s={2} n={12} />
    </W>
  );
};

/* ---------- 15. cuốn sổ của người cũ ---------- */
const Diary: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const rows = shot.state === 'last' ? 7 : 5;
  const write = interpolate(f, [6, Math.max(24, dur - 6)], [0, 1], cl);
  const lamp = flick(f, 'b');
  return (
    <W>
      <Lights bg={DARK} sky="#2e3550" ground="#14121a" sun={[2, 5, 3]} intensity={0.1} fog={[3, 14]} />
      <CamRig fov={42} k={1.25} from={[0.5, 2.3, 2.6]} to={[0.1, 1.9, 2.2]} look={[0, -0.6, 0]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.75, 0]} receiveShadow><planeGeometry args={[12, 12]} /><M c="#44332a" r={1} /></mesh>
      {/* sổ mở */}
      <group position={[0, -0.7, 0]} rotation={[0, shot.rot ?? 0.12, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[3.0, 0.1, 2.2]} /><M c="#e6dcc2" r={1} /></mesh>
        <mesh position={[0, 0.055, 0]}><boxGeometry args={[0.04, 0.02, 2.2]} /><M c="#b9ae92" /></mesh>
        {Array.from({length: rows}).map((_, i) => {
          const on = write > i / rows;
          const last = shot.state === 'last' && i === rows - 1;
          return (
            <mesh key={i} position={[-0.75 + (last ? 0.1 : 0), 0.06, -0.78 + i * 0.26]} rotation={[0, last ? 0.08 : 0, 0]}
              scale={[on ? (last ? 1.5 : 0.9 + random(`w${i}`) * 0.5) : 0.001, 1, 1]}>
              <boxGeometry args={[1, 0.02, last ? 0.08 : 0.055]} />
              <M c={last ? '#2a2f44' : '#4a4436'} e={last ? '#2a3a6a' : undefined} ei={last ? 0.3 : 0} />
            </mesh>
          );
        })}
      </group>
      {/* bút */}
      {shot.pen !== false && (
        <mesh position={[1.1, -0.62, 0.5]} rotation={[0, 0.5, Math.PI / 2 - 0.1]}><cylinderGeometry args={[0.035, 0.035, 1.0, 10]} /><M c="#1d2330" r={0.6} /></mesh>
      )}
      <pointLight position={[1.4, 2.0, 1.6]} color="#ffbe72" intensity={22 * lamp} distance={9} />
      <pointLight position={[-1.6, 1.0, 0.6]} color="#5a6ea0" intensity={7} distance={8} />
      <Dust x={0} y={0.6} z={0.4} s={1.2} n={9} />
    </W>
  );
};

/* ---------- 16. gói đồ rời đi ---------- */
const Packing: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <W>
    <Lights bg="#1a1f2b" sky="#8c9ab5" ground="#3a3228" sun={[3, 6, 3]} intensity={0.5} fog={[7, 26]} />
    <CamRig fov={50} k={1.25} from={[2.2, 0.6, 5.4]} to={[0.9, 0.4, 4.6]} look={[-0.2, -1.7, 0]} dur={dur} />
    <RoomSet lamp={0.2} />
    {/* túi đồ */}
    <mesh position={[0.8, -2.65, 1.2]} castShadow><boxGeometry args={[1.3, 0.9, 0.8]} /><M c="#3f4654" r={1} /></mesh>
    <Person who="nam" expr={shot.expr ?? 'sad'} pose={shot.pose ?? 'stand'} pos={[-0.2, -3.1, 1.6]} rot={[0, 0.8, 0]} />
    <pointLight position={[2.4, 2.0, 3.0]} color="#dfe8ff" intensity={18} distance={14} />
  </W>
);

export const SCENES_HORROR: Record<string, React.FC<any>> = {
  hall: Hall, door7: Door7, peep: Peep, roomdark: RoomDark, closet: Closet, mirror: Mirror,
  rainwin: RainWindow, landlady: Landlady, selfout: SelfOut, endhall: EndHall, clockw: ClockWall,
  alley: Alley, nextdoor: NextDoor, flashback: Flashback, diary: Diary, packing: Packing,
};
