# Hướng dẫn phong cách — What-if 3D

Rút ra từ 2 video tham khảo (tàu phá băng, bồn xe xăng) + video thử "không thắt dây an toàn".
Chỉ học **kỹ thuật**, không chép nhân vật/câu chuyện của video gốc.

## Kể chuyện
1. **Hai nhân vật đối lập** (người chủ quan ↔ người bình tĩnh) — khán giả đứng về phía 1 người ngay câu đầu.
2. **Câu mở = tình huống + nhân vật** trong ≤ 2 giây ("Long chưa bao giờ thắt dây an toàn.").
3. **Phép so sánh đời thường** làm đạo cụ: trứng có dây chun / trứng tự do. Cho người xem *thấy* hậu quả
   trên đạo cụ trước, rồi mới **reveal** "quả trứng đó là bạn".
4. **Một con số gây sốc** có HUD đếm (50 km/h ≈ rơi từ tầng 3, 60 kg ×…).
5. **Kết = bài học 1 câu** + quay lại nhân vật (vòng tròn câu chuyện) + âm "tách!".

Khung 16 beat (~45s): mở nhân vật (2) → đạo cụ (2) → tình huống (2) → sự cố (2) → đạo cụ phản ứng (2)
→ reveal (2) → giải thích số liệu (2) → bài học + kết (2).

## Nhịp hình
- **Mỗi shot ≈ 1,5s**, cắt theo từng cụm 3–6 chữ của lời đọc (`w` = chữ bắt đầu shot).
- **Camera luôn chuyển động** (dolly/orbit nhẹ); không có khung đứng yên.
- Full khung dọc 9:16, chủ thể chiếm ½ khung, đặt ở ⅓ giữa; vùng trên (y≈100–420) cho tag/HUD,
  vùng dưới (y≈1400) cho phụ đề → không đè mặt nhân vật.
- Shot va chạm: **flash trắng** + rung camera + chữ tượng thanh (KÉTTT!, BỐP!, TÁCH!).
- Đổi góc liên tục giữa: mặt cận (face) ↔ toàn cảnh (street/top) ↔ macro đạo cụ (egg).

## Lớp chữ
- **Tag chương** (pill nhỏ, trên cùng): mặc định viền vàng; `red` = nguy hiểm; `green` = an toàn ✓.
- **HUD StatCard**: nhãn nhỏ + số to đếm `from → value` + thanh tiến độ.
- **Bubble**: câu thoại ngắn ≤ 6 chữ của nhân vật.
- **BigText**: con số cần nhớ (60 KG).
- **Phụ đề**: 2–4 chữ/nhóm, chữ đang đọc màu vàng, pop nhẹ.

## Âm thanh
- Giọng AI nhanh (+15%), nghỉ giữa beat 0,1s; nghỉ dài hơn (0,3–0,5s) trước/sau khoảnh khắc sốc.
- Whoosh nhỏ ở mọi điểm cắt; SFX đúng khoảnh khắc (skid, splat, boom, click).
- Nhạc 120–128 bpm, **sidechain** né giọng, mức tổng ≈ -14 LUFS.

## Kỹ thuật (đừng đổi)
- Một `ThreeCanvas` duy nhất cho cả video, đổi shot bằng `<Sequence layout="none">`.
- Render `--gl=swangle --concurrency=1`, rồi chạy `check`.
- Ống kính dọc fov 35° → camera phải lùi xa (`CamRig k`) hơn so với khung ngang.
