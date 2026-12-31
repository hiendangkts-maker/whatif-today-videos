---
name: whatif-3d
description: Dựng video dọc 9:16 "What if" bằng Remotion + three.js từ kịch bản tiếng Việt: giọng AI Edge TTS, phụ đề karaoke, cắt cảnh 1,5s theo lời, HUD số liệu, SFX, nhạc né giọng. Dùng khi người dùng muốn làm video What-if / giải thích khoa học đời sống dạng 3D theo kit whatif-3d-kit.
---

# What-if 3D video

Kit ở thư mục gốc chứa `scripts/make_video.py`. Đọc `docs/style-guide.md` và `docs/shot-recipes.md` trước khi viết.

## Quy trình
1. **Kịch bản** — viết `projects/<slug>/script.json`: 14–18 beat, mỗi beat 1 câu 6–14 chữ, tiếng Việt nói tự nhiên.
   Theo khung: 2 nhân vật đối lập → đạo cụ so sánh → sự cố → đạo cụ phản ứng → reveal "đó là bạn" → số liệu → bài học.
   Cho người dùng duyệt kịch bản trước khi dựng.
2. **Shots** — `shots.json`: ~1 shot/1,5s, chỉ dùng scene có trong `SCENES`; thêm tag/hud/bubble/onomato/flash/sfx.
   Thiếu cảnh phù hợp chủ đề → thêm cảnh mới theo `docs/add-scene.md`.
3. `python scripts/make_video.py projects/<slug> --steps tts,timing,stills` → **xem `out/sheet.png`** (Read ảnh),
   sửa đến khi mọi shot rõ chủ thể, chữ không đè mặt.
4. `--steps render,check,music,mix,mux`. Render luôn `concurrency 1`. Nếu `check` báo frame lỗi: xem frame đó, render lại.
5. Gửi video + caption ngắn cho người dùng.

## Quy tắc
- Không sao chép nhân vật, câu chuyện, hình ảnh của video tham khảo — chỉ học kỹ thuật.
- Số liệu phải đúng/có nguồn; tránh khẳng định y khoa tuyệt đối.
- Giọng AI → nhắc người dùng gắn nhãn nội dung AI khi đăng. Không tự đăng lên mạng xã hội.
