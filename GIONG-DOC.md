# Giọng đọc cho các tập sau (chốt 30/12/2026)

Người dùng chọn: **Đức Trí (giọng số 2, miền Nam, đọc truyện)**, tốc độ **1.1**.
Thay cho edge-tts (vi-VN-NamMinhNeural) dùng ở 5 tập đầu.

## Cách tạo
Skill `giong-doc-cit`, chạy ngay trong container:

    S=/root/.claude/plugins/synced/a9db4f42-4c99-415f-b201-3e85e0ddfbad_f2e09008-1558-415d-ae43-29fa9ba8d99c/giong-doc-cit/skills/giong-doc-cit
    HF_HUB_DISABLE_XET=1 python3 $S/scripts/giong.py loi.txt ra.mp3 --voice 2 --speed 1.1

- `HF_HUB_DISABLE_XET=1` là bắt buộc: host cas-server.xethub.hf.co bị chặn, tắt xet thì tải qua huggingface.co (được phép).
- Mỗi lần chạy ra kèm `.srt` và `.json` (mốc giây từng câu).
- Tạo mất khoảng nửa thời lượng audio (tập 5 phút ~3 phút), nhanh hơn edge-tts (~25 phút).

## Giọng nhân vật nữ
Chọn giọng miền Nam cho khớp: 17 Mỹ Duyên hoặc 18 Kim Thanh (đọc truyện), 16 Thục Đoan (kể chuyện).
Trước đây dùng vi-VN-HoaiMyNeural (miền Bắc) — không dùng nữa.

## Mốc từng chữ cho phụ đề karaoke
CIT chỉ cho mốc theo câu. Căn lại từng chữ bằng faster-whisper (đã cài, đã thử chạy được):

    raw = subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    WhisperModel("small", device="cpu", compute_type="int8").transcribe(
        audio, language="vi", word_timestamps=True)

- Phải tự giải mã bằng ffmpeg: PyAV trong container lỗi `open() got an unexpected keyword argument 'metadata_errors'`.
- Chỉ lấy **mốc thời gian**, chữ hiển thị vẫn lấy từ kịch bản (whisper nghe nhầm "tên" thành "tin").
- Tốc độ: xấp xỉ thời gian thực trên CPU.

## Bắt buộc khi đăng
Ghi "Giọng đọc được tạo bằng AI" trong mô tả, và vẫn bật cờ nội dung AI trên YouTube/TikTok.
