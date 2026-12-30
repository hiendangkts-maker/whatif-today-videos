# Video này được lắp từ 6 thành phần — sửa cái nào, ở đâu

Thư mục gốc: `/home/user/whatif-3d`. Dự án truyện ma bản đầy đủ: `projects/phong-so-7-full/`.

```
whatif-3d/
├── projects/phong-so-7-full/      ← 1. NỘI DUNG (sửa nhiều nhất)
│   ├── project.json                  giọng đọc, tốc độ, nhịp nghỉ, âm lượng nhạc
│   ├── script.json                   73 câu lời bình  ← sửa lời ở đây
│   ├── shots.json                    89 shot: câu nào dùng cảnh nào, chữ gì  ← sửa hình ở đây
│   ├── music.wav                     nhạc nền riêng của dự án
│   ├── voice/*.mp3 + *.words.json    giọng đọc đã tạo + mốc thời gian từng chữ
│   ├── timeline.json                 (máy tự sinh — đừng sửa tay)
│   └── out/                          sheet.png, silent.mp4, mix.wav, phong-so-7-full.mp4
├── src/
│   ├── chars_horror.tsx           ← 2. NHÂN VẬT (Nam, bà Tư, Linh, Khoa, bản sao)
│   ├── scenes_horror.tsx          ← 3. BỐI CẢNH 3D (16 cảnh) + ánh sáng + góc máy
│   ├── ui.tsx                     ← 4. CHỮ TRÊN MÀN HÌNH (phụ đề, nhãn, bong bóng, mắt thần…)
│   ├── Main.tsx                      khung dựng: canvas 3D + lớp overlay (ít khi sửa)
│   └── models.tsx                    CamRig / Lights / vật liệu M (dùng chung, ít khi sửa)
├── sfx/*.wav                      ← 5. ÂM THANH rời (knock, creak, heart, wind, boom…)
└── scripts/make_video.py          ← 6. DÂY CHUYỀN: tts → timing → stills → render → check → mix → mux
```

---

## 1. Nội dung — `projects/phong-so-7-full/`

### `project.json` — chỉnh tổng thể
```json
{ "voice": "vi-VN-NamMinhNeural",   // đổi "vi-VN-HoaiMyNeural" nếu muốn giọng nữ
  "rate": "-2%",                    // tốc độ đọc: "-10%" chậm hơn, "+10%" nhanh hơn
  "gap": 0.2,                       // khoảng nghỉ mặc định giữa hai câu (giây)
  "tail": 1.8,                      // để hình chạy thêm bao lâu sau câu cuối
  "music_volume": 0.2,              // 0 = tắt nhạc nền
  "whoosh_volume": 0.12 }           // tiếng "vút" mỗi lần cắt cảnh; 0 = tắt
```
Đổi `voice`/`rate` ⇒ phải **xoá thư mục `voice/`** rồi chạy lại từ bước `tts`.

### `script.json` — lời kể
Mỗi phần tử là một câu:
```json
{"key": "b48", "voice": "Ngoài hành lang là tôi.", "gap": 0.7}
```
- `key` là mã câu, `shots.json` trỏ vào mã này — **đổi lời thì giữ nguyên key**, đừng đổi tên.
- `gap` riêng cho câu đó (giây im lặng sau câu) — đây là chỗ tạo "khoảng lặng rợn người".
- Sửa một câu ⇒ xoá `voice/b48.mp3` và `voice/b48.words.json`, chạy lại `tts,timing` (các câu khác được giữ, không đọc lại).

### `shots.json` — câu nào ra hình gì
Mỗi phần tử là một shot:
```json
{"b": "b48", "w": 0, "scene": "peep", "state": "self", "peep": true,
 "flash": true, "tag": "NGOÀI HÀNH LANG", "tagColor": "red",
 "sfx": "boom", "sfxVol": 0.45, "vig": 0.5}
```
| Trường | Nghĩa |
|---|---|
| `b` | thuộc câu nào (key trong script.json) |
| `w` | cắt vào **chữ thứ mấy** của câu đó (0 = ngay đầu câu). Một câu có thể có 2–3 shot bằng cách cho `w` khác nhau |
| `scene` | tên bối cảnh (bảng ở mục 3) |
| `tag`, `tagColor` | nhãn nhỏ góc trên; màu `red`/`green`/bỏ trống = vàng |
| `big` | chữ lớn giữa màn hình |
| `bubble` | bong bóng thoại |
| `onomato` | chữ tượng thanh kiểu comic ("CỐC. CỐC. CỐC.") |
| `hud`, `hudTop` | thẻ số đếm (`{"label","value","from","unit"}`) |
| `flash` | loé trắng một nhịp |
| `vig` | tối bốn góc, 0–1 (0.5 đang dùng cho cả phim) |
| `peep` | bật khung tròn mắt thần |
| `sfx`, `sfxAt`, `sfxVol` | tên file trong `sfx/`, lệch bao nhiêu giây, to nhỏ |

**Độ dài mỗi shot không khai báo** — nó tự bằng khoảng cách tới shot kế tiếp. Muốn một cảnh nán lại lâu hơn: cho shot sau nó `w` lớn hơn, hoặc tăng `gap` của câu.

---

## 2. Nhân vật — `src/chars_horror.tsx`

Một component `<Person>` dựng ra cả 5 người; khác nhau ở 5 bảng màu đầu file:
```tsx
const SKIN  = {nam:'#e0b188', batu:'#cfa988', linh:'#edc8a2', khoa:'#bda99c', copy:'#c6d2e4'};
const CLOTH = {nam:'#36476b', batu:'#5d4a38', linh:'#a85f78', khoa:'#c6bda6', copy:'#2d3b5e'};
const PANTS = {...}; const HAIR = {...}; const SIZE = {nam:1, batu:0.88, ...};
```
- **Đổi màu áo / da / tóc / chiều cao**: sửa đúng ô trong 5 bảng này.
- **Kiểu tóc**: khối `{who === 'linh' && ...}` trong phần "tóc theo từng người" (Linh có mảng tóc dài, bà Tư có búi, Khoa có tóc dựng, bản sao có lọn tóc bết rủ xuống mặt).
- **Biểu cảm**: `expr` = `calm | tired | scared | shock | smirk | dead | sad`, điều khiển ba biến `eyeOpen`, `brow`, `mouthW/mouthH`.
- **Tư thế**: `pose` = `stand | sit | walk | point | curl | reach`.
- **Thêm nhân vật mới**: thêm tên vào `type Who` và 5 bảng màu, rồi dùng `who:"tên"` trong scene.

---

## 3. Bối cảnh 3D — `src/scenes_horror.tsx`

| `scene` | Cảnh | Tham số riêng |
|---|---|---|
| `alley` | hẻm trọ | `time:"night"`, `who`, `pose`, `expr` |
| `landlady` | sảnh, bà Tư sau quầy | `bexpr`, `bpose` (bà Tư), `who2`+`expr`+`pose` (người đối diện) |
| `hall` | hành lang đêm | `flick`, `who`, `z` (xa/gần), `glow` |
| `door7` | cửa phòng số 7 | `state:"knock"` (cửa rung 3 nhịp), `flick`, `open` |
| `peep` | nhìn qua mắt thần | `state`: `empty` / `self` (bản sao tiến lại) / `late` |
| `roomdark` | trong phòng trọ | `who`, `pose`, `expr`, `flick` |
| `closet` | tủ quần áo lùa | `state`: `shut` / `open`; `mirror:true` hiện cái gương nhỏ |
| `mirror` | gương cuối giường | `lag:true` (ảnh trong gương lệch nhịp), `mexpr` |
| `diary` | cuốn sổ cận cảnh | `state`: `mid` / `last`; `pen:false` |
| `flashback` | hồi tưởng Khoa, tông xanh | `expr`, `pose` |
| `clockw` | đồng hồ treo tường | `min`, `hour` |
| `rainwin` | cửa sổ mưa | `shade:true` (bóng người in trên kính) |
| `selfout` | bản sao đứng ngoài cửa | `expr`, `shake:true` |
| `endhall` | hành lang lúc kết | `still:true` (cửa không khép), `who` |
| `packing` | gói đồ rời đi | `expr`, `pose` |

Trong mỗi cảnh có 3 thứ hay phải chỉnh:
```tsx
<Lights bg="#05070e" sky="#38405e" intensity={0.1} fog={[6, 30]} />   // tối/sáng, dày sương
<CamRig fov={50} k={1.25} from={[0.4,0.2,4.2]} to={[0,0,2.2]} look={[0,-0.4,-12]} dur={dur} />
<pointLight position={[...]} color="#ffd9a0" intensity={26} distance={13} />
```
- `CamRig`: máy quay đi từ `from` tới `to`, luôn nhìn vào `look`; `fov` lớn = thấy rộng hơn (cảnh bị cắt thì tăng fov hoặc lùi `from` ra xa); `shake` = rung.
- Hiệu ứng **đèn nhấp nháy** là hàm `flick()` đầu file — đổi ngưỡng `0.86` để nhấp nháy nhiều/ít hơn.
- Bụi bay: component `<Dust n={...}>`.

---

## 4. Chữ trên màn hình — `src/ui.tsx`

| Thành phần | Chỉnh gì |
|---|---|
| `Subtitles` | phụ đề karaoke: gom **tối đa 4 chữ** một cụm (`cur.length >= 4`), tách cụm khi im > `0.18` giây; vị trí `top: 1400`, `right: 170` (chừa chỗ cho nút TikTok); cỡ chữ `fontSize: 64`; chữ đang đọc tô vàng `C.yellow` |
| `Tag` | nhãn nhỏ góc trên |
| `BigText` / `Onomato` / `Bubble` | chữ lớn / chữ tượng thanh / bong bóng thoại |
| `Peephole` | khung tròn mắt thần — bán kính `r = 470` |
| `Vignette` | tối bốn góc |
| `Flash` | loé trắng |
| `C` | bảng màu chung (vàng, đỏ, xanh…) |

---

## 5. Âm thanh

- `sfx/*.wav`: `knock` (gõ cửa 3 nhịp), `creak` (kẽo kẹt), `heart` (nhịp tim), `wind` (gió), `boom`, `click`, `whoosh` (tiếng cắt cảnh). Thay file cùng tên là xong, hoặc bỏ file mới vào rồi gọi `"sfx": "tên-file"` trong shot.
- `projects/<dự án>/music.wav`: nhạc nền. Có file này thì dây chuyền dùng nó và **bỏ qua bước `music`**; xoá đi thì nó tự tổng hợp nhạc vui mặc định (không hợp truyện ma).
- Trộn tiếng ở `step_mix` trong `scripts/make_video.py`: giọng đọc chuẩn hoá `-15 LUFS`, nhạc bị **sidechain** (tự nhỏ xuống khi có giọng), cuối cùng `alimiter`. Muốn nhạc không né giọng thì bỏ `sidechaincompress`.

---

## 6. Dây chuyền — `scripts/make_video.py`

```bash
cd /home/user/whatif-3d
python3 scripts/make_video.py projects/phong-so-7-full --steps <các bước>
```
| Bước | Làm gì | Mất bao lâu |
|---|---|---|
| `tts` | gọi Edge TTS đọc từng câu → `voice/*.mp3` + mốc từng chữ | ~8 phút / 73 câu (có retry vì dịch vụ hay rớt) |
| `timing` | xếp câu nối nhau, gắn shot vào đúng chữ → `src/timeline.json` | vài giây |
| `stills` | render 1 ảnh tĩnh cho mỗi shot → `out/sheet.png` để soát bố cục | ~8 phút / 89 shot |
| `render` | render toàn bộ video không tiếng → `out/silent.mp4` | **~12 phút cho mỗi phút video** (4 phút 24 ⇒ ~55 phút) |
| `check` | dò frame hỏng | ~1 phút |
| `mix` | trộn giọng + SFX + nhạc → `out/mix.wav` | ~1 phút |
| `mux` | ghép hình + tiếng → mp4 cuối | ~1 phút |

Mẹo chạy nhanh khi sửa vặt:
- Chỉ xem lại vài shot: `node scripts/some.mjs projects/phong-so-7-full/out/pv 12,13,48` rồi `python3 -I scripts/tile.py projects/phong-so-7-full/out/pv xem.png`.
- Chỉ đổi lời/âm lượng mà **không đổi hình**: chạy `tts,timing,mix,mux` — khỏi render lại (nhưng nếu độ dài câu đổi thì timeline lệch, phải render lại).
- Sửa cảnh 3D hoặc chữ ⇒ bắt buộc `render` lại.
- `check` hay báo "suspicious" hàng trăm frame ở phim này — đó là **báo nhầm** do đèn cố tình nhấp nháy, không phải frame hỏng. Cứ trích vài frame ra xem là biết.

---

## Bảng tra nhanh: muốn sửa gì → mở file nào

| Muốn | Sửa | Chạy lại |
|---|---|---|
| Đổi lời kể | `script.json` (xoá mp3 của câu đó) | `tts,timing,render,mix,mux` |
| Đổi giọng / tốc độ đọc | `project.json` + xoá cả `voice/` | `tts,timing,render,mix,mux` |
| Kéo dài khoảng lặng cho rợn | `gap` trong `script.json` | `timing,render,mix,mux` |
| Đổi cảnh cho một câu | `shots.json` (`scene`, các tham số) | `timing,stills,render,mix,mux` |
| Đổi chữ lớn / nhãn / bong bóng | `shots.json` (`big`, `tag`, `bubble`) | `render,mux` |
| Đổi màu áo, tóc, chiều cao nhân vật | `src/chars_horror.tsx` | `render,mux` |
| Cảnh bị tối quá / sáng quá | `Lights` + `pointLight` trong `src/scenes_horror.tsx` | `stills` để soát → `render` |
| Chủ thể bị cắt mất | `CamRig` (`fov`, `from`, `look`) trong cảnh đó | `stills` → `render` |
| Phụ đề to/nhỏ, cao/thấp | `Subtitles` trong `src/ui.tsx` | `render,mux` |
| Nhạc to/nhỏ, tắt tiếng cắt cảnh | `music_volume`, `whoosh_volume` | `mix,mux` |
| Thêm tiếng động mới | bỏ wav vào `sfx/`, gọi `"sfx":"tên"` | `mix,mux` |
