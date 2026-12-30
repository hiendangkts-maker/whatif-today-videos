# Quy tắc đăng bài

Chốt ngày 30/12/2026, theo yêu cầu của chủ kênh.

## Chỉ đăng lên What If Today

Container này **chỉ được đăng lên kênh What If Today**, cả TikTok lẫn YouTube.
Tài khoản khác trong cùng các connector là của việc khác, không đụng tới.

## Đi qua Windsor, không đi qua Composio

Dùng `mcp__Windsor_ai_for_Social_Media__*`. Cả hai lệnh đăng đều bắt buộc có
tham số `account`, nên luôn ghim id vào lệnh, không bao giờ để mặc định.

| Nơi đăng | Lệnh | account | Ghi chú |
|---|---|---|---|
| TikTok | `tiktok_organic_create_video_post` | `_00022L4KLx7LE6bOaIQR89NXRaoU8HGR-x1` | Đăng công khai ngay, TikTok không có hẹn giờ qua API |
| YouTube | `youtube_upload_video` | *chưa nối* | Có `publish_at` để hẹn giờ; file tối đa 100 MB |

**Đừng dùng `COMPOSIO_PROXY_EXECUTE` cho YouTube.** Nó không có tham số chọn tài
khoản và luôn chạy bằng tài khoản mặc định, hiện là kênh "Làm việc cùng AI" —
tức là đăng nhầm kênh. Đã kiểm bằng `channels?mine=true` ngày 30/12, trả về
`UCK0qZLSBMjPwIG8L7TfURGw` (Làm việc cùng AI), không phải
`UCj8tD79GQEAH5c7yyuqPgBQ` (What iF Today).

## Trước mỗi lần đăng

1. Gọi `get_connectors` lấy id tài khoản, đừng chép lại id cũ từ trí nhớ.
2. Đối chiếu tên tài khoản phải đúng "What If Today".
3. Nếu connector đang nối nhầm kênh thì dừng và báo chủ kênh, đừng tìm đường vòng.

## Nhãn AI

Mọi bài đăng phải bật nhãn nội dung AI: `is_ai_generated: true` với TikTok,
`containsSyntheticMedia` với YouTube. Phần mô tả ghi rõ "Hình 3D và giọng đọc
trong video được tạo bằng AI."
