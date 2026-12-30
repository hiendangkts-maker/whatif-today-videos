# Thêm cảnh 3D mới

1. Mở `src/scenes3d.tsx`, viết component nhận `{shot, dur}`:
```tsx
const Quake: React.FC<{shot: any; dur: number}> = ({shot, dur}) => {
  const f = useCurrentFrame();                       // frame trong shot (bắt đầu từ 0)
  return (
    <W>
      <CamRig from={[4, 2, 6]} to={[2, 1.5, 4]} look={[0, 1, 0]} dur={dur} k={1.4} />  {/* camera trượt */}
      <Lights />
      <mesh position={[Math.sin(f * 2) * 0.1, 1, 0]}><boxGeometry args={[1, 2, 1]} /><M c="#f2c14e" /></mesh>
    </W>
  );
};
```
2. Thêm vào `SCENES`: `{..., quake: Quake}`.
3. Dùng trong shots.json: `"scene": "quake"`; chạy `--steps timing,stills` xem ảnh.

Quy tắc:
- Mọi chuyển động tính từ `f` (frame), **không** dùng `Date.now()`/`Math.random()` (dùng `random('seed')` của Remotion).
- Không tạo `<ThreeCanvas>` mới trong cảnh.
- Dọc 9:16 + fov 35°: nếu vật bị cắt mép, tăng `k` của `CamRig` (1.3–2.0).
- Màu sáng chói (trắng, vàng) nên dùng `M ... e=<màu> ei=0.3` (emissive) để không xám.
