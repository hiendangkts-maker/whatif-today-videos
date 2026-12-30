# Danh mục cảnh & cách viết shots.json

## Cấu trúc 1 shot
```json
{"b": "b05", "w": 6, "scene": "face", "who": "long", "expr": "whistle", "cam": "a",
 "tag": "BẤT NGỜ!", "tagColor": "red", "flash": true, "sfx": "boom", "sfxAt": 0, "sfxVol": 0.4}
```
| Trường | Ý nghĩa |
|---|---|
| `b` | key của beat trong script.json |
| `w` | shot bắt đầu ở chữ thứ `w` của beat (đếm từ 0). Shot đầu tiên của video luôn bắt đầu 0s |
| `scene` | tên cảnh 3D (bảng dưới) |
| `tag`, `tagColor` | pill chương; `tagColor`: (trống)/`red`/`green` |
| `hud` | `{"label":"TỐC ĐỘ","value":50,"from":0,"unit":"km/h"}`; `hudColor`: `red`; `hudTop`: vị trí y (mặc định 360) |
| `bubble` | câu thoại |
| `onomato` | chữ tượng thanh to giữa khung |
| `big` | chữ/con số rất to |
| `flash` | chớp trắng đầu shot |
| `sfx`, `sfxAt`, `sfxVol` | `whoosh`/`skid`/`splat`/`click`/`boom` (file trong `sfx/`), lệch giây, âm lượng |

## 13 cảnh có sẵn (`src/scenes3d.tsx`)
| scene | Tham số | Dùng cho |
|---|---|---|
| `face` | `who`: `long`/`tuan`; `expr`: `smirk` `talk` `laugh` `sweat` `calm` `whistle` `give` `shock`; `cam`: `a` thẳng, `b` chéo trái, `c` chéo phải, `d` cận + rung | nhân vật nói/phản ứng |
| `buckle` | `state`: `loose` / `click` | khoá dây an toàn |
| `belt` | — | dây đai vắt qua người |
| `dash` | `state`: `place` (đặt đạo cụ) / `slide` (trượt về trước) | táp-lô với 2 quả trứng |
| `egg` | `which`: `band` / `free` / `wiggle`; `cam`: `a`/`b` | macro đạo cụ |
| `street` | `state`: `drive` / `stop` | xe chạy trên phố |
| `top` | — | nhìn từ trên: xe máy tạt ngang |
| `wheel` | — | bánh xe phanh gấp |
| `fly` | — | đạo cụ bay về phía kính |
| `splat` | — | trứng vỡ (đi kèm `flash`, `onomato`) |
| `reveal` | `state`: `egg` / `human`; `cam`: `a`/`b` | "quả trứng đó là bạn" |
| `xray` | `state`: `car` / `body` | X-quang: xe dừng, người vẫn lao |
| `building` | — | so sánh độ cao rơi (đi với `hud` + `hudTop: 1040`) |

Nhân vật/đạo cụ/xe nằm trong `src/models.tsx` (`Character`, `Egg`, `Car`, `City`, `Dummy`).
Muốn chủ đề khác (động đất, rơi thang máy, uống không đủ nước…) → thêm cảnh mới, xem `add-scene.md`.

## Mẹo
- 1 beat dài 8–12 chữ → 2 shot (`w: 0` và `w: 4–6`).
- Shot < 0,6s sẽ bị cảnh báo; đừng cắt quá dày.
- Không lặp cùng scene + cùng cam ở 2 shot liền nhau.
- Mỗi 4–5 shot nên có một "điểm nhấn" (flash/onomato/HUD đổi số).
