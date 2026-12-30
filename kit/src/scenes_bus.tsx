// Cảnh tập "Người thứ mười ba" — lòng xe buýt chuyến cuối, ghế lái, bến đêm.
import React from 'react';
import {useCurrentFrame, interpolate, random} from 'remotion';
import {CamRig, Lights, M} from './models';
import {Person} from './chars_horror';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const SEATZ = [-1.5, -2.6, -3.7, -4.8, -5.9, -7.0];          // 6 hàng ghế
const PASSC = ['#4a4453', '#5a4a44', '#3f4a5a', '#4f4a3f', '#45404a', '#3a4a46'];

/* ánh đèn đường quét qua cửa sổ */
const Streaks: React.FC<{side: number; speed?: number}> = ({side, speed = 1}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 7}).map((_, i) => {
        const z = (((f * 0.14 * speed + i * 1.9) % 13) - 9.5);
        const o = Math.max(0, 1 - Math.abs(z + 4) / 5.5);
        return (
          <mesh key={i} position={[side * 1.43, 1.5, z]} rotation={[0, side * Math.PI / 2, 0]}>
            <planeGeometry args={[0.5, 0.95]} />
            <M c="#f2e6c8" e="#ffe9b8" ei={1.5 * o} o={0.22 + 0.5 * o} />
          </mesh>
        );
      })}
    </>
  );
};

/* khung xe: sàn, trần, hai vách cửa sổ, 6 hàng ghế đôi */
const BusBody: React.FC<{shot: any}> = ({shot}) => {
  const f = useCurrentFrame();
  const jig = Math.sin(f / 3.1) * 0.012 + Math.sin(f / 1.7) * 0.005;   // xe rung
  return (
    <group position={[0, jig, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.9, 20]} /><M c="#2b2b30" r={1} /></mesh>
      <mesh position={[0, 2.25, -3.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.9, 20]} /><M c="#3a3a42" r={1} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 1.45, 1.1, -3.5]} rotation={[0, -sd * Math.PI / 2, 0]}><planeGeometry args={[20, 2.3]} /><M c="#353840" r={1} /></mesh>
          {/* ô cửa sổ tối, có ánh đèn đường loang qua */}
          {SEATZ.map((z) => (
            <mesh key={z} position={[sd * 1.42, 1.52, z]} rotation={[0, -sd * Math.PI / 2, 0]}>
              <planeGeometry args={[0.95, 0.9]} /><M c="#10131c" e="#1b2436" ei={0.5} />
            </mesh>
          ))}
          <Streaks side={sd} speed={shot.stopped ? 0 : 1} />
          {/* đèn trần hắt yếu */}
          <mesh position={[sd * 0.75, 2.2, -3.5]}><boxGeometry args={[0.16, 0.04, 13]} /><M c="#cbbf9c" e="#ffeec0" ei={shot.stopped ? 0.35 : 0.55} /></mesh>
        </group>
      ))}
      <pointLight position={[0, 2.0, -1.2]} intensity={11} color="#ffe6bb" distance={9} />
      <pointLight position={[0, 2.0, -3.4]} intensity={7} color="#ffdfae" distance={8} />
      <pointLight position={[0, 2.0, -5.4]} intensity={6} color="#cfd9ff" distance={8} />
      {/* ghế */}
      {SEATZ.map((z, r) => [-1, 1].map((sd) => (
        <group key={`${z}${sd}`} position={[sd * 0.8, 0, z]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[0.92, 0.12, 0.84]} /><M c="#4a3f52" r={0.95} /></mesh>
          <mesh position={[0, 0.7, -0.38]} castShadow><boxGeometry args={[0.92, 0.62, 0.12]} /><M c={PASSC[r]} r={0.95} /></mesh>
          <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.1, 0.4, 0.1]} /><M c="#23232a" r={0.9} m={0.4} /></mesh>
        </group>
      )))}
      {/* thanh vịn dọc trần */}
      <mesh position={[0, 2.0, -3.5]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 13, 8]} /><M c="#8d8f96" r={0.4} m={0.7} /></mesh>
      {/* bóng dưới sàn: bớt một bóng khi shot.shadows = 11 */}
      {shot.shadows !== undefined && SEATZ.flatMap((z, r) => [-1, 1].map((sd) => {
        const idx = r * 2 + (sd > 0 ? 1 : 0);
        if (idx >= shot.shadows) return null;
        return (
          <mesh key={`sh${z}${sd}`} position={[sd * 0.78, 0.012, z + 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.36, 18]} /><M c="#07080b" o={0.72} />
          </mesh>
        );
      }))}
      {/* giày dưới ghế: 13 đôi */}
      {shot.shoes && SEATZ.flatMap((z, r) => [-1, 1].map((sd) => {
        const idx = r * 2 + (sd > 0 ? 1 : 0);
        if (idx >= (shot.shoes as number)) return null;
        return (
          <group key={`sg${z}${sd}`} position={[sd * 0.74, 0.07, z + 0.42]}>
            {[-0.13, 0.13].map((dx) => (
              <mesh key={dx} position={[dx, 0, 0]} castShadow><boxGeometry args={[0.2, 0.14, 0.44]} /><M c={idx === 12 ? '#120d0d' : '#1d1a20'} r={0.95} /></mesh>
            ))}
          </group>
        );
      }))}
    </group>
  );
};

/* ---------- 1. lòng xe nhìn dọc lối giữa ---------- */
const Bus: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const n = shot.heads ?? 0;
  const low = shot.low;                     // góc thấp đếm giày / đếm bóng
  const walk = shot.walk ? interpolate(f, [0, dur], [0, -2.1], cl) : 0;   // đi dọc lối giữa
  return (
    <>
      <Lights bg="#0b0d13" sky="#4a5674" ground="#14161e" sun={[2, 6, 3]} intensity={0.45} fog={[15, 34]} />
      {shot.hand
        ? <CamRig k={1} fov={50} from={[1.05, 1.32, 1.7]} to={[0.95, 1.3, 1.35]} look={[-1.25, 1.12, -0.9]} dur={dur} shake={shot.shake ?? 0} />
        : shot.mirror
        ? <CamRig k={1} fov={50} from={[0.2, 1.5, 4.3]} to={[0.16, 1.48, 4.0]} look={[0, 1.42, 1.5]} dur={dur} shake={shot.shake ?? 0} />
        : low
        ? <CamRig k={1} fov={60} from={[0.08, 0.58, 2.6]} to={[0.04, 0.5, 2.0]} look={[0, 0.14, -4.8]} dur={dur} shake={shot.shake ?? 0} />
        : <CamRig k={1} fov={62} from={[0.62, 1.28, 3.3 + walk]} to={[0.5, 1.24, 2.6 + walk]} look={[-0.3, 0.92, -6.8]} dur={dur} shake={shot.shake ?? 0} />}
      <BusBody shot={shot} />
      {/* khách: ngồi quay mặt ra cửa sổ, lưng về phía máy quay */}
      {SEATZ.flatMap((z, r) => [-1, 1].map((sd) => {
        const idx = r * 2 + (sd > 0 ? 1 : 0);
        if (idx >= n) return null;
        const who = (['khach', 'linh', 'khoa', 'ongchu', 'nam', 'ha'] as const)[idx % 6];
        return <Person key={`p${z}${sd}`} who={who} pose="sit" expr="tired" breathe={false}
          pos={[sd * 0.8, 0.36, z - 0.12]} rot={[0, Math.PI + sd * 0.3, 0]} s={0.92} />;
      }))}
      {/* bà cụ ngồi cạnh */}
      {shot.granny && <Person who="batu" pose="sit" expr={shot.gexpr ?? 'calm'} pos={[0.8, 0.36, -2.0]} rot={[0, Math.PI - 1.0, 0]} s={0.92} />}
      {/* người hàng cuối, sát cửa sau — quay thẳng vào máy quay */}
      {shot.back && (
        <group>
          <Person who="copy" pose="sit" expr="smirk" glow breathe={false} pos={[-0.8, 0.36, -7.0]} rot={[0, 0.1, 0]} s={0.94} />
          <pointLight position={[-0.8, 1.5, -6.6]} intensity={1.6} color="#9fd4ff" distance={2.6} />
        </group>
      )}
      {/* Tùng */}
      {shot.who && <Person who={shot.who} pose={shot.pose ?? 'sit'} expr={shot.expr ?? 'calm'}
        pos={shot.pose === 'stand' || shot.pose === 'walk' ? [0, 0, -0.6 + walk] : [-0.8, 0.36, -2.0]}
        rot={[0, shot.pose === 'stand' || shot.pose === 'walk' ? Math.PI + 0.08 : Math.PI + 0.35, 0]} s={0.95} />}
      {/* bàn tay đập cửa bên phải */}
      {shot.hand && (
        <group position={[-1.33, 1.2, -0.3 + Math.sin(f * 0.9) * 0.02]}>
          <mesh rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.0, 1.6]} /><M c="#0d1017" e="#1a2130" ei={0.5} /></mesh>
          <mesh position={[0.03, 0.05, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.26, 0.32, 1]}>
            <circleGeometry args={[1, 16]} /><M c="#cfd6dd" e="#9fb0c4" ei={0.5} o={0.85} />
          </mesh>
          {[-0.17, -0.06, 0.05, 0.16].map((x, i) => (
            <mesh key={i} position={[0.03, 0.28, x]} rotation={[0, Math.PI / 2, 0]} scale={[0.055, 0.13, 1]}>
              <circleGeometry args={[1, 10]} /><M c="#cfd6dd" e="#9fb0c4" ei={0.5} o={0.85} />
            </mesh>
          ))}
        </group>
      )}
      {/* gương chiếu hậu: khung nhỏ trước mặt, bên trong là mười hai cái đầu */}
      {shot.mirror && (
        <group position={[0, 1.46, 1.6]} rotation={[0.1, 0, 0]}>
          <mesh><boxGeometry args={[0.86, 0.34, 0.05]} /><M c="#1b1d24" r={0.85} /></mesh>
          <mesh position={[0, 0, 0.032]}><planeGeometry args={[0.78, 0.26]} /><M c="#101722" e="#1c2941" ei={0.9} /></mesh>
          <pointLight position={[0, 0.1, 0.4]} intensity={1.1} color="#b9d4ff" distance={1.2} />
          {Array.from({length: 12}).map((_, i) => (
            <mesh key={i} position={[-0.3 + (i % 6) * 0.12, 0.055 - Math.floor(i / 6) * 0.11, 0.05]}>
              <sphereGeometry args={[0.032, 10, 8]} /><M c="#6a7182" e="#8c96ab" ei={0.7} />
            </mesh>
          ))}
          {shot.mireyes && [-0.018, 0.018].map((x, i) => (
            <mesh key={i} position={[0.3 + x, -0.055, 0.07]}><sphereGeometry args={[0.016, 8, 8]} /><M c="#dff0ff" e="#bfe4ff" ei={3} /></mesh>
          ))}
        </group>
      )}
    </>
  );
};

/* ---------- 2. sau lưng tài xế, nhìn ra kính lái ---------- */
const DriverSeat: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const turn = shot.turn ? interpolate(f, [6, 30], [0, 2.5], cl) : 0;   // tài xế quay mặt lại
  const road = shot.stopped ? 0 : f * 0.4;
  return (
    <>
      <Lights bg="#090b11" sky="#3d4a66" ground="#11131a" sun={[1, 5, 2]} intensity={0.4} fog={[14, 34]} />
      <CamRig k={1} fov={62} from={[1.05, 1.92, 4.0]} to={[0.95, 1.86, 3.4]} look={[-0.35, 1.0, -3.4]} dur={dur} shake={shot.shake ?? 0} />
      {/* khoang lái: sàn, trần, hai vách */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[2.9, 9]} /><M c="#2b2b30" r={1} /></mesh>
      <mesh position={[0, 2.25, 0.6]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.9, 9]} /><M c="#3a3a42" r={1} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 1.45, 1.1, 0.6]} rotation={[0, -sd * Math.PI / 2, 0]}><planeGeometry args={[9, 2.3]} /><M c="#353840" r={1} /></mesh>
          <mesh position={[sd * 1.42, 1.5, -0.4]} rotation={[0, -sd * Math.PI / 2, 0]}><planeGeometry args={[1.5, 0.9]} /><M c="#10131c" e="#1e2a3f" ei={0.6} /></mesh>
          <mesh position={[sd * 0.75, 2.2, 0.6]}><boxGeometry args={[0.16, 0.04, 7]} /><M c="#cbbf9c" e="#ffeec0" ei={0.45} /></mesh>
        </group>
      ))}
      {/* kính lái + đường đêm phía trước */}
      <mesh position={[0, 1.35, -2.6]}><planeGeometry args={[2.7, 1.5]} /><M c="#0a0f1a" e="#1d2b45" ei={0.9} /></mesh>
      <mesh position={[0, 0.02, -9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 26]} /><M c="#15161c" r={1} /></mesh>
      {Array.from({length: 9}).map((_, i) => {
        const z = -2.8 - (((i * 2.6 + road) % 23));
        return <mesh key={i} position={[0, 0.03, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 1.5]} /><M c="#8d8a7a" e="#bdb79e" ei={0.35} /></mesh>;
      })}
      {Array.from({length: 6}).map((_, i) => {
        const z = -3.5 - (((i * 4.1 + road * 0.9) % 25));
        return (
          <group key={i} position={[3.1, 0, z]}>
            <mesh position={[0, 2.2, 0]}><cylinderGeometry args={[0.07, 0.09, 4.4, 8]} /><M c="#1b1d24" r={1} /></mesh>
            <mesh position={[-0.5, 4.3, 0]}><sphereGeometry args={[0.2, 10, 8]} /><M c="#ffe3ad" e="#ffdb9a" ei={2.2} /></mesh>
            <pointLight position={[-0.5, 4.1, 0]} intensity={9} color="#ffd9a0" distance={9} />
          </group>
        );
      })}
      {/* bảng điều khiển + vô lăng */}
      <mesh position={[0, 0.95, -2.1]}><boxGeometry args={[2.7, 0.55, 0.7]} /><M c="#1a1c22" r={0.95} /></mesh>
      <mesh position={[-0.62, 1.3, -1.72]} rotation={[1.15, 0, 0]}>
        <torusGeometry args={[0.3, 0.045, 10, 26]} /><M c="#101217" r={0.7} m={0.3} />
      </mesh>
      {shot.wheelglow && <pointLight position={[-0.62, 1.4, -1.6]} intensity={3} color="#7fd0ff" distance={2.4} />}
      <pointLight position={[0.1, 2.1, -0.4]} intensity={9} color="#ffdcae" distance={7.5} />
      <pointLight position={[-0.3, 1.5, -0.4]} intensity={5.5} color="#cfe0ff" distance={3.4} />
      <pointLight position={[-0.5, 1.5, -2.0]} intensity={3.4} color="#9fc4ff" distance={4} />
      {/* ghế lái + tài xế */}
      <mesh position={[-0.62, 0.78, -1.1]} castShadow><boxGeometry args={[0.72, 1.3, 0.72]} /><M c="#1c1e26" r={0.95} /></mesh>
      {shot.driver !== false && (
        <Person who="taixe" pose="sit" expr={shot.dexpr ?? 'calm'} breathe={false}
          pos={[-0.62, 0.34, -1.25]} rot={[0, Math.PI + turn, 0]} s={0.95} />
      )}
      {/* Tùng đứng vịn thanh, ngay sau lưng tài xế */}
      {shot.stand && (
        <>
          <Person who={shot.who ?? 'tung'} pose="stand" expr={shot.expr ?? 'calm'} pos={[0.56, 0, -0.35]} rot={[0, 3.5, 0]} s={0.95} />
          <mesh position={[0.52, 1.3, -1.0]}><cylinderGeometry args={[0.04, 0.04, 2.6, 8]} /><M c="#8d8f96" r={0.4} m={0.7} /></mesh>
        </>
      )}
    </>
  );
};

/* ---------- 3. bến xe đêm ---------- */
const BusStop: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();
  const day = shot.day;
  const arrive = shot.bus ? interpolate(f, [0, Math.max(26, dur)], [-17, 1.1], cl) : null;
  const away = shot.away ? interpolate(f, [0, dur], [-2, -13], cl) : null;
  return (
    <>
      {day
        ? <Lights bg="#b8c6d4" sky="#ffffff" ground="#6f6d70" sun={[4, 9, 4]} intensity={0.85} fog={[16, 50]} />
        : <Lights bg="#090b12" sky="#38435e" ground="#101219" sun={[2, 7, 3]} intensity={0.38} fog={[16, 48]} />}
      <CamRig k={1} fov={56} from={[6.8, 1.95, 3.4]} to={[6.0, 1.88, 2.8]} look={[-1.5, 1.15, -2.3]} dur={dur} shake={shot.shake ?? 0} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><M c={day ? '#6e6c6a' : '#17181d'} r={1} /></mesh>
      <mesh position={[0, 0.07, 1.2]} receiveShadow><boxGeometry args={[16, 0.14, 3]} /><M c={day ? '#9a958c' : '#1f2027'} r={1} /></mesh>
      {/* mái che + ghế chờ */}
      <group position={[-0.3, 0, 1.5]}>
        {[-1.7, 1.7].map((x) => (
          <mesh key={x} position={[x, 1.25, -0.5]}><boxGeometry args={[0.1, 2.5, 0.1]} /><M c="#2c2f36" r={0.9} m={0.3} /></mesh>
        ))}
        <mesh position={[0, 2.52, -0.1]} rotation={[0.06, 0, 0]} castShadow><boxGeometry args={[4.0, 0.08, 1.6]} /><M c="#343842" r={0.95} /></mesh>
        <mesh position={[0, 0.5, -0.95]}><boxGeometry args={[3.4, 0.1, 0.4]} /><M c="#3c3f49" r={0.95} /></mesh>
        <mesh position={[0, 1.95, -1.1]}><boxGeometry args={[3.4, 1.0, 0.06]} /><M c="#11141c" e={day ? undefined : '#1a2232'} ei={0.4} /></mesh>
        {!day && <pointLight position={[0, 2.3, 0]} intensity={16} color="#cfe0ff" distance={10} />}
      </group>
      {/* đèn đường rọi xuống bến */}
      {!day && (
        <group position={[2.4, 0, -4.2]}>
          <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.08, 0.11, 5.2, 10]} /><M c="#23262d" r={1} /></mesh>
          <mesh position={[-1.1, 5.1, 0]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.06, 0.06, 2.2, 8]} /><M c="#23262d" r={1} /></mesh>
          <mesh position={[-2.1, 5.4, 0]}><sphereGeometry args={[0.3, 12, 10]} /><M c="#fff0cc" e="#ffe3a8" ei={2.6} /></mesh>
          <pointLight position={[-2.1, 5.2, 0]} intensity={60} color="#ffdca8" distance={17} />
        </group>
      )}
      {/* cột bảng bến (chữ số do overlay viết) */}
      <group position={[2.5, 0, 0.6]}>
        <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.055, 0.07, 2.4, 10]} /><M c="#2a2d34" r={0.9} m={0.3} /></mesh>
        <mesh position={[0, 2.35, 0]} rotation={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.9, 0.62, 0.06]} />
          <M c={shot.signLit ? '#d8cfa8' : '#3a3f4a'} e={shot.signLit ? '#ffeec0' : '#1b2130'} ei={shot.signLit ? 0.8 : 0.3} />
        </mesh>
      </group>
      {/* xe buýt trờ tới / đứng đợi */}
      {arrive !== null && (
        <group position={[arrive, 0, -2.3]} rotation={[0, Math.PI / 2 + 0.02, 0]}>
          <mesh position={[0, 1.5, 0]} castShadow><boxGeometry args={[2.5, 2.6, 9.5]} /><M c="#5d6675" r={0.85} /></mesh>
          <mesh position={[0, 1.95, 4.78]}><boxGeometry args={[2.2, 1.1, 0.06]} /><M c="#131a28" e="#2d3c5c" ei={0.8} /></mesh>
          <mesh position={[0, 2.62, 4.6]}><boxGeometry args={[1.1, 0.34, 0.08]} /><M c="#d8cfa8" e="#ffd98a" ei={1.4} /></mesh>
          {[-4.2, -1.6, 1.0, 3.4].map((z) => (
            <mesh key={z} position={[1.27, 1.85, z]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.9, 0.95]} /><M c="#1b2434" e="#56688f" ei={0.8} />
            </mesh>
          ))}
          {[-1.15, 1.15].map((x) => (
            <mesh key={x} position={[x, 0.85, 4.8]}><sphereGeometry args={[0.22, 12, 10]} /><M c="#fff0cf" e="#ffe8b4" ei={2.6} /></mesh>
          ))}
          <pointLight position={[0, 1.0, 5.4]} intensity={14} color="#ffe6bb" distance={13} />
          {[-3.2, 3.0].map((z) => [-1.3, 1.3].map((x) => (
            <mesh key={`${z}${x}`} position={[x, 0.45, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.45, 0.45, 0.22, 14]} /><M c="#15161a" r={1} /></mesh>
          )))}
        </group>
      )}
      {/* người bước xuống, đi về phía thành phố */}
      {away !== null && <Person who={shot.awayWho ?? 'taixe'} pose="walk" expr="calm" pos={[away * 0.55 + 3.6, 0, 0.6]} rot={[0, 1.25, 0]} s={0.95} />}
      {shot.who && <Person who={shot.who} pose={shot.pose ?? 'stand'} expr={shot.expr ?? 'tired'} pos={[3.0, 0, 0.9]} rot={[0, 1.9, 0]} s={0.95} />}
    </>
  );
};

export const SCENES_BUS: Record<string, React.FC<any>> = {bus: Bus, driverseat: DriverSeat, busstop: BusStop};
