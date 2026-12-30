// Cảnh tập "Mười bốn bóng đèn" — bóng trần, cầu thang, trần tầng hai, công tơ điện.
import React from 'react';
import {useCurrentFrame, interpolate, random} from 'remotion';
import {CamRig, Lights, M} from './models';
import {Person} from './chars_horror';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const flick = (f: number, k: string) => 0.78 + 0.22 * random(`${k}${Math.floor(f / 5)}`);

/* một cái đui đèn + bóng tròn treo trên dây */
const Bulb: React.FC<{lit?: number; empty?: boolean; s?: number}> = ({lit = 1, empty, s = 1}) => (
  <group scale={s}>
    {/* đui */}
    <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.045, 0.052, 0.1, 14]} /><M c="#2a2622" r={0.85} /></mesh>
    <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.038, 0.044, 0.05, 14]} /><M c="#8d7b53" r={0.4} m={0.7} /></mesh>
    {empty ? (
      /* hai sợi đồng chìa ra, chờ */
      [[-0.016, 0.3], [0.016, -0.3]].map(([x, r], i) => (
        <mesh key={i} position={[x, -0.2, 0]} rotation={[0, 0, r]}>
          <cylinderGeometry args={[0.005, 0.005, 0.12, 6]} /><M c="#b08a4e" r={0.35} m={0.8} />
        </mesh>
      ))
    ) : (
      <>
        <mesh position={[0, -0.21, 0]}>
          <sphereGeometry args={[0.082, 18, 16]} />
          <M c={lit > 0.05 ? '#fff0cf' : '#8d8a84'} r={0.18} e="#ffcf84" ei={2.6 * lit} o={0.92} />
        </mesh>
        {/* dây tóc */}
        <mesh position={[0, -0.2, 0]}><boxGeometry args={[0.03, 0.035, 0.004]} /><M c="#4a3b22" e="#ffd79a" ei={4 * lit} /></mesh>
      </>
    )}
  </group>
);

/* ---------- 1. cận cảnh cái bóng duy nhất trong nhà ---------- */
const BulbShot: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const lit = shot.dead ? 0 : (shot.flick ? flick(f, 'b') : 1);
  const sw = shot.swing ? Math.sin(f / 13) * 0.06 : 0;
  return (
    <>
      <Lights bg="#07070a" sky="#2a2b36" ground="#0a0a0d" sun={[2, 5, 3]} intensity={0.16} fog={[2.5, 9]} />
      <CamRig k={1} fov={40} from={[0.5, 1.97, 1.3]} to={[0.38, 1.93, 1.08]} look={[0, 1.8, 0]} dur={dur} shake={shot.shake ?? 0} />
      {/* trần + dây thả xuống */}
      <mesh position={[0, 2.56, -0.2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[7, 7]} /><M c="#2b2824" r={1} /></mesh>
      <mesh position={[0, 2.3, -0.6]} receiveShadow><boxGeometry args={[7, 2.6, 0.14]} /><M c="#3a352e" r={1} /></mesh>
      <group position={[0, 2.5, 0]} rotation={[0, 0, sw]}>
        <mesh position={[0, -0.27, 0]}><cylinderGeometry args={[0.008, 0.008, 0.54, 8]} /><M c="#191714" r={0.9} /></mesh>
        <group position={[0, -0.54, 0]}><Bulb lit={lit} empty={shot.empty} /></group>
      </group>
      <pointLight position={[0, 1.78, 0]} color="#ffcb86" intensity={shot.empty ? 0 : 26 * lit} distance={6} decay={2} />
      <pointLight position={[0.8, 1.5, 1.3]} color="#5d6f96" intensity={shot.empty || !lit ? 7 : 2.5} distance={5} />
    </>
  );
};

/* ---------- 2. cầu thang lên tầng hai, khe sáng dưới cửa ---------- */
const Stairs: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const gap = (shot.gap ?? 1) * (shot.flick ? flick(f, 's') : 1);
  const push = shot.push ? interpolate(f, [0, dur], [0, 0.5], cl) : 0;
  return (
    <>
      <Lights bg="#06060a" sky="#2d3042" ground="#0a0a0e" sun={[-2, 6, 4]} intensity={0.2} fog={[3, 12]} />
      <CamRig k={1} fov={44} from={[0.52, 1.92, 3.45 - push]} to={[0.42, 1.94, 2.8 - push]} look={[0, 1.95, -2.6]} dur={dur} shake={shot.shake ?? 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 9]} /><M c="#423a32" r={1} /></mesh>
      {/* hai vách lồng cầu thang */}
      <mesh position={[-0.92, 1.6, -1.3]} receiveShadow><boxGeometry args={[0.16, 3.2, 4.6]} /><M c="#433b35" r={1} /></mesh>
      <mesh position={[0.92, 1.6, -1.3]} receiveShadow><boxGeometry args={[0.16, 3.2, 4.6]} /><M c="#3d362f" r={1} /></mesh>
      {/* bậc thang */}
      {Array.from({length: 9}).map((_, i) => (
        <mesh key={i} position={[0, 0.095 + i * 0.19, -0.35 - i * 0.26]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.19, 0.26]} /><M c="#55493d" r={1} />
        </mesh>
      ))}
      {/* chiếu nghỉ + cửa tầng hai */}
      <mesh position={[0, 1.72, -3.1]} receiveShadow><boxGeometry args={[1.68, 0.16, 1.1]} /><M c="#55493d" r={1} /></mesh>
      <mesh position={[0, 2.6, -3.52]} receiveShadow><boxGeometry args={[2.3, 4.4, 0.14]} /><M c="#3a332d" r={1} /></mesh>
      <mesh position={[0, 2.78, -3.42]} castShadow><boxGeometry args={[0.92, 2.0, 0.07]} /><M c="#6b5540" r={0.95} /></mesh>
      <mesh position={[0.36, 2.66, -3.36]}><sphereGeometry args={[0.045, 12, 10]} /><M c="#9c8a58" r={0.4} m={0.7} /></mesh>
      {/* khe sáng dưới cửa */}
      <mesh position={[0, 1.822, -3.37]}><boxGeometry args={[0.92, 0.05, 0.08]} /><M c="#ffe9bd" e="#ffd08a" ei={6 * gap} /></mesh>
      {shot.open && <mesh position={[-0.42, 2.78, -3.36]}><boxGeometry args={[0.07, 2.0, 0.05]} /><M c="#ffe0a8" e="#ffcf84" ei={3 * gap} /></mesh>}
      {/* nguồn sáng nằm SAU cánh cửa: chỉ rò ra qua khe, không hắt lên mặt cửa */}
      <pointLight position={[0, 2.1, -3.95]} color="#ffc981" intensity={22 * gap} distance={3.2} />
      <pointLight position={[0, 1.78, -3.1]} color="#ffbb6e" intensity={5 * gap} distance={1.9} />
      <pointLight position={[0.6, 1.9, 2.2]} color="#5f7096" intensity={9} distance={8} />
      <pointLight position={[-0.5, 2.4, -1.0]} color="#4c5a7e" intensity={5} distance={5} />
      {shot.who && <Person who={shot.who} expr={shot.expr ?? 'fear'} pose={shot.pose ?? 'stand'} pos={[-0.34, 0.19 * (shot.step ?? 0), -0.35 - 0.26 * (shot.step ?? 0)]} rot={[0, Math.PI - 0.12, 0]} s={0.85} />}
    </>
  );
};

/* ---------- 3. trần tầng hai: một hàng đui đèn + vali dưới sàn ---------- */
const Attic: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const n = shot.n ?? 15;          // tổng số đui
  const on = shot.on ?? 14;        // số bóng đang sáng
  const lit = shot.flick ? flick(f, 'a') : 1;
  const span = 2.3;
  return (
    <>
      <Lights bg="#08070a" sky="#30291f" ground="#0b0a0b" sun={[1, 6, 3]} intensity={0.14} fog={[3, 14]} />
      {shot.cam === 'close' ? (
        <CamRig k={1} fov={44} from={[1.42, 1.78, 1.25]} to={[1.3, 1.8, 1.05]} look={[0.95, 2.14, -0.7]} dur={dur} shake={shot.shake ?? 0} />
      ) : shot.cam === 'floor' ? (
        <CamRig k={1} fov={48} from={[0.95, 0.92, 1.75]} to={[0.8, 0.86, 1.45]} look={[0, 0.2, -0.7]} dur={dur} shake={shot.shake ?? 0} />
      ) : (
        <CamRig k={1} fov={54} from={[0.3, 1.38, 4.3]} to={[0.22, 1.42, 3.85]} look={[0, 2.06, -0.65]} dur={dur} shake={shot.shake ?? 0} />
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[16, 16]} /><M c="#4b4036" r={1} /></mesh>
      <mesh position={[0, 1.25, -2.7]} receiveShadow><boxGeometry args={[5.2, 2.5, 0.16]} /><M c="#473e35" r={1} /></mesh>
      <mesh position={[-2.6, 1.25, 1.0]} receiveShadow><boxGeometry args={[0.16, 2.5, 7.6]} /><M c="#423931" r={1} /></mesh>
      <mesh position={[2.6, 1.25, 1.0]} receiveShadow><boxGeometry args={[0.16, 2.5, 7.6]} /><M c="#3d352e" r={1} /></mesh>
      <mesh position={[0, 2.5, 0.4]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[5.2, 6.4]} /><M c="#2b2721" r={1} /></mesh>
      {/* sợi dây điện căng ngang trần */}
      <mesh position={[0, 2.3, -0.7]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 5.2, 8]} /><M c="#17150f" r={0.95} /></mesh>
      {Array.from({length: n}).map((_, i) => {
        const x = -span / 2 + i * (span / (n - 1));
        const empty = i >= on;
        return (
          <group key={i} position={[x, 2.3, -0.7]}>
            <Bulb lit={empty ? 0 : lit} empty={empty && !shot.filled} s={0.82} />
            {!empty && <pointLight position={[0, -0.21, 0]} color="#ffc87e" intensity={2.6 * lit} distance={2.6} decay={2} />}
          </group>
        );
      })}
      {/* vali / túi xách dưới mỗi bóng */}
      {shot.bags !== false && Array.from({length: on}).map((_, i) => {
        const x = -span / 2 + i * (span / (n - 1));
        return (
          <group key={i} position={[x, 0.15, -0.7 + (random(`z${i}`) - 0.5) * 0.14]} rotation={[0, (random(`r${i}`) - 0.5) * 0.5, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.13, 0.3, 0.46]} /><M c={['#5a4c3c', '#464350', '#63553f', '#403a33'][i % 4]} r={1} />
            </mesh>
            {/* quai xách + đường khoá kéo, để nhìn ra là vali chứ không phải cái thùng */}
            <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.055, 0.012, 6, 14, Math.PI]} /><M c="#2a2520" r={0.9} /></mesh>
            <mesh position={[0.068, 0.02, 0]}><boxGeometry args={[0.006, 0.26, 0.44]} /><M c="#8d7e5e" r={0.6} m={0.4} /></mesh>
          </group>
        );
      })}
      <pointLight position={[0, 1.6, 2.4]} color="#55658c" intensity={4} distance={6} />
      {/* hắt sáng xuống sàn cho thấy hàng vali */}
      <pointLight position={[0, 1.0, -0.7]} color="#c89a5e" intensity={7} distance={4} />
    </>
  );
};

/* ---------- 4. công tơ điện trên tường, ban đêm ---------- */
const Meter: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const blink = shot.blink === false ? 1 : (Math.sin(f / 7) > 0.4 ? 1 : 0.12);
  return (
    <>
      <Lights bg="#08080c" sky="#2b2f3d" ground="#0b0b0e" sun={[3, 5, 4]} intensity={0.22} fog={[2, 8]} />
      <CamRig k={1} fov={40} from={[0.44, 1.7, 1.2]} to={[0.34, 1.67, 1.0]} look={[0, 1.62, 0]} dur={dur} shake={shot.shake ?? 0} />
      <mesh position={[0, 1.5, -0.12]} receiveShadow><boxGeometry args={[4.2, 3.4, 0.2]} /><M c="#5b564c" r={1} /></mesh>
      {/* vệt ố trên tường */}
      {Array.from({length: 7}).map((_, i) => (
        <mesh key={i} position={[(random(`x${i}`) - 0.5) * 1.6, 1.2 + random(`y${i}`) * 1.2, -0.015]}>
          <planeGeometry args={[0.12 + random(`w${i}`) * 0.3, 0.3 + random(`h${i}`) * 0.5]} />
          <M c="#4a4439" r={1} o={0.5} />
        </mesh>
      ))}
      {/* hộp công tơ */}
      <group position={[0, 1.62, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[0.26, 0.36, 0.12]} /><M c="#b9b3a4" r={0.75} /></mesh>
        <mesh position={[0, 0.055, 0.062]}><boxGeometry args={[0.2, 0.1, 0.012]} /><M c="#15161a" r={0.3} /></mesh>
        {/* sáu bánh số */}
        {Array.from({length: 6}).map((_, i) => (
          <mesh key={i} position={[-0.079 + i * 0.0316, 0.055, 0.07]}>
            <boxGeometry args={[0.026, 0.07, 0.006]} />
            <M c={i === 5 ? '#c2563c' : '#e8e4d8'} r={0.5} e={i === 5 ? '#8c3220' : '#000'} ei={i === 5 ? 0.4 : 0} />
          </mesh>
        ))}
        {/* nhãn + đèn báo nháy */}
        <mesh position={[0, -0.06, 0.062]}><boxGeometry args={[0.18, 0.06, 0.008]} /><M c="#8e897c" r={0.9} /></mesh>
        <mesh position={[0.075, -0.13, 0.065]}><sphereGeometry args={[0.012, 10, 8]} /><M c="#8c2f22" e="#ff5a3c" ei={3 * blink} /></mesh>
      </group>
      {/* ống luồn dây: một nhánh xuống nhà, một nhánh chạy thẳng lên trên */}
      <mesh position={[-0.17, 1.25, 0.03]}><cylinderGeometry args={[0.022, 0.022, 1.1, 10]} /><M c="#8d887c" r={0.9} /></mesh>
      {shot.two !== false && <mesh position={[0.17, 2.3, 0.03]}><cylinderGeometry args={[0.022, 0.022, 1.6, 10]} /><M c="#8d887c" r={0.9} /></mesh>}
      <pointLight position={[0.9, 2.2, 1.1]} color="#ffbe77" intensity={13} distance={5} />
      <pointLight position={[-0.9, 1.4, 1.0]} color="#62749c" intensity={5} distance={5} />
    </>
  );
};

export const SCENES_POWER: Record<string, React.FC<any>> = {bulb: BulbShot, stairs: Stairs, attic: Attic, meter: Meter};
