// Cảnh cho tập 2 "Quán đổi đồ 3 giờ sáng" — hẻm đêm, lòng quán đèn vàng, quầy gỗ.
import React from 'react';
import {useCurrentFrame, random} from 'remotion';
import {CamRig, Lights, M} from './models';
import {Person} from './chars_horror';

const W: React.FC<{children: React.ReactNode}> = ({children}) => <>{children}</>;
const NIGHT = '#05070e';

/* bụi trong luồng đèn vàng */
const Motes: React.FC<{n?: number; y?: number; s?: number}> = ({n = 16, y = 0, s = 3.2}) => {
  const f = useCurrentFrame();
  return (
    <group position={[0, y, 0]}>
      {Array.from({length: n}).map((_, i) => {
        const sx = (random(`mx${i}`) - 0.5) * s * 2;
        const sz = (random(`mz${i}`) - 0.5) * s;
        const t = ((f * (0.18 + random(`mv${i}`) * 0.25) + i * 17) % 150) / 150;
        return (
          <mesh key={i} position={[sx, -1.8 + t * 3.4, sz]} scale={0.02 + random(`ms${i}`) * 0.018}>
            <sphereGeometry args={[1, 6, 6]} /><M c="#ffe3b0" e="#ffe3b0" ei={0.9} o={0.5 * (1 - Math.abs(t - 0.5) * 1.5)} />
          </mesh>
        );
      })}
    </group>
  );
};

/* bóng đèn dây tóc treo, đung đưa rất nhẹ */
const Bulb: React.FC<{x?: number; y?: number; z?: number; i?: number}> = ({x = 0, y = 2.2, z = 0, i = 1}) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 48) * 0.035;
  return (
    <group position={[x, y, z]} rotation={[0, 0, sw]}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.012, 0.012, 1, 6]} /><M c="#2a2520" /></mesh>
      <mesh><sphereGeometry args={[0.13, 14, 12]} /><M c="#ffdc9e" e="#ffd089" ei={2.2} /></mesh>
      <pointLight position={[0, -0.1, 0]} color="#ffc983" intensity={i * 16} distance={9} decay={1.7} />
    </group>
  );
};

/* một kệ hàng chất đồ lặt vặt */
const Shelf: React.FC<{x: number; z: number; rot?: number; seed?: string}> = ({x, z, rot = 0, seed = 'a'}) => (
  <group position={[x, -3.1, z]} rotation={[0, rot, 0]}>
    <mesh position={[0, 1.4, -0.22]}><boxGeometry args={[2.6, 2.8, 0.08]} /><M c="#3a2c22" r={0.95} /></mesh>
    {[0.35, 1.1, 1.85, 2.6].map((y, r) => (
      <group key={y}>
        <mesh position={[0, y, 0]} receiveShadow><boxGeometry args={[2.6, 0.07, 0.5]} /><M c="#4a3729" r={0.9} /></mesh>
        {Array.from({length: 5}).map((_, i) => {
          const h = 0.16 + random(`${seed}h${r}${i}`) * 0.22;
          const kind = random(`${seed}k${r}${i}`);
          const col = ['#6b5a44', '#7a6a52', '#5a4a3c', '#8a7254', '#4f4438'][Math.floor(random(`${seed}c${r}${i}`) * 5)];
          return kind > 0.22 ? (
            <mesh key={i} position={[-1.05 + i * 0.52, y + h / 2 + 0.04, 0]} castShadow>
              {kind > 0.6 ? <boxGeometry args={[0.26, h, 0.26]} /> : <cylinderGeometry args={[0.12, 0.13, h, 10]} />}
              <M c={col} r={0.85} />
            </mesh>
          ) : null;
        })}
      </group>
    ))}
  </group>
);

/* ---------- 1. ô cửa sáng đèn nhìn từ hẻm ---------- */
const ShopFront: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const warm = 1 + Math.sin(f / 30) * 0.05;
  return (
    <W>
      <Lights bg={NIGHT} sky="#1d2436" ground="#0c0e14" sun={[2, 6, 3]} intensity={0.09} fog={[6, 30]} />
      <CamRig fov={52} k={1.18} from={[2.1, 0.1, 4.2]} to={[1.4, 0.05, 3.2]} look={[-1.4, -1.3, -5.4]} dur={dur} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.2, 0]} receiveShadow><planeGeometry args={[26, 26]} /><M c="#1a1a1f" r={1} /></mesh>
      {/* hai dãy tường hẻm */}
      {[-4.6, 4.6].map((x) => (
        <mesh key={x} position={[x, 0.6, -5]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}><planeGeometry args={[24, 9]} /><M c="#262229" r={1} /></mesh>
      ))}
      <mesh position={[0, 1.2, -9]}><boxGeometry args={[12, 10, 0.4]} /><M c="#1e1c22" r={1} /></mesh>
      {/* mặt tiền quán */}
      <group position={[-1.6, -0.35, -5.6]}>
        {/* tường nhà */}
        <mesh position={[0, 0.9, -0.25]}><boxGeometry args={[4.6, 7.6, 0.4]} /><M c="#2b2520" r={1} /></mesh>
        {/* cửa kính sáng, chia 4 ô */}
        <mesh position={[0, -1.0, 0]}><boxGeometry args={[2.9, 3.5, 0.12]} /><M c="#1b1510" r={1} /></mesh>
        <mesh position={[0, -1.0, 0.08]}><planeGeometry args={[2.6, 3.2]} /><M c="#ffcd84" e="#ffc277" ei={warm * 1.5} /></mesh>
        {[-0.65, 0.65].map((x) => (
          <mesh key={x} position={[x, -1.0, 0.1]}><boxGeometry args={[0.07, 3.2, 0.05]} /><M c="#241d18" /></mesh>
        ))}
        <mesh position={[0, -0.35, 0.1]}><boxGeometry args={[2.6, 0.07, 0.05]} /><M c="#241d18" /></mesh>
        {/* mái hiên */}
        <mesh position={[0, 0.95, 0.5]} rotation={[0.22, 0, 0]} castShadow><boxGeometry args={[4.3, 0.1, 1.3]} /><M c="#33291f" r={1} /></mesh>
        {/* bậc thềm */}
        <mesh position={[0, -2.78, 0.45]}><boxGeometry args={[3.0, 0.2, 0.9]} /><M c="#352c25" r={1} /></mesh>
        {/* biển gỗ ba dòng treo bên cửa */}
        {shot.sign && (
          <group position={[2.0, -0.5, 0.25]} rotation={[0, -0.25, 0]}>
            <mesh><boxGeometry args={[1.15, 1.5, 0.07]} /><M c="#5a4330" r={0.95} /></mesh>
            {[0.42, 0.06, -0.3].map((y, i) => (
              <mesh key={i} position={[0, y, 0.05]}><boxGeometry args={[0.8, 0.06, 0.02]} /><M c="#e2d2ad" e="#e2d2ad" ei={0.4} /></mesh>
            ))}
            <mesh position={[0, -0.58, 0.05]}><boxGeometry args={[0.5, 0.05, 0.02]} /><M c="#e2d2ad" e="#e2d2ad" ei={0.4} /></mesh>
          </group>
        )}
        <pointLight position={[0, -0.8, 1.8]} color="#ffb765" intensity={30} distance={13} decay={1.6} />
      </group>
      {shot.who && <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'stand'} pos={[1.25, -3.2, -2.6]} rot={[0, -0.8, 0]} />}
      <Motes n={13} y={-0.6} s={3.4} />
    </W>
  );
};

/* ---------- 2. lòng quán, kệ hai bên ---------- */
const Shop: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <W>
    <Lights bg="#0a0906" sky="#4a3a24" ground="#1d1710" sun={[0, 6, 2]} intensity={0.22} fog={[6, 26]} />
    <CamRig fov={54} k={1.2} from={[0.15, -0.3, 3.4]} to={[-0.05, -0.25, 2.0]} look={[0, -1.4, -6]} dur={dur} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, -2]} receiveShadow><planeGeometry args={[12, 22]} /><M c="#2c2318" r={1} /></mesh>
    <mesh position={[0, 1.4, -8.5]}><boxGeometry args={[9, 9, 0.3]} /><M c="#241c14" r={1} /></mesh>
    <Shelf x={-2.5} z={-4.2} rot={0.28} seed="L" />
    <Shelf x={2.5} z={-4.2} rot={-0.28} seed="R" />
    <Shelf x={-2.6} z={-7.0} rot={0.18} seed="L2" />
    <Shelf x={2.6} z={-7.0} rot={-0.18} seed="R2" />
    <Bulb x={0} y={1.4} z={-3.2} i={2.1} />
    <Bulb x={0} y={1.4} z={-6.6} i={1.4} />
    <pointLight position={[0, 0.2, -1.2]} color="#ffc98a" intensity={14} distance={12} decay={1.5} />
    {shot.who && <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'stand'} pos={[0.55, -3.1, -3.4]} rot={[0, Math.PI - 0.35, 0]} />}
    <Motes n={18} y={-0.9} s={2.6} />
  </W>
);

/* ---------- 3. quầy: khách bên này, ông chủ bên kia ---------- */
const Counter: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  return (
    <W>
      <Lights bg="#090806" sky="#3a2e1e" ground="#15110b" sun={[1, 6, 3]} intensity={0.1} fog={[5, 20]} />
      <CamRig fov={47} k={1.2} from={[1.5, 0.95, 5.0]} to={[0.8, 0.85, 4.2]} look={[-0.1, -1.45, -1.9]} dur={dur} shake={shot.shake ? 0.09 : 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow><planeGeometry args={[18, 18]} /><M c="#2c2318" r={1} /></mesh>
      <mesh position={[0, 0.8, -5.2]}><boxGeometry args={[14, 8, 0.4]} /><M c="#241c14" r={1} /></mesh>
      <Shelf x={-3.3} z={-4.6} rot={0.12} seed="C1" />
      <Shelf x={3.3} z={-4.6} rot={-0.12} seed="C2" />
      {/* quầy gỗ ngang khung hình, thấp để thấy mặt cả hai */}
      <mesh position={[0, -2.55, -1.5]} castShadow receiveShadow><boxGeometry args={[6.4, 1.1, 1.0]} /><M c="#4a3328" r={0.9} /></mesh>
      <mesh position={[0, -1.96, -1.5]}><boxGeometry args={[6.6, 0.1, 1.15]} /><M c="#5c4231" r={0.8} /></mesh>
      {/* vật trên quầy */}
      {shot.money && <mesh position={[1.0, -1.84, -1.3]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.62, 0.14, 0.4]} /><M c="#9aa07e" r={0.95} /></mesh>}
      {shot.book && (
        <group position={[-0.95, -1.85, -1.25]} rotation={[0, 0.25, 0]}>
          <mesh><boxGeometry args={[0.95, 0.1, 0.7]} /><M c="#2a2118" r={0.95} /></mesh>
          <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.88, 0.02, 0.64]} /><M c="#d9cdb0" r={1} /></mesh>
        </group>
      )}
      {shot.lamp !== false && <Bulb x={0.1} y={1.3} z={-0.3} i={1.5} />}
      {/* ông chủ sau quầy */}
      {shot.keeper !== false && (
        <Person who={shot.keeper === 'ha' ? 'ha' : 'ongchu'} expr={shot.kexpr ?? 'calm'} pose={shot.kpose ?? 'stand'}
          pos={[-0.75, -3.1, -2.45]} rot={[0, 0.18, 0]} />
      )}
      {/* khách trước quầy, quay lưng chếch */}
      {shot.who && <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'stand'} pos={[1.55, -3.1, 0.1]} rot={[0, 2.35, 0]} />}
      <pointLight position={[-1.6, 0.4, 0.8]} color="#ffc98a" intensity={9} distance={10} />
      <pointLight position={[2.4, 1.0, 2.2]} color="#9fb6d8" intensity={5 + Math.sin(f / 40) * 0.6} distance={12} />
      <Motes n={12} y={-0.8} s={2.2} />
    </W>
  );
};

/* ---------- 4. màn hình điện thoại trong bóng tối ---------- */
const Phone: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <W>
    <Lights bg="#04050a" sky="#1b2130" ground="#07080c" sun={[0, 5, 2]} intensity={0.05} fog={[3, 14]} />
    <CamRig fov={38} k={1.12} from={[0.25, 1.0, 4.0]} to={[0.05, 0.85, 3.4]} look={[0, -0.75, 0.3]} dur={dur} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} receiveShadow><planeGeometry args={[12, 12]} /><M c="#15141a" r={1} /></mesh>
    <group rotation={[-0.5, 0.1, 0.04]} position={[0, -0.75, 0.5]} scale={0.68}>
      <mesh castShadow><boxGeometry args={[1.5, 3.0, 0.1]} /><M c="#0e0f14" r={0.6} m={0.5} /></mesh>
      <mesh position={[0, 0, 0.06]}><planeGeometry args={[1.36, 2.82]} /><M c="#b9ccdf" e="#7fa2cc" ei={0.75} /></mesh>
      {/* dòng danh bạ */}
      {[0.95, 0.5, 0.05, -0.4, -0.85].map((y, i) => (
        <mesh key={i} position={[-0.1, y, 0.07]}>
          <boxGeometry args={[i === 2 ? 0.95 : 0.7, i === 2 ? 0.13 : 0.085, 0.01]} />
          <M c={i === 2 ? '#1b2436' : '#8fa3bb'} e={i === 2 ? '#2a3a56' : undefined} ei={i === 2 ? 0.5 : 0} />
        </mesh>
      ))}
    </group>
    <pointLight position={[0, 0.6, 1.6]} color="#bcd6f5" intensity={6} distance={7} />
  </W>
);

/* ---------- 5. hành lang bệnh viện ban ngày ---------- */
const Hosp: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <W>
    <Lights bg="#dfe6ee" sky="#ffffff" ground="#c8ced6" sun={[3, 8, 4]} intensity={1.0} fog={[14, 40]} />
    <CamRig fov={48} k={1.15} from={[0.6, 0.2, 6.2]} to={[0.1, 0.1, 5.2]} look={[0, -1.2, -7]} dur={dur} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, -4]} receiveShadow><planeGeometry args={[8, 26]} /><M c="#d7dde2" r={0.7} /></mesh>
    {[-3.2, 3.2].map((x) => (
      <mesh key={x} position={[x, 0.4, -6]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}><planeGeometry args={[26, 8]} /><M c="#eef2f5" r={0.9} /></mesh>
    ))}
    <mesh position={[0, 1.2, -14]}><boxGeometry args={[7, 8, 0.3]} /><M c="#e7ecf0" r={0.9} /></mesh>
    {[-8, -11].map((z) => (
      <mesh key={z} position={[0, 2.5, z]}><boxGeometry args={[1.8, 0.1, 0.5]} /><M c="#ffffff" e="#ffffff" ei={1.2} /></mesh>
    ))}
    {/* dãy ghế chờ */}
    {[-1.9, -1.1].map((x, i) => (
      <group key={i} position={[x, -2.55, -5.5]}>
        <mesh><boxGeometry args={[0.7, 0.1, 0.7]} /><M c="#7f94a8" r={0.8} /></mesh>
        <mesh position={[0, 0.4, -0.3]}><boxGeometry args={[0.7, 0.8, 0.1]} /><M c="#7f94a8" r={0.8} /></mesh>
      </group>
    ))}
    {shot.who && <Person who={shot.who} expr={shot.expr ?? 'calm'} pose={shot.pose ?? 'stand'} pos={[1.1, -3.1, -2.4]} rot={[0, -0.5, 0]} />}
    <pointLight position={[0, 3, 0]} color="#ffffff" intensity={14} distance={20} />
  </W>
);

export const SCENES_SHOP: Record<string, React.FC<any>> = {
  shopfront: ShopFront, shop: Shop, counter: Counter, phone: Phone, hosp: Hosp,
};
