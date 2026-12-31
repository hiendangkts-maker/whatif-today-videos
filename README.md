# What-if 3D Kit — dựng video "What if" dọc 9:16 bằng three.js

Bộ kit đóng gói đúng cách đã làm video **"What if: không thắt dây an toàn"** (43s, 29 shot, 3D).
Bạn chỉ cần viết **kịch bản** (`script.json`) và **danh sách shot** (`shots.json`) → 1 lệnh ra video hoàn chỉnh
có giọng đọc AI, phụ đề karaoke, nhạc nền tự né giọng, tiếng whoosh mỗi lần cắt, hiệu ứng âm thanh.

## 1. Cài đặt (một lần)

| Cần | Ghi chú |
|---|---|
| Node.js 18+ | https://nodejs.org |
| Python 3.10+ | tick "Add to PATH" khi cài trên Windows |
| ffmpeg | Windows: `winget install Gyan.FFmpeg` (mở lại terminal sau khi cài) |

```bash
git clone https://github.com/hiendangkts-maker/whatif-today-videos.git
cd whatif-today-videos/kit  # mọi lệnh bên dưới chạy trong thư mục kit/
npm ci                      # Remotion + three.js (~300 MB)
pip install edge-tts numpy  # giọng đọc + nhạc/kiểm tra khung hình
```
Lần render đầu Remotion tự tải Chrome headless (cần mạng).

### Chạy thử 5 giây đầu của dự án mẫu

Giọng đọc của `that-day-an-toan` có sẵn trong kho nên không cần chạy `tts`:

```bash
python scripts/make_video.py projects/that-day-an-toan --steps timing
npx remotion render src/index.ts whatif projects/that-day-an-toan/out/silent.mp4 --frames=0-149 --concurrency=1 --gl=swangle
python scripts/make_video.py projects/that-day-an-toan --steps check,music,mix,mux
# → projects/that-day-an-toan/out/that-day-an-toan.mp4 (5 giây, có tiếng)
```

Bước `timing` ghi đè `src/timeline.json`. Muốn trả về như cũ: `git checkout src/timeline.json`.

## 2. Làm 1 video mới

```bash
# 1) Copy dự án mẫu
cp -r projects/that-day-an-toan projects/ten-video-moi      # Windows: xcopy /E /I projects\that-day-an-toan projects\ten-video-moi
#    xoá thư mục voice/ và out/ trong bản copy (nếu có)

# 2) Sửa projects/ten-video-moi/script.json  (lời đọc, mỗi beat 1 câu ngắn)
# 3) Sửa projects/ten-video-moi/shots.json   (cảnh 3D + chữ trên màn hình cho từng shot)

# 4) Tạo giọng + timing + ảnh xem trước từng shot (nhanh, ~1 phút)
python scripts/make_video.py projects/ten-video-moi --steps tts,timing,stills
#    → mở out/sheet.png xem 29 khung hình đại diện; sửa shots.json nếu cần rồi chạy lại "timing,stills"

# 5) Render + kiểm tra khung hình + nhạc + ghép tiếng
python scripts/make_video.py projects/ten-video-moi --steps render,check,music,mix,mux
#    → projects/ten-video-moi/out/ten-video-moi.mp4
```

Xem trực tiếp, tua từng khung hình: `npm run studio` (dùng timeline của dự án chạy `timing` gần nhất).

## 3. Các bước của `make_video.py`

| Bước | Làm gì | File ra |
|---|---|---|
| `tts` | Edge TTS đọc từng beat + lấy thời điểm từng chữ | `voice/b01.mp3`, `b01.words.json` |
| `timing` | Xếp beat nối nhau, đặt điểm cắt shot đúng chữ | `src/timeline.json` |
| `stills` | 1 ảnh/shot ghép thành bảng xem nhanh | `out/sheet.png` |
| `render` | Render 1080×1920 30fps, **concurrency 1** | `out/silent.mp4` |
| `check` | Tìm khung hình hỏng (trắng/lặp ô/nháy 1 frame) | in ra số frame lỗi |
| `music` | Nhạc nền tự tổng hợp (không bản quyền) | `out/music.wav` |
| `mix` | Giọng chuẩn hoá + whoosh + SFX + nhạc né giọng | `out/mix.wav` |
| `mux` | Ghép H.264/AAC, faststart | `out/<tên>.mp4` |

**Dùng giọng của chính bạn:** thu từng beat thành `voice/b01.mp3`… rồi vẫn cần file `bXX.words.json`
(thời điểm từng chữ). Cách dễ nhất: chạy `tts` một lần để có `.words.json`, đọc theo đúng nhịp đó, hoặc
dùng Whisper để lấy mốc chữ. Muốn nhạc của bạn: đặt `music.wav` trong thư mục dự án.

## 4. Cấu hình `project.json`

```json
{"voice": "vi-VN-NamMinhNeural", "rate": "+15%", "gap": 0.1, "tail": 1.0,
 "music_bpm": 124, "music_volume": 0.2, "gl": "swangle"}
```
- `voice`: `vi-VN-NamMinhNeural` (nam) / `vi-VN-HoaiMyNeural` (nữ). `rate` +10…+20% cho nhịp nhanh.
- `gl`: `swangle` = WebGL phần mềm (chắc chắn chạy). Máy có card đồ hoạ: thử `"angle"` cho nhanh hơn,
  nhưng **luôn chạy bước `check`** sau render.
- `concurrency`: mặc định 1. Đừng tăng — render song song từng tạo ra hàng trăm khung hình hỏng (giật).

## 5. Tài liệu

- `docs/style-guide.md` — các kỹ thuật dựng hình đã học (nhịp cắt, camera, HUD, phụ đề, âm thanh).
- `docs/shot-recipes.md` — danh mục 13 cảnh 3D có sẵn, tham số, lớp chữ, khung kịch bản What-if.
- `docs/add-scene.md` — cách tự thêm cảnh 3D mới.
- `SKILL.md` — đưa vào Claude (thư mục `.claude/skills/whatif-3d/`) để Claude làm video theo đúng quy trình.

## 6. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Video giật, có khung trắng/đen/lặp ô | Render lại với concurrency 1 + `gl: swangle`; chạy `check` |
| `CERTIFICATE_VERIFY_FAILED` khi tts | Mạng công ty có proxy: đặt biến `SSL_CERT_FILE` = file CA của proxy |
| Shot quá ngắn (cảnh báo khi `timing`) | Đổi `w` của shot sang chữ sau, hoặc thêm `"gap"` cho beat |
| `Unknown scene "xyz"` | Tên cảnh sai — xem `docs/shot-recipes.md` |
| Không tải được Chrome | Đặt `REMOTION_BROWSER` = đường dẫn chrome.exe |

**Lưu ý khi đăng:** giọng đọc là AI → bật nhãn "Nội dung do AI tạo" trên TikTok/YouTube.

## 7. Font và âm thanh

- Font Be Vietnam Pro (4 file `kit/public/bvp-*.woff2`) lấy từ Google Fonts, giấy phép SIL OFL 1.1: `kit/public/OFL.txt`.
- `kit/sfx/` có `boom`, `click`, `skid`, `splat`, `whoosh`. Còn thiếu `bell`, `chime`, `creak`, `engine`, `heart`, `knock`, `wind`:
  dự án nào dùng các tiếng này sẽ lỗi ở bước `mix` cho đến khi thêm file `.wav` cùng tên vào `kit/sfx/`.
