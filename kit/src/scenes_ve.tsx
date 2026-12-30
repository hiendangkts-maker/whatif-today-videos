// Cảnh cho tập "Tấm vé thứ hai trăm lẻ một" — bãi giữ xe đêm.
import React from 'react';
import {useCurrentFrame, random} from 'remotion';
import {CamRig, M, lerp, ease} from './models';
import {Person} from './chars_horror';
import {MA, Dem, Am, Bui, Be, Thep, Giay, Muc, So} from './look';

// Nhân vật trong chars_horror cao khoảng 2,45 đơn vị. Bộ cảnh này dựng theo mét thật
// (quầy cao 0,84 m) nên mọi Person ở đây phải nhân NG, không thì to gấp rưỡi cái xe.
const NG = 0.66;

// ---------- chiếc xe máy: đủ nhận ra dáng, đủ nhẹ để xếp 40 cái ----------
const Xe: React.FC<{pos: [number, number, number]; rot?: number; mau?: string; s?: number; den?: boolean}> =
({pos, rot = 0, mau = '#2b3038', s = 1, den}) => (
  <group position={pos} rotation={[0, rot, 0]} scale={s}>
    {[-0.29, 0.29].map((z) => (
      <mesh key={z} position={[0, 0.14, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.135, 0.042, 7, 16]} /><M c="#16181c" r={0.95} />
      </mesh>
    ))}
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.17, 0.12, 0.52]} /><M c={mau} r={0.42} m={0.25} />
    </mesh>
    <mesh position={[0, 0.39, -0.1]} castShadow>
      <boxGeometry args={[0.2, 0.07, 0.3]} /><M c="#3a3b40" r={0.5} />
    </mesh>
    <mesh position={[0, 0.265, 0.29]} rotation={[0.25, 0, 0]} castShadow>
      <boxGeometry args={[0.13, 0.015, 0.2]} /><M c={mau} r={0.45} m={0.3} />
    </mesh>
    {[-0.17, 0.17].map((x) => (
      <group key={x} position={[x, 0.58, 0.23]}>
        <mesh rotation={[0, 0, x > 0 ? -0.3 : 0.3]}><cylinderGeometry args={[0.005, 0.005, 0.1, 5]} /><Thep sang /></mesh>
        <mesh position={[x * 0.17, 0.052, 0]}><sphereGeometry args={[0.022, 8, 6]} /><M c="#8e9298" r={0.25} m={0.8} /></mesh>
      </group>
    ))}
    <mesh position={[0, 0.44, 0.22]}><boxGeometry args={[0.07, 0.14, 0.1]} /><M c={mau} r={0.5} m={0.25} /></mesh>
    <mesh position={[0, 0.52, 0.24]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.012, 0.012, 0.4, 7]} /><Thep sang />
    </mesh>
    <mesh position={[0, 0.43, 0.3]}>
      <sphereGeometry args={[0.045, 10, 8]} />
      <M c={den ? '#fff3d2' : '#5e5f62'} r={0.25} e={den ? MA.am : '#000'} ei={den ? 2.2 : 0} />
    </mesh>
    <mesh position={[0, 0.17, -0.34]}><boxGeometry args={[0.1, 0.05, 0.04]} /><M c={MA.giay} r={0.9} /></mesh>
  </group>
);

// ---------- tấm vé ----------
const Ve: React.FC<{pos: [number, number, number]; rot?: [number, number, number]; so?: string; cu?: boolean; s?: number}> =
({pos, rot = [0, 0, 0], so, cu, s = 1}) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh castShadow receiveShadow><boxGeometry args={[0.072, 0.001, 0.046]} /><Giay cu={cu} /></mesh>
    <mesh position={[0, 0.0007, 0.016]}><boxGeometry args={[0.056, 0.0004, 0.002]} /><Muc /></mesh>
    {so && <So t={so} pos={[0, 0.0012, -0.004]} rot={[-Math.PI / 2, 0, 0]} h={0.016} />}
  </group>
);

// 1. CẢNH MỞ: cận tấm vé dưới đèn bàn. Chốt hình trong 2 giây đầu, máy gần như đứng yên.
const VeMac: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Dem kieu="bong" />
      <Am pos={[0.22, 0.42, 0.2]} manh={1.1} xa={1.6} nhay={shot.nhay ?? 0} />
      <CamRig k={1} fov={34} from={[0.02, 0.8, 0.82]} to={[0.015, 0.74, 0.76]} look={[0, 0.005, 0]} dur={dur} shake={shot.shake ?? 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3, 3]} /><M c="#2a2620" r={0.95} />
      </mesh>
      <Ve pos={[0.045, 0.002, 0.02]} rot={[0, shot.xoay ?? 0.12, 0]} so={shot.so ?? '201'} cu={shot.cu} s={2.1} />
      {shot.chong && [1, 2, 3, 4].map((i) => (
        <Ve key={i} pos={[-0.085, 0.002 + i * 0.0035, -0.03]} rot={[0, -0.22 - i * 0.04, 0]} cu s={2.1} />
      ))}
      <Bui n={30} tam={[0.08, 0.26, 0.1]} r={0.34} />
    </>
  );
};

// 2. TOÀN: bãi xe đêm, hàng lối đều, một chỗ trống
const BaiXe: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const trong: number = shot.trong ?? 3;   // vị trí chỗ trống ở hàng trước
  const n = shot.n ?? 7;
  return (
    <>
      <Dem kieu="ngoai" manh={2.6} />
      <Am pos={[-0.9, 2.5, 1.4]} manh={46} xa={12} nhay={shot.nhay ?? 0} />
      <Am pos={[2.4, 2.5, -2.2]} manh={16} xa={8} mau={MA.am_dam} />
      <CamRig k={1} fov={60} from={[1.15, 2.72, 5.3]} to={[0.95, 2.6, 4.7]} look={[-0.15, 0.26, -1.7]} dur={dur} shake={shot.shake ?? 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><Be mon uot /></mesh>
      {[0, 1].map((h) => (
        <mesh key={h} position={[0, 0.002, -1.1 - h * 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[9.4, 0.05]} /><M c="#8d8b84" r={1} o={0.5} />
        </mesh>
      ))}
      {Array.from({length: n}, (_, i) => i).filter((i) => i !== trong).map((i) => (
        <Xe key={i} pos={[(i - (n - 1) / 2) * 0.72, 0, -1.1 + (random(`z${i}`) - 0.5) * 0.12]}
            rot={(random(`r${i}`) - 0.5) * 0.18} mau={['#4a5260', '#5a4a3e', '#3d4650', '#55555c'][i % 4]} />
      ))}
      {trong >= 0 && (
        <group position={[(trong - (n - 1) / 2) * 0.72, 0, -1.1]}>
          <mesh position={[0, 0.004, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.17, 18]} /><M c="#111009" r={1} o={0.85} />
          </mesh>
          {[-0.33, 0.33].map((x) => (
            <mesh key={x} position={[x, 0.003, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.04, 1.15]} /><M c="#9a978e" r={1} o={0.75} />
            </mesh>
          ))}
        </group>
      )}
      {Array.from({length: n - 2}, (_, i) => (
        <Xe key={`b${i}`} pos={[(i - (n - 3) / 2) * 0.72 + 0.36, 0, -3.3 + (random(`zb${i}`) - 0.5) * 0.12]}
            rot={Math.PI + (random(`rb${i}`) - 0.5) * 0.18} mau={['#3a414b', '#473f36', '#343b44'][i % 3]} s={0.98} />
      ))}
      <group position={[-2.55, 0, 1.4]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 2.3, 1.5]} /><Be /></mesh>
        <mesh position={[0.78, 1.25, 0]}><boxGeometry args={[0.04, 0.9, 1.0]} /><M c={MA.am} e={MA.am} ei={1.5} o={0.5} /></mesh>
      </group>
      {/* tường rào phía sau: lấp khoảng trống phía trên khung dọc và tạo chiều sâu */}
      <mesh position={[0, 1.55, -5.6]} receiveShadow>
        <boxGeometry args={[16, 3.1, 0.16]} /><M c="#3c3a35" r={0.92} />
      </mesh>
      <mesh position={[0, 3.14, -5.6]}><boxGeometry args={[16, 0.09, 0.26]} /><M c="#2c2a26" r={0.9} /></mesh>
      <group position={[-0.5, 2.15, -5.48]}>
        <mesh><boxGeometry args={[1.9, 0.52, 0.04]} /><M c="#5d5246" r={0.9} /></mesh>
        <mesh position={[0, 0, 0.025]}><boxGeometry args={[1.78, 0.4, 0.01]} /><M c="#cbbda0" r={0.95} /></mesh>
        <So t="24" pos={[0.56, 0, 0.034]} h={0.26} mau="#6b2b22" />
      </group>
      {[-5.2, -1.6, 2.0, 5.4].map((x) => (
        <mesh key={x} position={[x, 1.55, -5.52]}><boxGeometry args={[0.18, 3.1, 0.07]} /><M c="#332f2a" r={0.95} /></mesh>
      ))}
      <mesh position={[-0.9, 2.62, 1.4]}><cylinderGeometry args={[0.12, 0.16, 0.1, 10]} /><Thep /></mesh>
      {/* ông Bảy đi kiểm bãi — một người giữa mấy chục cái xe, cho ra tỉ lệ */}
      <Person who="baove" expr="calm" pose="walk" pos={[-1.62, 0, -0.15]} rot={[0, 1.35, 0]} s={NG} />
      <mesh position={[-0.9, 1.3, 1.4]}><cylinderGeometry args={[0.04, 0.04, 2.6, 8]} /><Thep /></mesh>
    </>
  );
};

// 3. CHÒI BẢO VỆ: xấp vé treo móc, cuốn sổ, cái đèn
const Choi: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="trong" manh={2.6} />
    <Am pos={[0.28, 1.72, 0.3]} manh={11} xa={3.4} nhay={shot.nhay ?? 0} />
    <CamRig k={1} fov={44} from={[0.44, 1.45, 1.95]} to={[0.37, 1.42, 1.8]} look={[-0.04, 1.16, -0.5]} dur={dur} shake={shot.shake ?? 0} />
    <mesh position={[0, 1.3, -0.75]} receiveShadow><boxGeometry args={[2.6, 2.6, 0.1]} /><M c={MA.son} r={0.9} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><Be mon /></mesh>
    <mesh position={[0, 0.84, -0.3]} castShadow receiveShadow><boxGeometry args={[1.5, 0.05, 0.62]} /><M c="#4a3b2c" r={0.9} /></mesh>
    {/* Quầy không người: ông Bảy có cảnh riêng. Sau quầy chỉ thấy cái đầu trôi, không dùng được. */}
    <mesh position={[-0.04, 0.3, -0.98]} castShadow><boxGeometry args={[0.4, 0.05, 0.36]} /><M c="#4a3b2c" r={0.9} /></mesh>
    {[[-0.2, -0.83], [0.13, -0.83], [-0.2, -1.13], [0.13, -1.13]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.14, z]}><boxGeometry args={[0.035, 0.28, 0.035]} /><M c="#3a2e22" r={0.92} /></mesh>
    ))}
    {/* quầy kín mặt trước: khung dọc không còn hở mảng đen ở dưới như bàn bốn chân */}
    <mesh position={[0, 0.42, 0.0]} receiveShadow castShadow>
      <boxGeometry args={[1.5, 0.84, 0.04]} /><M c="#4e4132" r={0.9} />
    </mesh>
    <mesh position={[0, 0.42, -0.58]} receiveShadow><boxGeometry args={[1.5, 0.84, 0.04]} /><M c="#3b3126" r={0.92} /></mesh>
    {[-0.73, 0.73].map((x) => (
      <mesh key={x} position={[x, 0.42, -0.29]} receiveShadow><boxGeometry args={[0.04, 0.84, 0.62]} /><M c="#473a2c" r={0.9} /></mesh>
    ))}
    <mesh position={[0, 0.2, 0.025]}><boxGeometry args={[1.44, 0.02, 0.01]} /><M c="#2e2619" r={0.95} /></mesh>
    {/* chồng mũ bảo hiểm của khách bỏ quên */}
    <group position={[-0.5, 0.865, -0.34]}>
      {[0, 1].map((i) => (
        <mesh key={i} position={[(i % 2) * 0.01, 0.055 + i * 0.1, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.088, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <M c={['#6d6a63', '#5a4b42'][i]} r={0.45} />
        </mesh>
      ))}
    </group>
    <group position={[-0.1, 0.88, -0.26]} rotation={[0, 0.1, 0]}>
      <mesh castShadow><boxGeometry args={[0.3, 0.025, 0.42]} /><M c="#7a3b2e" r={0.92} /></mesh>
      <mesh position={[0, 0.014, 0]}><boxGeometry args={[0.27, 0.004, 0.39]} /><Giay /></mesh>
      {shot.so !== false && Array.from({length: 7}, (_, i) => (
        <So key={i} t={['198', '199', '200', '201', '  -', '  -', '  -'][i]} pos={[0.05, 0.018, -0.14 + i * 0.045]}
            rot={[-Math.PI / 2, 0, 0]} h={0.019} />
      ))}
    </group>
    <group position={[0.5, 1.42, -0.62]}>
      <mesh><cylinderGeometry args={[0.008, 0.008, 0.1, 6]} /><Thep sang /></mesh>
      {Array.from({length: shot.treo ?? 9}, (_, i) => (
        <Ve key={i} pos={[0.006 * i - 0.03, -0.17 - i * 0.005, 0.025]} rot={[1.42 + i * 0.012, 0.1, 0.05 * i - 0.12]} cu={i > 2} s={2.3} />
      ))}
    </group>
    <group position={[0.46, 0.93, -0.12]}>
      <mesh><cylinderGeometry args={[0.055, 0.06, 0.16, 12]} /><M c="#2f6a52" r={0.6} m={0.3} /></mesh>
      <mesh position={[0, 0.095, 0]}><cylinderGeometry args={[0.03, 0.035, 0.04, 10]} /><Thep /></mesh>
    </group>
    <mesh position={[0.28, 1.78, 0.3]}><coneGeometry args={[0.12, 0.14, 12, 1, true]} />
      <meshStandardMaterial color="#6a5f52" roughness={0.75} side={2} emissive={MA.am} emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[-0.62, 1.42, -0.69]} rotation={[0, 0.04, -0.03]}>
      <boxGeometry args={[0.3, 0.42, 0.008]} /><Giay cu />
    </mesh>
    <So t="12" pos={[-0.62, 1.52, -0.683]} h={0.1} mau="#6b2b22" />
    <mesh position={[0.33, 1.68, -0.69]}><boxGeometry args={[0.012, 0.012, 0.03]} /><Thep /></mesh>
    {/* ô cửa đưa vé: mảng lạnh duy nhất trong cảnh, có nó thì ánh đèn mới ra ấm */}
    <group position={[-0.08, 1.32, -0.71]}>
      <mesh castShadow><boxGeometry args={[0.52, 0.4, 0.05]} /><M c="#3a3229" r={0.92} /></mesh>
      <mesh position={[0, 0, 0.028]}><planeGeometry args={[0.46, 0.34]} /><M c="#0b1018" r={0.95} e="#1b2c48" ei={0.16} /></mesh>
      <mesh position={[-0.14, -0.06, 0.03]}><sphereGeometry args={[0.008, 8, 6]} /><M c="#ffd9a0" e="#ffcf8a" ei={2.2} /></mesh>
      <mesh position={[0.11, -0.09, 0.03]}><sphereGeometry args={[0.005, 8, 6]} /><M c="#ffd9a0" e="#ffcf8a" ei={1.5} /></mesh>
      <mesh position={[0, 0.172, 0.035]}><boxGeometry args={[0.48, 0.022, 0.018]} /><M c="#4a4138" r={0.8} m={0.4} /></mesh>
    </group>
    <pointLight position={[-0.08, 1.3, -0.46]} color="#5479b4" intensity={0.8} distance={1.5} decay={2} />
    <Bui n={34} tam={[0.28, 1.3, 0.25]} r={0.6} />
  </>
);

// 4. ĐẾM XE: nhìn dọc một hàng, có một khoảng trống đúng chỗ
const DemXe: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const p = ease(Math.min(1, f / Math.max(1, dur)));
  const n = shot.n ?? 9;
  const trong: number = shot.trong ?? 4;
  return (
    <>
      <Dem kieu="hanhlang" manh={2.4} />
      <Am pos={[1.5, 2.45, -0.6]} manh={30} xa={9} nhay={shot.nhay ?? 0} />
      <Am pos={[0.6, 2.3, -4.4]} manh={13} xa={6} mau={MA.am_dam} />
      <CamRig k={1} fov={50} from={[0.2, 1.42, 3.0]} to={[0.32, 1.36, 2.3]}
        look={[0.95, 0.42, -1.6]} dur={dur} shake={shot.shake ?? 0} />
      {/* Hưng đi dọc hàng, quay lưng lại máy — người xem đếm cùng anh ta chứ không nhìn anh ta đếm */}
      <Person who="hung" expr="tired" pose="walk" pos={[1.48, 0, -3.1 - p * 0.7]} rot={[0, Math.PI - 0.18, 0]} s={NG} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><Be mon /></mesh>
      <mesh position={[2.3, 1.5, -2]} receiveShadow><boxGeometry args={[0.12, 3, 9]} /><M c={MA.son} r={0.9} /></mesh>
      {Array.from({length: n}, (_, i) => i).filter((i) => i !== trong).map((i) => (
        <Xe key={i} pos={[0.95, 0, 0.4 - i * 0.78]} rot={Math.PI / 2 + (random(`q${i}`) - 0.5) * 0.14}
            mau={['#4a5260', '#5a4a3e', '#3d4650'][i % 3]} />
      ))}
      {shot.vet !== false && (
        <mesh position={[0.95, 0.003, 0.4 - trong * 0.78]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, 0.9]} /><M c="#1e1c18" r={1} o={0.75} />
        </mesh>
      )}
      <Bui n={26} tam={[0.6, 1.2, -1]} r={1.4} />
    </>
  );
};

// 5. CUỐN SỔ: cận trang sổ, cột số không khớp
const SoVe: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="bong" />
    <Am pos={[0.4, 0.66, 0.3]} manh={2.6} xa={2.2} nhay={shot.nhay ?? 0} />
    <CamRig k={1} fov={32} from={[0.12, 1.2, 0.95]} to={[0.09, 1.14, 0.88]} look={[0, 0.03, -0.01]} dur={dur} shake={shot.shake ?? 0} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[3, 3]} /><M c="#2a2620" r={0.95} /></mesh>
    <mesh position={[0, 0.012, 0]} castShadow receiveShadow><boxGeometry args={[0.34, 0.024, 0.46]} /><M c="#7a3b2e" r={0.92} /></mesh>
    <mesh position={[0, 0.026, 0]}><boxGeometry args={[0.31, 0.004, 0.43]} /><Giay /></mesh>
    <mesh position={[-0.02, 0.029, 0]}><boxGeometry args={[0.002, 0.002, 0.4]} /><Muc /></mesh>
    {(shot.cot ?? [['200', '200'], ['200', '200'], ['200', '201'], ['200', '201'], ['200', '201']]).map(
      (c: [string, string], i: number) => (
        <group key={i}>
          <So t={c[0]} pos={[-0.075, 0.031, -0.16 + i * 0.075]} rot={[-Math.PI / 2, 0, 0]} h={0.026} />
          <So t={c[1]} pos={[0.065, 0.031, -0.16 + i * 0.075]} rot={[-Math.PI / 2, 0, 0]} h={0.026}
              mau={c[0] !== c[1] ? MA.do : MA.muc} />
        </group>
      ))}
    <Bui n={24} tam={[0.14, 0.4, 0.12]} r={0.4} />
  </>
);

// 6. VÉ DƯ: tấm vé nằm một mình ở ô trống, chỗ lẽ ra phải có một chiếc xe
const VeDu: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const gio = Math.sin(f / 11) * 0.025 + Math.sin(f / 4.3) * 0.008;   // vé khẽ lay
  return (
    <>
      <Dem kieu="ngoai" manh={2.2} />
      <Am pos={[0.62, 1.75, 0.95]} manh={21} xa={4.6} nhay={shot.nhay ?? 0.22} />
      <CamRig k={1} fov={42} from={[0.26, 1.26, 1.05]} to={[0.2, 1.18, 0.96]} look={[0, 0.01, -0.05]} dur={dur} shake={shot.shake ?? 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[24, 24]} /><Be mon /></mesh>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.002, -0.28]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.035, 1.5]} /><M c="#8d8b84" r={1} o={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.0025, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.635, 0.035]} /><M c="#8d8b84" r={1} o={0.5} />
      </mesh>
      {/* vết dầu còn lại của chiếc xe không có ở đây */}
      <mesh position={[-0.01, 0.003, -0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.1, 18]} /><M c="#15140f" r={1} o={0.65} />
      </mesh>
      <Ve pos={[0.015, 0.006, 0.1]} rot={[gio * 0.6, 0.42 + gio, gio]} so={shot.so ?? '201'} cu={shot.cu} s={2.3} />
      {shot.xe !== false && (
        <group>
          <Xe pos={[-0.62, 0, -0.2]} rot={0.06} mau="#5a6372" />
          <Xe pos={[0.64, 0, -0.24]} rot={-0.08} mau="#685c49" />
        </group>
      )}
      <Bui n={26} tam={[0.12, 0.34, 0.16]} r={0.4} />
    </>
  );
};

const OngBay: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const n = shot.n ?? 5;
  return (
    <>
      <Dem kieu="ngoai" manh={3.4} />
      <Am pos={[-1.15, 2.5, 1.5]} manh={44} xa={11} nhay={shot.nhay ?? 0.1} />
      <CamRig k={1} fov={38} from={[1.05, 1.5, 2.9]} to={[0.94, 1.47, 2.62]} look={[-0.15, 1.0, -0.75]} dur={dur} shake={shot.shake ?? 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><Be mon uot /></mesh>
      <mesh position={[0, 1.55, -5.2]} receiveShadow><boxGeometry args={[16, 3.1, 0.16]} /><M c="#3c3a35" r={0.92} /></mesh>
      <mesh position={[0, 3.14, -5.2]}><boxGeometry args={[16, 0.09, 0.26]} /><M c="#2c2a26" r={0.9} /></mesh>
      {/* cột đèn: nguồn ấm phải có thân, không thì ánh sáng từ hư không */}
      <mesh position={[-1.15, 1.25, 1.5]} castShadow><cylinderGeometry args={[0.05, 0.07, 2.5, 10]} /><Thep /></mesh>
      <mesh position={[-1.15, 2.56, 1.5]}><cylinderGeometry args={[0.12, 0.16, 0.1, 10]} /><Thep /></mesh>
      <Person who="baove" expr="tired" pose="stand" pos={[-0.18, 0, -0.75]} rot={[0, 0.24, 0]} s={NG} />
      {/* cây đèn pin trong tay: đốm ấm thứ hai được phép, vì nó là vật trong tay người */}
      <mesh position={[0.22, 0.72, -0.52]} rotation={[0.5, 0, 0.2]} castShadow>
        <cylinderGeometry args={[0.022, 0.026, 0.18, 10]} /><Thep />
      </mesh>
      <mesh position={[0.26, 0.64, -0.44]}><sphereGeometry args={[0.028, 10, 8]} /><M c="#ffe2b0" e={MA.am} ei={2.4} /></mesh>
      {Array.from({length: n}, (_, i) => (
        <Xe key={i} pos={[-1.75 + i * 0.72, 0, -2.75 + (random(`o${i}`) - 0.5) * 0.14]}
          rot={Math.PI + (random(`ro${i}`) - 0.5) * 0.2} mau={['#2f3842', '#443b32', '#333a44'][i % 3]} s={0.98} />
      ))}
      <Bui n={30} tam={[-1.1, 1.6, 1.1]} r={1.7} />
    </>
  );
};

export const SCENES_VE = {vemac: VeMac, baixe: BaiXe, choi: Choi, demxe: DemXe, sove: SoVe, vedu: VeDu, ongbay: OngBay};
