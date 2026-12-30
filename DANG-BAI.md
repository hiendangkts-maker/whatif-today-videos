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
| YouTube | `youtube_upload_video` | `297172` | Có `publish_at` để hẹn giờ; file tối đa 100 MB; **1 lượt/ngày** |

**Đừng dùng `COMPOSIO_PROXY_EXECUTE` cho YouTube.** Nó không có tham số chọn tài
khoản và luôn chạy bằng tài khoản mặc định, hiện là kênh "Làm việc cùng AI" —
tức là đăng nhầm kênh. Đã kiểm bằng `channels?mine=true` ngày 30/12, trả về
`UCK0qZLSBMjPwIG8L7TfURGw` (Làm việc cùng AI), không phải
`UCj8tD79GQEAH5c7yyuqPgBQ` (What iF Today).

## Cái bẫy tên tài khoản

Tài khoản YouTube `297172` trên Windsor hiện tên là
`nhan-dinh-bong-a-5394062529469244513@pages.plusgoogle.com`. **Đó vẫn là kênh
What iF Today.** Tên hiển thị là địa chỉ Brand Account cũ, không đổi theo khi
kênh đổi tên. Đã xác minh ngày 30/12 bằng `get_data` trên connector youtube:
`channel_id` trả về `UCj8tD79GQEAH5c7yyuqPgBQ`, `channel_title` là "What iF Today",
và 131 video đều là nội dung của kênh.

Đừng nhìn tên rồi kết luận nối nhầm kênh. Kiểm bằng `channel_id`, đó mới là bằng chứng.

## Hạn mức

Gói Windsor hiện tại cho **1 lượt tải YouTube mỗi ngày**, reset lúc nửa đêm giờ
Thái Bình Dương, tức 15:00 giờ Việt Nam. Nhiều tập thì phải rải ra từng ngày.
TikTok không vướng hạn mức này.

Gói này cũng không cho làm mới dữ liệu đọc theo yêu cầu, nên lượt xem trả về là
bản cache, thường bằng 0. Muốn số thật thì mở Studio.

## Trước mỗi lần đăng

1. Gọi `get_connectors` lấy id tài khoản, đừng chép lại id cũ từ trí nhớ.
2. Đối chiếu tên tài khoản phải đúng "What If Today".
3. Đối chiếu bằng `channel_id`, không chỉ bằng tên hiển thị.
4. Nếu đúng là nối nhầm kênh thì dừng và báo chủ kênh, đừng tìm đường vòng.

## Nhãn AI

Mọi bài đăng phải bật nhãn nội dung AI: `is_ai_generated: true` với TikTok,
`containsSyntheticMedia` với YouTube. Phần mô tả ghi rõ "Hình 3D và giọng đọc
trong video được tạo bằng AI."
