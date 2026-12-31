// Nhân vật cho series truyện ma — mỗi người một khuôn mặt, kiểu tóc, dáng và màu áo riêng.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {M} from './models';

export type Who = 'nam' | 'batu' | 'linh' | 'khoa' | 'copy' | 'ha' | 'ongchu' | 'khach' | 'tung' | 'taixe' | 'baove' | 'hung' | 'me' | 'ba';
export type Expr = 'calm' | 'tired' | 'scared' | 'shock' | 'smirk' | 'dead' | 'sad';
export type Pose = 'stand' | 'sit' | 'bet' | 'walk' | 'point' | 'curl' | 'reach';

const SKIN: Record<Who, string> = {nam: '#e0b188', batu: '#cfa988', linh: '#edc8a2', khoa: '#bda99c', copy: '#c6d2e4', ha: '#f0cda8', ongchu: '#c0ac94', khach: '#e9c39d', tung: '#d9a87f', taixe: '#9fa3a8', baove: '#c3a583', hung: '#dcb189', me: '#d6ae86', ba: '#c9a'};
const CLOTH: Record<Who, string> = {nam: '#36476b', batu: '#5d4a38', linh: '#a85f78', khoa: '#c6bda6', copy: '#2d3b5e', ha: '#6f8a7a', ongchu: '#8a8475', khach: '#7a5f86', tung: '#4a6b63', taixe: '#2f3a4a', baove: '#3f5a6b', hung: '#4c4336', me: '#6a5544', ba: '#8b8475'};
const PANTS: Record<Who, string> = {nam: '#23262f', batu: '#3b3228', linh: '#2c2535', khoa: '#4a4438', copy: '#1b2236', ha: '#2a2d3a', ongchu: '#2e2b26', khach: '#232a33', tung: '#2b2f38', taixe: '#1b2029', baove: '#272e36', hung: '#2a2d33', me: '#312b26', ba: '#2d2f33'};
const HAIR: Record<Who, string> = {nam: '#15111a', batu: '#c9c9d2', linh: '#0f0c14', khoa: '#1a1520', copy: '#0b0910', ha: '#120e16', ongchu: '#6b6358', khach: '#171320', tung: '#171016', taixe: '#0d1016', baove: '#8d8a85', hung: '#1b1620', me: '#2a2026', ba: '#7d7872'};
const SIZE: Record<Who, number> = {nam: 1, batu: 0.88, linh: 0.94, khoa: 1.05, copy: 1.02, ha: 0.93, ongchu: 1.04, khach: 0.91, tung: 1.01, taixe: 1.06, baove: 0.95, hung: 1.0, me: 0.9, ba: 1.0};

/* một chi: capsule */
const Limb: React.FC<{p: [number, number, number]; r?: [number, number, number]; l?: number; c: string; w?: number}> =
  ({p, r = [0, 0, 0], l = 0.7, c, w = 0.15}) => (
    <mesh position={p} rotation={r} castShadow><capsuleGeometry args={[w, l, 6, 12]} /><M c={c} r={0.6} /></mesh>
  );

export const Person: React.FC<{
  who: Who; expr?: Expr; pose?: Pose; pos?: [number, number, number]; rot?: [number, number, number];
  s?: number; glow?: boolean; breathe?: boolean;
}> = ({who, expr = 'calm', pose = 'stand', pos = [0, 0, 0], rot = [0, 0, 0], s = 1, glow = false, breathe = true}) => {
  const f = useCurrentFrame();
  const sk = SKIN[who], cl = CLOTH[who], pa = PANTS[who], ha = HAIR[who];
  const sit = pose === 'sit', curl = pose === 'curl', bet = pose === 'bet';
  const br = breathe ? Math.sin(f / 22) * 0.012 : 0;
  const sway = pose === 'walk' ? Math.sin(f / 6) * 0.35 : 0;
  const stoop = who === 'batu' ? 0.18 : who === 'ongchu' ? 0.1 : who === 'baove' ? 0.13 : who === 'me' ? 0.09 : who === 'ba' ? 0.06 : who === 'taixe' ? -0.06 : 0;   // bà Tư còng, ông chủ hơi khom
  const eyeOpen = expr === 'shock' ? 1.5 : expr === 'scared' ? 1.25 : expr === 'tired' || expr === 'dead' ? 0.6 : 1;
  const brow = expr === 'scared' || expr === 'sad' ? 0.3 : expr === 'shock' ? 0.12 : expr === 'smirk' ? -0.25 : 0;
  const mouthW = expr === 'shock' ? 0.17 : expr === 'scared' ? 0.13 : expr === 'smirk' ? 0.2 : 0.14;
  const mouthH = expr === 'shock' ? 0.21 : expr === 'scared' ? 0.14 : 0.045;
  const dark = who === 'copy';

  return (
    <group position={pos} rotation={rot} scale={SIZE[who] * s}>
      {/* chân */}
      {bet ? (
        <>
          <Limb p={[-0.3, 0.17, 0.22]} r={[Math.PI / 2, 0, -0.5]} l={0.6} c={pa} w={0.16} />
          <Limb p={[0.3, 0.17, 0.22]} r={[Math.PI / 2, 0, 0.5]} l={0.6} c={pa} w={0.16} />
          <Limb p={[-0.13, 0.15, 0.5]} r={[Math.PI / 2, 0, 1.25]} l={0.52} c={pa} w={0.14} />
          <Limb p={[0.13, 0.15, 0.56]} r={[Math.PI / 2, 0, -1.25]} l={0.52} c={pa} w={0.14} />
        </>
      ) : sit ? (
        <>
          <Limb p={[-0.2, 0.55, 0.45]} r={[Math.PI / 2, 0, 0]} l={0.7} c={pa} w={0.17} />
          <Limb p={[0.2, 0.55, 0.45]} r={[Math.PI / 2, 0, 0]} l={0.7} c={pa} w={0.17} />
          <Limb p={[-0.2, 0.08, 0.92]} l={0.72} c={pa} w={0.15} />
          <Limb p={[0.2, 0.08, 0.92]} l={0.72} c={pa} w={0.15} />
        </>
      ) : curl ? (
        <>
          <Limb p={[-0.25, 0.3, 0.3]} r={[1.3, 0, 0]} l={0.6} c={pa} w={0.17} />
          <Limb p={[0.25, 0.3, 0.3]} r={[1.3, 0, 0]} l={0.6} c={pa} w={0.17} />
        </>
      ) : (
        <>
          <Limb p={[-0.2, 0.2 + br, sway * 0.2]} r={[sway * 0.5, 0, 0.05]} l={0.95} c={pa} w={0.17} />
          <Limb p={[0.2, 0.2 + br, -sway * 0.2]} r={[-sway * 0.5, 0, -0.05]} l={0.95} c={pa} w={0.17} />
        </>
      )}

      {/* thân */}
      <group position={[0, (bet ? 0.3 : sit ? 0.42 : curl ? 0.25 : 0.78) + br, curl ? 0.25 : 0]} rotation={[stoop + (curl ? 0.7 : 0), 0, 0]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <capsuleGeometry args={[who === 'khoa' ? 0.33 : who === 'batu' ? 0.4 : who === 'ongchu' ? 0.31 : who === 'ha' || who === 'khach' ? 0.33 : who === 'tung' ? 0.37 : who === 'taixe' ? 0.39 : who === 'me' ? 0.335 : who === 'ba' ? 0.355 : 0.36, 0.78, 8, 16]} />
          <M c={cl} r={0.75} />
        </mesh>
        {/* chi tiết áo: bà Tư có tạp dề, Linh có cổ áo, Khoa có nẹp sơ mi */}
        {who === 'batu' && <mesh position={[0, 0.2, 0.33]}><boxGeometry args={[0.5, 0.8, 0.04]} /><M c="#8d7a5e" r={0.9} /></mesh>}
        {who === 'linh' && <mesh position={[0, 0.72, 0.3]}><boxGeometry args={[0.42, 0.18, 0.05]} /><M c="#e8dce2" r={0.9} /></mesh>}
        {who === 'ha' && <mesh position={[0, 0.7, 0.29]}><boxGeometry args={[0.38, 0.16, 0.05]} /><M c="#d7e2d6" r={0.9} /></mesh>}
        {/* mẹ: áo bà ba — nẹp áo dọc giữa ngực, cổ tròn viền nhạt */}
        {who === 'me' && (
          <>
            <mesh position={[0, 0.16, 0.32]}><boxGeometry args={[0.035, 0.92, 0.03]} /><M c="#4e3d31" r={0.92} /></mesh>
            <mesh position={[0, 0.69, 0.3]}><boxGeometry args={[0.3, 0.05, 0.04]} /><M c="#8a7360" r={0.92} /></mesh>
          </>
        )}
        {/* ba: sơ mi cũ — hai túi ngực, hàng cúc */}
        {who === 'ba' && (
          <>
            {[-0.17, 0.17].map((x) => (
              <mesh key={x} position={[x, 0.33, 0.33]}><boxGeometry args={[0.16, 0.17, 0.02]} /><M c="#79736a" r={0.93} /></mesh>
            ))}
            <mesh position={[0, 0.1, 0.34]}><boxGeometry args={[0.025, 0.8, 0.02]} /><M c="#6e685f" r={0.93} /></mesh>
          </>
        )}
        {who === 'khach' && <mesh position={[0, 0.68, 0.29]}><boxGeometry args={[0.34, 0.2, 0.05]} /><M c="#2a2230" r={0.9} /></mesh>}
        {who === 'ongchu' && (
          <>
            <mesh position={[0, 0.4, 0.3]}><boxGeometry args={[0.06, 0.92, 0.04]} /><M c="#6f6a5c" r={0.95} /></mesh>
            <mesh position={[-0.17, 0.5, 0.31]}><boxGeometry args={[0.18, 0.2, 0.03]} /><M c="#7c7667" r={0.95} /></mesh>
          </>
        )}
        {who === 'tung' && (
          <>
            <mesh position={[0, 0.66, 0.3]}><boxGeometry args={[0.44, 0.16, 0.05]} /><M c="#3d574f" r={0.95} /></mesh>
            <mesh position={[0.2, 0.34, 0.31]}><boxGeometry args={[0.18, 0.22, 0.03]} /><M c="#3d574f" r={0.95} /></mesh>
          </>
        )}
        {who === 'taixe' && (
          <>
            <mesh position={[0, 0.4, 0.33]}><boxGeometry args={[0.06, 0.94, 0.04]} /><M c="#1a212c" r={0.9} /></mesh>
            {[-0.19, 0.19].map((x) => (
              <mesh key={x} position={[x, 0.63, 0.32]}><boxGeometry args={[0.2, 0.07, 0.03]} /><M c="#8d7a3e" e="#8d7a3e" ei={0.25} r={0.6} m={0.4} /></mesh>
            ))}
          </>
        )}
        {who === 'baove' && (
          <>
            {[-0.24, 0.24].map((x) => (
              <mesh key={x} position={[x, 0.74, 0.12]} rotation={[0, 0, x > 0 ? -0.18 : 0.18]}>
                <boxGeometry args={[0.2, 0.05, 0.3]} /><M c="#334b5a" r={0.9} />
              </mesh>
            ))}
            <mesh position={[-0.16, 0.44, 0.32]}><boxGeometry args={[0.17, 0.19, 0.03]} /><M c="#334b5a" r={0.92} /></mesh>
            <mesh position={[0.17, 0.52, 0.33]}><boxGeometry args={[0.1, 0.05, 0.02]} /><M c="#9a7f3c" e="#9a7f3c" ei={0.3} r={0.5} m={0.5} /></mesh>
            <mesh position={[0, 0.36, 0.33]}><boxGeometry args={[0.05, 0.98, 0.03]} /><M c="#334b5a" r={0.92} /></mesh>
          </>
        )}
        {who === 'hung' && (
          <>
            <mesh position={[0, 0.38, 0.33]}><boxGeometry args={[0.04, 1.0, 0.03]} /><M c="#6e6350" r={0.85} m={0.3} /></mesh>
            <mesh position={[0, 0.76, 0.3]}><boxGeometry args={[0.4, 0.14, 0.06]} /><M c="#5b5243" r={0.88} /></mesh>
          </>
        )}
        {(who === 'khoa' || who === 'copy') && <mesh position={[0, 0.4, 0.33]}><boxGeometry args={[0.07, 0.9, 0.04]} /><M c={who === 'copy' ? '#0a0d16' : '#9c927c'} r={0.9} /></mesh>}

        {/* tay */}
        {pose === 'point' ? (
          <>
            <Limb p={[-0.47, 0.42, 0]} r={[0, 0, 0.2]} l={0.68} c={cl} />
            <Limb p={[0.5, 0.62, 0.45]} r={[-1.3, 0, -0.2]} l={0.72} c={sk} />
          </>
        ) : pose === 'reach' ? (
          <>
            <Limb p={[-0.5, 0.62, 0.5]} r={[-1.45, 0, 0.15]} l={0.75} c={cl} />
            <Limb p={[0.5, 0.62, 0.5]} r={[-1.45, 0, -0.15]} l={0.75} c={cl} />
          </>
        ) : curl ? (
          <>
            <Limb p={[-0.4, 0.5, 0.3]} r={[-0.9, 0, 0.4]} l={0.6} c={cl} />
            <Limb p={[0.4, 0.5, 0.3]} r={[-0.9, 0, -0.4]} l={0.6} c={cl} />
          </>
        ) : (
          <>
            <Limb p={[-0.47, 0.42, sit ? 0.22 : -sway * 0.25]} r={[sit ? -0.9 : sway * 0.6, 0, 0.16]} l={0.7} c={cl} />
            <Limb p={[0.47, 0.42, sit ? 0.22 : sway * 0.25]} r={[sit ? -0.9 : -sway * 0.6, 0, -0.16]} l={0.7} c={cl} />
          </>
        )}

        {/* cổ + đầu */}
        <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.12, 0.14, 0.18, 10]} /><M c={sk} r={0.7} /></mesh>
        <group position={[0, 1.3, 0]} rotation={[expr === 'dead' ? 0.25 : 0, 0, who === 'khoa' ? 0.06 : 0]}>
          <mesh castShadow><sphereGeometry args={[0.37, 26, 22]} /><M c={sk} r={0.65} e={dark ? '#4d5f85' : undefined} ei={dark ? 0.18 : 0} /></mesh>
          {/* tai */}
          {[-0.36, 0.36].map((x) => (
            <mesh key={x} position={[x, 0, 0]} scale={[0.5, 1, 0.7]}><sphereGeometry args={[0.1, 10, 8]} /><M c={sk} r={0.7} /></mesh>
          ))}
          {/* tóc theo từng người */}
          {who === 'nam' && <mesh position={[0, 0.1, -0.02]} scale={[1.03, 0.82, 1.05]}><sphereGeometry args={[0.37, 20, 16]} /><M c={ha} r={0.9} /></mesh>}
          {who === 'hung' && (
            <>
              <mesh position={[0, 0.11, -0.02]} scale={[1.02, 0.78, 1.04]}><sphereGeometry args={[0.37, 20, 16]} /><M c={ha} r={0.92} /></mesh>
              <mesh position={[0, -0.26, 0.3]} scale={[0.72, 0.3, 0.4]}><sphereGeometry args={[0.2, 12, 10]} /><M c="#2a2129" r={0.95} /></mesh>
            </>
          )}
          {who === 'baove' && (
            <>
              <mesh position={[0, 0.08, -0.02]} scale={[1.03, 0.8, 1.04]}><sphereGeometry args={[0.37, 18, 14]} /><M c={ha} r={0.95} /></mesh>
              <mesh position={[0, 0.3, -0.01]} scale={[1.06, 0.52, 1.08]}><sphereGeometry args={[0.37, 18, 14]} /><M c="#2f4456" r={0.9} /></mesh>
              <mesh position={[0, 0.22, 0.34]} rotation={[0.16, 0, 0]}><boxGeometry args={[0.52, 0.03, 0.26]} /><M c="#27394a" r={0.9} /></mesh>
              <mesh position={[0, 0.34, 0.3]}><boxGeometry args={[0.1, 0.07, 0.03]} /><M c="#9a7f3c" e="#9a7f3c" ei={0.35} r={0.5} m={0.5} /></mesh>
              <mesh position={[0, -0.3, 0.3]} scale={[0.66, 0.26, 0.36]}><sphereGeometry args={[0.2, 12, 10]} /><M c="#b9b4ab" r={0.95} /></mesh>
            </>
          )}
          {who === 'copy' && (
            <>
              <mesh position={[0, 0.09, -0.02]} scale={[1.05, 0.8, 1.06]}><sphereGeometry args={[0.37, 20, 16]} /><M c={ha} r={0.35} /></mesh>
              {[-0.16, 0, 0.17].map((x, i) => (
                <mesh key={i} position={[x, 0.16, 0.3]} rotation={[0.2, 0, i * 0.2 - 0.2]}><boxGeometry args={[0.05, 0.42, 0.03]} /><M c={ha} r={0.3} /></mesh>
              ))}
            </>
          )}
          {who === 'batu' && (
            <>
              <mesh position={[0, 0.12, 0]} scale={[1.04, 0.72, 1.04]}><sphereGeometry args={[0.37, 18, 14]} /><M c={ha} r={0.95} /></mesh>
              <mesh position={[0, 0.16, -0.34]}><sphereGeometry args={[0.17, 14, 12]} /><M c={ha} r={0.95} /></mesh>
            </>
          )}
          {who === 'linh' && (
            <>
              <mesh position={[0, 0.1, -0.01]} scale={[1.06, 0.86, 1.06]}><sphereGeometry args={[0.37, 20, 16]} /><M c={ha} r={0.85} /></mesh>
              <mesh position={[0, -0.38, -0.16]} scale={[0.62, 0.95, 0.42]}><sphereGeometry args={[0.52, 16, 14]} /><M c={ha} r={0.85} /></mesh>
            </>
          )}
          {who === 'ha' && (
            <>
              <mesh position={[0, 0.11, -0.01]} scale={[1.05, 0.88, 1.05]}><sphereGeometry args={[0.37, 20, 16]} /><M c={ha} r={0.85} /></mesh>
              <mesh position={[0, -0.02, -0.4]} rotation={[0.35, 0, 0]} scale={[0.4, 1.1, 0.4]}><capsuleGeometry args={[0.17, 0.42, 6, 12]} /><M c={ha} r={0.85} /></mesh>
            </>
          )}
          {/* mẹ: tóc búi sau gáy — dấu nhận rõ nhất ở khung sau lưng */}
          {who === 'me' && (
            <>
              <mesh position={[0, 0.11, -0.01]} scale={[1.05, 0.84, 1.05]}><sphereGeometry args={[0.37, 20, 16]} /><M c={ha} r={0.9} /></mesh>
              <mesh position={[0, -0.05, -0.37]} scale={[0.95, 0.9, 0.8]}><sphereGeometry args={[0.16, 14, 12]} /><M c={ha} r={0.9} /></mesh>
            </>
          )}
          {/* ba: tóc ngắn hoa râm, chải ngược */}
          {who === 'ba' && (
            <>
              <mesh position={[0, 0.13, -0.02]} scale={[1.03, 0.76, 1.04]}><sphereGeometry args={[0.37, 18, 14]} /><M c={ha} r={0.92} /></mesh>
              <mesh position={[0, 0.02, -0.32]} scale={[0.8, 0.6, 0.5]}><sphereGeometry args={[0.2, 12, 10]} /><M c={ha} r={0.92} /></mesh>
            </>
          )}
          {who === 'khach' && (
            <>
              <mesh position={[0, 0.1, -0.01]} scale={[1.06, 0.86, 1.06]}><sphereGeometry args={[0.37, 20, 16]} /><M c={ha} r={0.85} /></mesh>
              <mesh position={[0, -0.34, -0.14]} scale={[0.58, 0.9, 0.4]}><sphereGeometry args={[0.5, 16, 14]} /><M c={ha} r={0.85} /></mesh>
            </>
          )}
          {who === 'ongchu' && (
            <>
              <mesh position={[0, 0.14, -0.03]} scale={[1.03, 0.7, 1.04]}><sphereGeometry args={[0.37, 18, 14]} /><M c={ha} r={0.95} /></mesh>
              {/* vành mũ phủ bóng lên nửa mặt trên */}
              <mesh position={[0, 0.3, 0.06]} rotation={[0.1, 0, 0]} castShadow><cylinderGeometry args={[0.52, 0.52, 0.035, 20]} /><M c="#413b33" r={0.95} /></mesh>
              <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.3, 0.33, 0.2, 18]} /><M c="#413b33" r={0.95} /></mesh>
            </>
          )}
          {who === 'tung' && (
            <mesh position={[0, 0.13, -0.02]} scale={[1.04, 0.74, 1.04]}><sphereGeometry args={[0.37, 18, 14]} /><M c={ha} r={0.98} /></mesh>
          )}
          {who === 'taixe' && (
            <>
              {/* mũ lưỡi trai: chóp + vành dài đổ bóng kín hai mắt */}
              <mesh position={[0, 0.2, -0.02]} scale={[1.08, 0.78, 1.08]}><sphereGeometry args={[0.37, 18, 14]} /><M c="#1d2430" r={0.95} /></mesh>
              <mesh position={[0, 0.17, 0.26]} rotation={[0.22, 0, 0]} castShadow><boxGeometry args={[0.62, 0.04, 0.42]} /><M c="#161c26" r={0.95} /></mesh>
              <mesh position={[0, 0.03, 0.3]}><boxGeometry args={[0.66, 0.22, 0.12]} /><M c="#05070b" r={1} /></mesh>
            </>
          )}
          {who === 'khoa' && (
            <>
              <mesh position={[0, 0.11, -0.02]} scale={[1.06, 0.84, 1.06]}><sphereGeometry args={[0.37, 18, 14]} /><M c={ha} r={0.95} /></mesh>
              {[-0.2, 0.05, 0.24].map((x, i) => (
                <mesh key={i} position={[x, 0.33, 0.04]} rotation={[0.3, 0, 0.5 - i * 0.4]}><boxGeometry args={[0.07, 0.2, 0.05]} /><M c={ha} r={0.95} /></mesh>
              ))}
            </>
          )}
          {/* mắt */}
          {[-0.145, 0.145].map((x) => (
            <group key={x} position={[x, 0.04, 0.32]}>
              {dark ? (
                <>
                  <mesh scale={[0.075, 0.085 * eyeOpen, 0.04]}><sphereGeometry args={[1, 12, 10]} /><M c="#05070c" /></mesh>
                  {glow && <mesh position={[0, 0, 0.03]} scale={0.028}><sphereGeometry args={[1, 10, 8]} /><M c="#fff2cf" e="#fff2cf" ei={1.8} /></mesh>}
                </>
              ) : (
                <>
                  <mesh scale={[0.082, 0.092 * eyeOpen, 0.045]}><sphereGeometry args={[1, 14, 12]} /><M c="#f3efe6" r={0.3} /></mesh>
                  <mesh position={[0, 0, 0.035]} scale={[0.042, 0.048 * Math.min(1, eyeOpen), 0.03]}><sphereGeometry args={[1, 12, 10]} /><M c="#17131a" /></mesh>
                </>
              )}
              {/* quầng mắt cho Khoa và bản sao */}
              {(who === 'khoa' || dark) && <mesh position={[0, -0.085, 0.01]} scale={[0.09, 0.035, 0.03]}><sphereGeometry args={[1, 10, 8]} /><M c="#6b5f6e" o={0.75} /></mesh>}
            </group>
          ))}
          {/* lông mày */}
          {[-0.145, 0.145].map((x, i) => (
            <mesh key={x} position={[x, 0.17, 0.33]} rotation={[0, 0, (i === 0 ? 1 : -1) * brow]} scale={[0.11, 0.022, 0.02]}>
              <boxGeometry args={[1, 1, 1]} /><M c={ha} />
            </mesh>
          ))}
          {/* mũi + miệng */}
          <mesh position={[0, -0.04, 0.36]} scale={[0.05, 0.06, 0.05]}><sphereGeometry args={[1, 10, 8]} /><M c={sk} r={0.7} /></mesh>
          <mesh position={[0, -0.19, 0.33]} rotation={[0, 0, expr === 'smirk' ? 0.22 : 0]} scale={[mouthW, mouthH, 0.03]}>
            <sphereGeometry args={[1, 14, 12]} /><M c={dark ? '#0a0c12' : '#6d3b3b'} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
