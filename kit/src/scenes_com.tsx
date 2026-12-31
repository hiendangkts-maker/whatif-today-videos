// Cảnh cho tập "Cái chén thứ sáu" — mâm cơm nhà quê ban đêm.
// Dựng theo MÉT THẬT: chén miệng 11 cm, mâm 50 cm, chiếu 1,8 × 2,2 m.
// Vì vậy mọi <Person> ở đây phải nhân NG, giống bộ cảnh bãi giữ xe.
import React from 'react';
import {useCurrentFrame, random} from 'remotion';
import {CamRig, M} from './models';
import {Person} from './chars_horror';
import {MA, Dem, Am, Bui, Son, Thep, Giay, Muc, So} from './look';

const NG = 0.66;

// ---------- chiếu cói: nền của gần hết tập, nên phải có vân, không được là tấm phẳng trơn ----------
const Chieu: React.FC<{pos?: [number, number, number]}> = ({pos = [0, 0, 0]}) => (
  <group position={pos}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[1.8, 2.2, 18, 22]} /><M c="#8a7550" r={0.97} />
    </mesh>
    {/* vân cói chạy dọc */}
    {Array.from({length: 88}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-0.865 + i * 0.0198, 0.0015, 0]}>
        <planeGeometry args={[0.0094, 2.16]} /><M c="#7e6b49" r={0.98} />
      </mesh>
    ))}
    {/* viền vải mép chiếu — đỏ sẫm, đúng chỗ dùng MA.do */}
    {[[0, 1.085, 1.8, 0.07], [0, -1.085, 1.8, 0.07]].map(([x, z, w, h], i) => (
      <mesh key={`a${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.003, z]}>
        <planeGeometry args={[w, h]} /><M c={MA.do} r={0.95} />
      </mesh>
    ))}
    {[-0.885, 0.885].map((x) => (
      <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.003, 0]}>
        <planeGeometry args={[0.07, 2.2]} /><M c={MA.do} r={0.95} />
      </mesh>
    ))}
  </group>
);

// ---------- cái chén: vật thể chính của cả tập, mở và đóng đều bằng nó ----------
// com: 0 = rỗng, 1 = đầy gạt bằng. up = úp sấp (trong chạn).
const Chen: React.FC<{
  pos: [number, number, number]; com?: number; dua?: boolean; up?: boolean; s?: number; mon?: boolean;
}> = ({pos, com = 0, dua, up, s = 1, mon}) => (
  <group position={pos} scale={s} rotation={up ? [Math.PI, 0, 0] : [0, 0, 0]}>
    <group position={[0, up ? -0.057 : 0, 0]}>
      {/* chân chén */}
      <mesh position={[0, 0.008, 0]} castShadow>
        <cylinderGeometry args={[0.031, 0.027, 0.016, 18]} /><M c={mon ? '#ddd6c6' : '#eee9dc'} r={0.3} />
      </mesh>
      {/* thành chén, côn ra miệng */}
      <mesh position={[0, 0.0425, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.031, 0.053, 22, 1, true]} /><M c={mon ? '#ddd6c6' : '#f2eee2'} r={0.26} hai />
      </mesh>
      <mesh position={[0, 0.0175, 0]}>
        <cylinderGeometry args={[0.0315, 0.0315, 0.002, 18]} /><M c="#e4decf" r={0.4} />
      </mesh>
      {/* chỉ lam quanh miệng chén — chén sứ nhà quê nào cũng có */}
      <mesh position={[0, 0.062, 0]}>
        <torusGeometry args={[0.0545, 0.0016, 6, 24]} /><M c="#4a5e86" r={0.4} />
      </mesh>
      {/* thành trong, tối hơn mặt ngoài — đây là thứ làm mức cơm đọc được */}
      <mesh position={[0, 0.0425, 0]}>
        <cylinderGeometry args={[0.0518, 0.029, 0.052, 22, 1, true]} /><M c="#b8b1a0" r={0.6} hai />
      </mesh>
      <mesh position={[0, 0.018, 0]}><cylinderGeometry args={[0.0295, 0.0295, 0.002, 18]} /><M c="#a9a292" r={0.7} /></mesh>
      {/* cơm: gạt bằng miệng chén thì mặt phẳng ngang miệng, vơi thì tụt sâu vào trong */}
      {com > 0 && (
        <>
          <mesh position={[0, 0.019 + 0.046 * com / 2, 0]}>
            <cylinderGeometry args={[0.0295 + 0.0215 * com, 0.029, 0.046 * com, 20]} />
            <M c="#fdfaf2" r={0.97} />
          </mesh>
          <mesh position={[0, 0.019 + 0.046 * com, 0]}>
            <torusGeometry args={[0.0295 + 0.0215 * com, 0.0018, 6, 22]} /><M c="#ddd6c4" r={0.95} />
          </mesh>
        </>
      )}
      {dua && [-0.012, 0.012].map((d) => (
        <mesh key={d} position={[d * 0.6, 0.069, d * 1.9]} rotation={[0, 0.34, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.0032, 0.0024, 0.21, 6]} /><M c="#6b5436" r={0.78} />
        </mesh>
      ))}
    </group>
  </group>
);

// ---------- mâm nhôm + thức ăn giữa mâm ----------
const Mam: React.FC<{pos?: [number, number, number]}> = ({pos = [0, 0, 0]}) => (
  <group position={pos}>
    <mesh position={[0, 0.009, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.25, 0.243, 0.018, 40]} /><M c="#9aa0a4" r={0.42} m={0.72} />
    </mesh>
    <mesh position={[0, 0.021, 0]}>
      <torusGeometry args={[0.2465, 0.006, 6, 40]} /><M c="#aab0b4" r={0.34} m={0.78} />
    </mesh>
    {/* tô canh giữa */}
    <group position={[0, 0.018, -0.02]}>
      <mesh position={[0, 0.038, 0]} castShadow><cylinderGeometry args={[0.072, 0.045, 0.072, 24, 1, true]} /><M c="#f2eee2" r={0.26} /></mesh>
      <mesh position={[0, 0.062, 0]}><cylinderGeometry args={[0.069, 0.069, 0.003, 22]} /><M c="#8e7a4e" r={0.72} /></mesh>
    </group>
    {/* đĩa rau luộc */}
    <group position={[-0.125, 0.018, 0.075]}>
      <mesh castShadow><cylinderGeometry args={[0.062, 0.05, 0.012, 24]} /><M c="#efe9db" r={0.3} /></mesh>
      <mesh position={[0, 0.014, 0]}><sphereGeometry args={[0.045, 12, 8]} /><M c="#3f5836" r={0.9} /></mesh>
    </group>
    {/* đĩa cá kho */}
    <group position={[0.13, 0.018, 0.07]}>
      <mesh castShadow><cylinderGeometry args={[0.058, 0.047, 0.012, 24]} /><M c="#efe9db" r={0.3} /></mesh>
      <mesh position={[0, 0.018, 0]} rotation={[0, 0.4, 0]} scale={[1, 0.5, 0.45]}><sphereGeometry args={[0.042, 12, 8]} /><M c="#6b3f22" r={0.68} /></mesh>
    </group>
  </group>
);

// ---------- khung cửa: mảng lạnh bắt buộc cho mọi cảnh trong nhà ----------
const Cua: React.FC<{pos: [number, number, number]; rot?: number; h?: number}> = ({pos, rot = 0, h = 1.95}) => (
  <group position={pos} rotation={[0, rot, 0]}>
    <mesh position={[0, h / 2, 0]}>
      <planeGeometry args={[0.86, h]} /><M c="#0d1726" r={0.98} e="#16314f" ei={0.1} />
    </mesh>
    {[-0.455, 0.455].map((x) => (
      <mesh key={x} position={[x, h / 2, 0.02]}><boxGeometry args={[0.05, h + 0.08, 0.07]} /><M c="#3e362c" r={0.92} /></mesh>
    ))}
    <mesh position={[0, h + 0.04, 0.02]}><boxGeometry args={[0.96, 0.08, 0.07]} /><M c="#3e362c" r={0.92} /></mesh>
    <pointLight position={[0, 1.1, 0.35]} color="#4a6a99" intensity={1.5} distance={2.6} decay={2} />
  </group>
);

const Tuong: React.FC<{z?: number; w?: number}> = ({z = -1.6, w = 5}) => (
  <mesh position={[0, 1.4, z]}><planeGeometry args={[w, 2.8, 20, 12]} /><Son /></mesh>
);

/* ===== 1. CẢNH MỞ: cận cái chén thứ sáu. Đọc được ngay frame 0, máy gần như đứng yên. ===== */
const ChenMac: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="trong" manh={1.1} bong={false} />
    <Am pos={[0.15, 0.28, 0.24]} manh={1.5} xa={1.3} nhay={shot.nhay ?? 0} bong={false} />
    {shot.nhin === 'trong'
      ? <CamRig k={1} fov={34} from={[0.02, 0.58, 0.45]} to={[0.015, 0.56, 0.43]} look={[0, 0.045, 0]} dur={dur} shake={shot.shake ?? 0} />
      : <CamRig k={1} fov={34} from={[0.02, 0.38, 0.61]} to={[0.015, 0.365, 0.58]} look={[0, 0.04, 0]} dur={dur} shake={shot.shake ?? 0} />}
    <Chieu />
    <Chen pos={[0, 0, 0]} com={shot.com ?? 1} dua={shot.dua ?? true} mon={shot.mon} />
    <Bui n={28} tam={[0.06, 0.22, 0.08]} r={0.3} />
  </>
);

/* ===== 2. MÂM CƠM: năm chén quanh mâm, cái thứ sáu nằm NGOÀI mâm, phía cửa ===== */
const MamCom: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const n = shot.n ?? 5;                       // số chén quanh mâm
  const sau = shot.sau ?? 1;                   // mức cơm trong chén thứ sáu
  return (
    <>
      <Dem kieu="trong" manh={2.2} />
      <Am pos={[0.3, 1.62, 0.25]} manh={13} xa={3.6} nhay={shot.nhay ?? 0} />
      <CamRig k={1} fov={46} from={[0.3, 1.1, 1.22]} to={[0.25, 1.06, 1.12]} look={[-0.02, 0.1, -0.38]} dur={dur} shake={shot.shake ?? 0} />
      <Tuong z={-1.52} />
      <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6, 24, 24]} /><M c="#2e2a24" r={0.95} /></mesh>
      <Chieu />
      <Mam />
      {/* năm chén của năm người, xếp quanh mâm */}
      {Array.from({length: n}, (_, i) => {
        const a = Math.PI * 0.62 + (i / (n - 1)) * Math.PI * 1.26;
        return <Chen key={i} pos={[Math.cos(a) * 0.335, 0, Math.sin(a) * 0.335]} com={shot.anroi ? 0.3 : 1} dua />;
      })}
      {/* cái thứ sáu: ngoài mâm, ở mép chiếu phía cửa — chỗ đứng riêng của nó là cả câu chuyện */}
      <Chen pos={[-0.02, 0, -0.72]} com={sau} dua mon />
      {shot.so && <So t={shot.so} pos={[-0.04, 0.005, 0.33]} rot={[-Math.PI / 2, 0, 0]} h={0.15} mau={MA.muc} />}
      <Cua pos={[0, 0, -1.5]} />
      <Bui n={34} tam={[0.1, 0.7, 0.3]} r={0.85} />
    </>
  );
};

/* ===== 3. CẢ NHÀ ĂN CƠM: ngồi bệt quanh chiếu, thấy đủ người nên không có đầu trôi ===== */
const AnCom: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="trong" manh={2.4} />
    <Am pos={[0.1, 1.78, 0.1]} manh={20} xa={4.4} nhay={shot.nhay ?? 0} />
    <CamRig k={1} fov={60} from={[0.12, 3.35, 2.0]} to={[0.1, 3.28, 1.88]} look={[0, 0.1, 0.04]} dur={dur} shake={shot.shake ?? 0} />
    <Tuong z={-2.1} w={6} />
    <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8, 24, 24]} /><M c="#2e2a24" r={0.95} /></mesh>
    <Chieu />
    <Mam />
    {Array.from({length: 5}, (_, i) => {
      const a = Math.PI * 0.62 + (i / 4) * Math.PI * 1.26;
      return <Chen key={i} pos={[Math.cos(a) * 0.335, 0, Math.sin(a) * 0.335]} com={shot.anroi ? 0.35 : 1} dua />;
    })}
    <Chen pos={[-0.02, 0, -0.74]} com={shot.sau ?? 1} dua mon />
    {/* ngồi bệt quanh chiếu, chừa hẳn phía cửa cho cái chén thứ sáu */}
    <Person who="batu" expr="calm" pose="bet" pos={[-0.98, 0, -0.42]} rot={[0, 1.0, 0]} s={NG} />
    <Person who="ba" expr="tired" pose="bet" pos={[-0.62, 0, 0.78]} rot={[0, 2.55, 0]} s={NG} />
    <Person who="me" expr={shot.meExpr ?? 'calm'} pose="bet" pos={[1.02, 0, -0.32]} rot={[0, -1.05, 0]} s={NG} />
    <Person who="khoa" expr="calm" pose="bet" pos={[0.66, 0, 0.8]} rot={[0, -2.6, 0]} s={NG} />
    {shot.linh !== false && (
      <Person who="linh" expr={shot.expr ?? 'calm'} pose="bet" pos={[0.02, 0, 1.04]} rot={[0, Math.PI, 0]} s={NG} />
    )}
    <Cua pos={[0, 0, -1.95]} />
    {/* ti vi: mảng lạnh thứ hai, tắt đi khi ba với tay tắt */}
    {shot.tv !== false && (
      <group position={[-1.5, 0.46, -1.35]} rotation={[0, 0.5, 0]}>
        <mesh><boxGeometry args={[0.56, 0.42, 0.06]} /><M c="#2b2f36" r={0.6} /></mesh>
        <mesh position={[0, 0, 0.034]}>
          <planeGeometry args={[0.48, 0.34]} />
          <M c="#16304e" r={0.95} e="#3f6fa8" ei={shot.tv ? 0.55 : 0.04} />
        </mesh>
      </group>
    )}
    <Bui n={40} tam={[0.2, 1.0, 0.4]} r={1.3} />
  </>
);

/* ===== 4. GÓC CHẠN: chạn ba tầng, dựng cao cho vừa khung dọc.
   Chạn ngang chỉ cho 55 cm bề ngang ở fov 36 nên chồng chén rơi hẳn ra ngoài khung —
   khung 9:16 phải được lấp bằng chiều cao, không phải chiều ngang. ===== */
const Chan: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="bong" manh={1.4} />
    <Am pos={[-0.42, 1.34, 0.62]} manh={7} xa={3} nhay={shot.nhay ?? 0} />
    <CamRig k={1} fov={50} from={[0.26, 1.02, 1.72]} to={[0.21, 1.0, 1.62]} look={[0, 0.92, -0.12]} dur={dur} shake={shot.shake ?? 0} />
    <Tuong z={-0.46} w={3} />
    <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[4, 4, 20, 20]} /><M c="#2e2a24" r={0.95} /></mesh>
    {/* khe cửa bếp: mảng lạnh, không có nó cả khung một màu nâu */}
    <mesh position={[-0.78, 0.95, -0.44]}><planeGeometry args={[0.09, 1.9]} /><M c="#0d1726" e="#1d3d63" ei={0.32} r={0.98} /></mesh>
    <pointLight position={[-0.72, 1.1, -0.18]} color="#4a6a99" intensity={1.3} distance={1.9} decay={2} />
    {/* chạn gỗ ba tầng */}
    <group position={[0, 0, -0.2]}>
      {[0.46, 0.92, 1.38].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow><boxGeometry args={[0.82, 0.028, 0.32]} /><M c="#4d4134" r={0.92} /></mesh>
      ))}
      <mesh position={[0, 1.62, 0]} castShadow><boxGeometry args={[0.88, 0.035, 0.34]} /><M c="#463b2f" r={0.93} /></mesh>
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.82, 0]}><boxGeometry args={[0.045, 1.64, 0.32]} /><M c="#463b2f" r={0.93} /></mesh>
      ))}
      <mesh position={[0, 0.82, -0.16]}><planeGeometry args={[0.8, 1.6]} /><M c="#2f281f" r={0.96} /></mesh>
      {/* nan chắn ngang mặt trước */}
      {[0.66, 1.12].map((y) => (
        <mesh key={y} position={[0, y, 0.155]}><boxGeometry args={[0.78, 0.016, 0.016]} /><Thep /></mesh>
      ))}
    </group>
    {/* tầng trên: nồi và đĩa dựng nghiêng */}
    <group position={[0, 1.394, -0.2]}>
      <mesh position={[0.22, 0.082, 0]} castShadow><cylinderGeometry args={[0.1, 0.095, 0.14, 20]} /><M c="#8f9398" r={0.45} m={0.68} /></mesh>
      <mesh position={[0.22, 0.164, 0]}><cylinderGeometry args={[0.102, 0.102, 0.012, 20]} /><M c="#a2a6aa" r={0.38} m={0.72} /></mesh>
      {[-0.26, -0.15].map((x, i) => (
        <mesh key={x} position={[x, 0.088, 0]} rotation={[0.18, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.085, 0.07, 0.012, 24]} /><M c={i ? '#e4dccb' : '#efe9db'} r={0.32} />
        </mesh>
      ))}
    </group>
    {/* tầng giữa: bốn chén úp chồng, cái thứ năm nằm cạnh */}
    {[0, 1, 2, 3].map((i) => <Chen key={i} pos={[-0.22, 0.936 + i * 0.03, -0.2]} up />)}
    <Chen pos={[0.03, 0.936, -0.22]} up />
    <group position={[0.28, 0.998, -0.18]}>
      <mesh castShadow><cylinderGeometry args={[0.042, 0.038, 0.13, 14]} /><M c="#7a6648" r={0.9} /></mesh>
      {[-0.014, 0, 0.015].map((d, i) => (
        <mesh key={i} position={[d, 0.14, d * 0.7]} rotation={[0.07 * i, 0, 0.05 - i * 0.05]}>
          <cylinderGeometry args={[0.0032, 0.0024, 0.2, 6]} /><M c="#6b5436" r={0.78} />
        </mesh>
      ))}
    </group>
    {/* tầng dưới, góc phải: cái thứ sáu, úp một mình, cách hẳn ra */}
    <Chen pos={[0.29, 0.476, -0.18]} up mon />
    <Bui n={28} tam={[0, 1.0, 0.1]} r={0.6} />
  </>
);

/* ===== 5. BUỒNG MẸ: mẹ ngồi trên giường, chân bó bột — cảnh dặn ba luật ===== */
const Buong: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="trong" manh={1.8} />
    <Am pos={[-0.85, 1.12, 0.6]} manh={7} xa={3} nhay={shot.nhay ?? 0} />
    <CamRig k={1} fov={58} from={[1.28, 1.3, 2.15]} to={[1.16, 1.26, 2.0]} look={[-0.46, 0.5, -0.22]} dur={dur} shake={shot.shake ?? 0} />
    <Tuong z={-1.3} w={5} />
    <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6, 24, 24]} /><M c="#2e2a24" r={0.95} /></mesh>
    {/* giường gỗ thấp */}
    <group position={[-0.1, 0, -0.5]}>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 0.1, 0.95]} /><M c="#55473a" r={0.92} /></mesh>
      {[[-0.74, -0.42], [0.74, -0.42], [-0.74, 0.42], [0.74, 0.42]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.17, z]}><boxGeometry args={[0.08, 0.34, 0.08]} /><M c="#473a2f" r={0.93} /></mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.432, 0]}><planeGeometry args={[1.5, 0.88]} /><M c="#8a7550" r={0.97} /></mesh>
    </group>
    {/* mẹ ngồi mép giường, chân phải bó bột trắng */}
    <Person who="me" expr={shot.expr ?? 'tired'} pose="sit" pos={[-0.12, 0.43, -0.1]} rot={[0, 0.42, 0]} s={NG} />
    {/* chân phải bó bột: nối từ đầu gối xuống, cùng cao độ với ống chân của tư thế ngồi */}
    <mesh position={[0.02, 0.21, 0.33]} castShadow>
      <cylinderGeometry args={[0.064, 0.057, 0.4, 14]} /><M c="#ddd8cc" r={0.96} />
    </mesh>
    <mesh position={[0.02, 0.025, 0.35]} rotation={[0.3, 0, 0]} castShadow>
      <boxGeometry args={[0.1, 0.05, 0.14]} /><M c="#ddd8cc" r={0.96} />
    </mesh>
    {/* đèn dầu trên cái ghế đẩu — nguồn ấm nhìn thấy được */}
    <group position={[-0.92, 0, 0.3]}>
      <mesh position={[0, 0.22, 0]}><boxGeometry args={[0.26, 0.44, 0.26]} /><M c="#4d4134" r={0.93} /></mesh>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.035, 0.05, 0.11, 12]} /><M c="#9c7a3f" r={0.5} m={0.5} /></mesh>
      <mesh position={[0, 0.595, 0]}><sphereGeometry args={[0.035, 12, 10]} /><M c="#ffe8b8" e={MA.am} ei={2.6} /></mesh>
    </group>
    <Cua pos={[1.42, 0, 0.1]} rot={-Math.PI / 2} h={1.9} />
    <Bui n={32} tam={[-0.5, 0.8, 0.4]} r={0.9} />
  </>
);

/* ===== 6. TRÊN GÁC: cái rương gỗ mở, Linh ngồi trước nó ===== */
const Gac: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="trong" manh={1.7} />
    <Am pos={[0.18, 1.1, 0.62]} manh={11} xa={3.4} nhay={shot.nhay ?? 0.08} />
    <CamRig k={1} fov={52} from={[0.1, 1.5, 2.55]} to={[0.13, 1.45, 2.4]} look={[0.16, 0.34, -0.34]} dur={dur} shake={shot.shake ?? 0} />
    <Tuong z={-1.25} w={4.4} />
    <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6, 24, 24]} /><M c="#4a3e30" r={0.95} /></mesh>
    {/* ván sàn gác */}
    {Array.from({length: 11}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -1.2 + i * 0.26]}>
        <planeGeometry args={[4.2, 0.016]} /><M c="#372d22" r={0.97} />
      </mesh>
    ))}
    {/* rương gỗ, nắp mở ngả ra sau */}
    <group position={[-0.1, 0, -0.42]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow><boxGeometry args={[0.74, 0.4, 0.46]} /><M c="#5a4733" r={0.92} /></mesh>
      <mesh position={[0, 0.41, -0.22]} rotation={[-1.15, 0, 0]} castShadow><boxGeometry args={[0.74, 0.04, 0.46]} /><M c="#4f3e2d" r={0.92} /></mesh>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.2, 0.232]}><boxGeometry args={[0.05, 0.4, 0.012]} /><Thep /></mesh>
      ))}
      {/* khăn mùi xoa trong rương */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.401, 0.02]}><planeGeometry args={[0.3, 0.24]} /><M c="#d6cfbe" r={0.96} /></mesh>
    </group>
    <Person who="linh" expr={shot.expr ?? 'sad'} pose="bet" pos={[0.6, 0, -0.42]} rot={[0, -1.5, 0]} s={NG} />
    <Bui n={36} tam={[0.3, 0.75, 0.3]} r={0.95} />
  </>
);

/* ===== 7. TẤM HÌNH: cận, đứa con gái năm tuổi — cái mà hai mươi bảy năm không ai nói ===== */
const Hinh: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Dem kieu="bong" bong={false} />
      <Am pos={[0.16, 0.3, 0.18]} manh={0.4} xa={1.0} nhay={shot.nhay ?? 0} />
      <CamRig k={1} fov={32} from={[0.02, 0.3, 0.3]} to={[0.015, 0.285, 0.275]} look={[0, 0.004, 0]} dur={dur} shake={shot.shake ?? 0} />
      <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2, 2, 16, 16]} /><M c="#5c5346" r={0.97} /></mesh>
      {/* tấm hình đen trắng đã ố vàng, quăn mép */}
      <group position={[0, 0.003, 0]} rotation={[0, Math.PI + (shot.xoay ?? 0.08), 0]}>{/* đứa bé vẽ đầu về phía +z (gần máy) nên phải quay 180° mới đứng xuôi */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow><planeGeometry args={[0.092, 0.128]} /><Giay cu /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0006, 0.004]}><planeGeometry args={[0.078, 0.104]} /><M c="#9a9183" r={0.93} /></mesh>
        {/* đứa con gái năm tuổi, tóc cột hai chùm — vẽ bằng khối dẹt nên không cần ảnh thật */}
        <group position={[0, 0.0011, 0.004]}>
          {/* cái lu nước sau lưng, vẽ trước để đứa bé đứng đè lên */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.027, 0, 0.006]}><circleGeometry args={[0.013, 14]} /><M c="#6e6459" r={0.95} /></mesh>
          {/* mỗi lớp một cao độ: đầu, áo, chân chồng mép nhau, cùng y là tranh nhau thành vết sứt */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.004, 0.0008, 0.03]}><circleGeometry args={[0.0105, 18]} /><M c="#413c34" r={0.95} /></mesh>
          {/* hai chùm tóc hai bên */}
          {[-0.0155, 0.0075].map((x, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.0011, 0.0335]}><circleGeometry args={[0.0055, 12]} /><M c="#35312b" r={0.95} /></mesh>
          ))}
          {/* thân: áo sáng hơn nền để tách khỏi cái lu */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.004, 0.0005, 0.0075]}><planeGeometry args={[0.024, 0.032]} /><M c="#cfc7b6" r={0.95} /></mesh>
          {/* hai tay buông */}
          {[-0.0195, 0.0115].map((x, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.0002, 0.009]}><planeGeometry args={[0.006, 0.026]} /><M c="#c4bbaa" r={0.95} /></mesh>
          ))}
          {/* hai chân */}
          {[-0.0105, 0.0025].map((x, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.0002, -0.018]}><planeGeometry args={[0.007, 0.022]} /><M c="#47423a" r={0.95} /></mesh>
          ))}
        </group>
      </group>
      <Bui n={24} tam={[0.05, 0.2, 0.06]} r={0.26} />
    </>
  );
};

/* ===== 8. BẢY CÁI CHÉN: cảnh kết. Cùng góc máy với mâm cơm, chỉ khác con số. ===== */
const BayChen: React.FC<{shot: any; dur: number}> = ({shot, dur}) => (
  <>
    <Dem kieu="trong" manh={2.1} />
    <Am pos={[0.3, 1.62, 0.25]} manh={12} xa={3.6} nhay={shot.nhay ?? 0.1} />
    <CamRig k={1} fov={46} from={[0.32, 1.2, 1.34]} to={[0.27, 1.15, 1.24]} look={[-0.02, 0.1, -0.4]} dur={dur} shake={shot.shake ?? 0} />
    <Tuong z={-1.52} />
    <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6, 24, 24]} /><M c="#2e2a24" r={0.95} /></mesh>
    <Chieu />
    <Mam />
    {Array.from({length: 5}, (_, i) => {
      const a = Math.PI * 0.62 + (i / 4) * Math.PI * 1.26;
      return <Chen key={i} pos={[Math.cos(a) * 0.335, 0, Math.sin(a) * 0.335]} com={shot.docom ? 1 : 0} dua />;
    })}
    {/* thứ sáu ở mép, thứ bảy ở chỗ trống cạnh cửa — chỗ không có ai ngồi */}
    <Chen pos={[-0.3, 0, -0.74]} com={shot.docom ? 1 : 0} dua mon />
    <Chen pos={[0.34, 0, -0.76]} com={shot.docom ? 1 : 0} dua mon />
    <pointLight position={[0.02, 0.42, -0.75]} color={MA.am} intensity={1.1} distance={1.1} decay={2} />
    {shot.so && <So t={shot.so} pos={[-0.04, 0.005, 0.34]} rot={[-Math.PI / 2, 0, 0]} h={0.17} mau={MA.do} />}
    <Cua pos={[0.12, 0, -1.5]} />
    <Bui n={38} tam={[0.12, 0.7, 0.35]} r={0.9} />
  </>
);

export const SCENES_COM = {
  chenmac: ChenMac, mamcom: MamCom, ancom: AnCom, chan: Chan,
  buong: Buong, gac: Gac, hinh: Hinh, baychen: BayChen,
};
