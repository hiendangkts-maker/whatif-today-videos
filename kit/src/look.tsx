// Bộ nhận diện hình ảnh cho dòng truyện ma "What If Today".
// Mọi cảnh truyện ma nên lấy ánh sáng, màu và vật liệu từ đây, không tự chọn mã màu riêng:
// 99% người xem là người lạ, cái họ nhận ra ở tập thứ hai chính là cái nhìn quen mắt này.
import React from 'react';
import {useCurrentFrame, random} from 'remotion';
import {Lights, M} from './models';

// ---------- bảng màu: một đêm duy nhất cho cả series ----------
export const MA = {
  dem: '#070a10',        // nền đêm, dùng cho mọi cảnh ngoài trời và hành lang
  trong: '#0a0b10',      // nền trong nhà, nhỉnh hơn một chút cho đỡ bệt
  troi: '#121a2a',       // trời đêm thành phố, dùng khi có khoảng trống phía trên
  bong: '#1b2334',       // màu bóng đổ / vùng tối thứ hai
  am: '#ffcf8a',         // ÁNH SÁNG ẤM — dấu hiệu nhận diện, chỉ một nguồn mỗi cảnh
  am_dam: '#c8884a',     // ánh ấm đã yếu đi, cho vùng xa nguồn
  be: '#4b4a46',         // bê tông
  be_mon: '#3a3936',     // bê tông cũ, ẩm
  son: '#5c5348',        // tường sơn tróc
  thep: '#6d7076',       // thép, khung, bản lề
  giay: '#d8cdb4',       // giấy, vé, sổ
  muc: '#1a1814',        // mực, chữ viết tay
  do: '#8e2b22',         // đỏ sẫm — chỉ dùng cho chi tiết "sai luật"
};

// ---------- ánh sáng: bốn kiểu, không tự chế thêm ----------
type Kieu = 'ngoai' | 'trong' | 'hanhlang' | 'bong';
// bong={false}: tắt bóng của đèn định hướng. Dùng cho cảnh cận, nơi bản đồ bóng
// 23 mm/điểm thô hơn cả vật được quay nên chỉ sinh rỗ bóng nhấp nháy.
export const Dem: React.FC<{kieu?: Kieu; manh?: number; xa?: number; bong?: boolean}> = ({kieu = 'ngoai', manh = 1, xa = 1, bong = true}) => {
  const p = {
    // ngoài trời đêm: trời hắt xuống xanh lạnh, không có mặt trời
    ngoai: {bg: MA.dem, sky: '#243049', ground: '#0c0e14', sun: [4, 10, 6] as [number, number, number], i: 0.5, fog: [7, 34] as [number, number]},
    // trong nhà: tối hơn, sương gần hơn cho cảm giác bí
    trong: {bg: MA.trong, sky: '#1d2435', ground: '#0a0b10', sun: [2, 6, 4] as [number, number, number], i: 0.35, fog: [3, 16] as [number, number]},
    // hành lang, lối đi: sương rất gần, hút hết chiều sâu
    hanhlang: {bg: '#080a0f', sky: '#1a2132', ground: '#080a0f', sun: [1, 7, 3] as [number, number, number], i: 0.28, fog: [2.5, 13] as [number, number]},
    // cảnh chỉ có bóng đèn làm nguồn: gần như không có ánh nền
    bong: {bg: '#05070b', sky: '#141a28', ground: '#05070b', sun: [0, 5, 2] as [number, number, number], i: 0.16, fog: [2, 11] as [number, number]},
  }[kieu];
  return <Lights bg={p.bg} sky={p.sky} ground={p.ground} sun={p.sun} intensity={p.i * manh} fog={[p.fog[0] * xa, p.fog[1] * xa]} bong={bong} />;
};

// ---------- nguồn sáng ấm: dấu hiệu nhận diện của series ----------
// Mỗi cảnh ĐÚNG MỘT cái. Nhiều hơn là mất chất.
export const Am: React.FC<{pos: [number, number, number]; manh?: number; xa?: number; nhay?: number; mau?: string; bong?: boolean}> =
({pos, manh = 9, xa = 5, nhay = 0, mau = MA.am, bong = true}) => {
  const f = useCurrentFrame();
  const n = nhay ? 1 - nhay * (random(`nhay${Math.floor(f / 2)}`) > 0.82 ? 0.75 : 0) : 1;
  return <pointLight position={pos} color={mau} intensity={manh * n} distance={xa} decay={2} castShadow={bong} />;
};

// ---------- bụi trong luồng sáng: rẻ, nhưng là thứ làm khung hình "có không khí" ----------
export const Bui: React.FC<{n?: number; tam?: [number, number, number]; r?: number; mau?: string}> =
({n = 42, tam = [0, 1.4, 0], r = 1.1, mau = MA.am}) => {
  const f = useCurrentFrame();
  return (
    <group position={tam}>
      {Array.from({length: n}, (_, i) => {
        const x = (random(`bx${i}`) - 0.5) * r * 2;
        const z = (random(`bz${i}`) - 0.5) * r * 2;
        const y = ((random(`by${i}`) + f / (560 + random(`bv${i}`) * 400)) % 1 - 0.5) * r * 1.6;
        const s = 0.004 + random(`bs${i}`) * 0.006;
        return (
          <mesh key={i} position={[x, y, z]} scale={s}>
            <sphereGeometry args={[1, 5, 4]} />
            <M c={mau} e={mau} ei={2.4} o={0.28 + random(`bo${i}`) * 0.3} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- vật liệu dùng chung ----------
// bê tông: để hơi bóng, ánh đèn ấm hắt được trên mặt sàn mới ra đêm
export const Be = ({mon, uot}: {mon?: boolean; uot?: boolean}) =>
  <M c={mon ? MA.be_mon : MA.be} r={uot ? 0.5 : 0.8} m={uot ? 0.18 : 0.06} />;
export const Son = () => <M c={MA.son} r={0.88} />;
export const Thep = ({sang}: {sang?: boolean}) => <M c={MA.thep} r={sang ? 0.32 : 0.6} m={0.65} />;
export const Giay = ({cu}: {cu?: boolean}) => <M c={cu ? '#c4b899' : MA.giay} r={0.95} />;
export const Muc = () => <M c={MA.muc} r={0.9} />;

// ---------- chữ số khắc/in trên vật thể: dùng cho vé, công tơ, biển số ----------
// Vẽ bằng khối hộp nhỏ theo lưới 3x5 nên không cần font trong cảnh 3D.
const SO: Record<string, string> = {
  '0': '111101101101111', '1': '010010010010010', '2': '111001111100111', '3': '111001111001111',
  '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001',
  '8': '111101111101111', '9': '111101111001111', '-': '000000111000000', ' ': '000000000000000',
};
export const So: React.FC<{t: string; pos: [number, number, number]; rot?: [number, number, number]; h?: number; mau?: string; sang?: number}> =
({t, pos, rot = [0, 0, 0], h = 0.08, mau = MA.muc, sang = 0}) => {
  const u = h / 5;             // cạnh một ô vuông
  const w = u * 4;             // bề ngang một ký tự kể cả khoảng cách
  return (
    <group position={pos} rotation={rot}>
      {t.split('').map((ch, i) => {
        const bits = SO[ch] ?? SO[' '];
        return bits.split('').map((b, k) => b === '1' && (
          <mesh key={`${i}-${k}`} position={[i * w - (t.length - 1) * w / 2 + (k % 3) * u - u, (4 - Math.floor(k / 3)) * u - h / 2, 0]}>
            <boxGeometry args={[u * 0.94, u * 0.94, u * 0.5]} />
            <M c={mau} e={sang ? mau : '#000'} ei={sang} r={0.7} />
          </mesh>
        ));
      })}
    </group>
  );
};
