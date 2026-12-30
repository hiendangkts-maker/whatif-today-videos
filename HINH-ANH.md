# Bộ nhận diện hình ảnh — dòng truyện ma

Chốt ngày 30/12/2026, dựa trên số liệu TikTok (Windsor.ai) của kênh What If Today.

## Vì sao phải có bộ này

- 99% người xem chưa theo dõi kênh, 85–91% là người xem lần đầu. Thứ khiến họ nhận ra
  tập thứ hai không phải cái tên kênh mà là cái nhìn quen mắt. Trước đây mỗi cảnh tự chọn
  mã màu nền riêng — 18 mã khác nhau — nên các tập không trông như cùng một kênh.
- Giữ chân tụt còn 44–51% ở giây thứ 2. Khung hình đầu tiên phải đọc được ngay ở frame 0,
  không được mở bằng cú máy bay vào.
- Khán giả là nam 25–54 tuổi (82%). Vật thể trong khung phải là đồ của người lớn đi làm:
  vé xe, sổ ghi tiền, công tơ, bảng chấm công — không phải đồ chơi.

## Luật chung (`src/look.tsx`)

| Thành phần | Quy ước |
|---|---|
| Nền | `MA.dem #070a10` ngoài trời, `MA.trong #0a0b10` trong nhà. Không chọn mã khác. |
| Ánh sáng nền | `<Dem kieu="ngoai\|trong\|hanhlang\|bong" />`. Bốn kiểu, không tự chế thêm. |
| Nguồn sáng ấm | `<Am />` màu `#ffcf8a`. **Đúng một cái mỗi cảnh.** Nhiều hơn là mất chất. |
| Bụi trong luồng sáng | `<Bui />` ở mọi cảnh có nguồn sáng thấy được. Rẻ, nhưng là thứ tạo không khí. |
| Vật liệu | `Be` bê tông, `Son` tường tróc, `Thep`, `Giay`, `Muc`. Không gọi `M` trực tiếp cho các chất này. |
| Màu đỏ `MA.do` | Chỉ dùng cho chi tiết "sai luật" — con số lệch, vết, dấu. Không dùng để trang trí. |
| Chữ số trên vật thể | `<So t="201" />`, vẽ bằng khối theo lưới 3×5, không cần font trong cảnh 3D. |

## Luật khung hình

- **Cảnh mở đầu luôn là cận một vật thể**, `k={1}`, máy gần như đứng yên, vật chiếm 40–60%
  bề ngang khung ngay từ frame 0.
- Cự ly máy quay tính bằng `d = W / (1,125 × tan(fov/2))` với `W` là bề ngang muốn thấy.
  Đây là chỗ sai nhiều nhất: `fov` là góc **dọc**, ở khung 9:16 bề ngang chỉ bằng 0,5625 lần.
- Nhịp một tập: cận vật → toàn cảnh → nơi làm việc → hành động đếm/kiểm → bằng chứng trên
  giấy → cận vật lần nữa, lần này sai. Mở và đóng bằng cùng một vật.

## Ba lỗi khung dọc đã mắc và cách tránh

**Hàng sau lấp chỗ trống của hàng trước.** Cảnh toàn bãi xe nhìn từ ngang tầm mắt: hàng xe
phía sau trám đúng vào cái ô trống của hàng trước, thành một dải liền, mất sạch ý nghĩa.
Chữa bằng cách nâng máy lên chừng 2,7 m nhìn chếch xuống và đẩy hàng sau lệch nửa ô.
Luật chung: khi một khoảng trống là nội dung chính, phải kiểm xem có gì phía sau trám vào không.

**Một phần ba khung bỏ không.** Khung 9:16 cao gấp rưỡi khung ngang, nên cảnh nào cũng
dễ thừa một dải trên hoặc dưới. Bãi xe thừa trời đêm phía trên — chữa bằng tường rào và
tấm biển. Chòi bảo vệ thừa gầm bàn đen phía dưới — chữa bằng cách đổi cái bàn bốn chân
thành cái quầy kín mặt trước, vì ánh đèn để trên mặt bàn thì không đời nào rọi xuống gầm
được; thắp sáng chỗ đó là nói dối, bỏ nó khỏi khung hoặc lấp nó bằng vật thể mới là cách làm.

**Không có mảng lạnh thì ánh ấm không ra ấm.** Cảnh trong nhà dễ thành một màu nâu đều.
Mỗi cảnh kín cần một mảng xanh lạnh nhỏ — ô cửa, khe cửa, màn hình — chừng 5–10% khung,
để `MA.am` có cái mà tương phản. Ánh lạnh hắt vào không tính là nguồn thứ hai.

## Bộ cảnh theo tập

| Tập | File | Cảnh |
|---|---|---|
| Bãi giữ xe | `src/scenes_ve.tsx` | `vemac` `baixe` `choi` `demxe` `sove` `vedu` |

Dùng lại được cho các tập sau: `Xe` (xe máy), `Ve` (tấm vé), `So` (chữ số), và cả cụm
bàn–sổ–đèn trong `choi` — chỉ cần đổi vật trên bàn là thành phòng bảo vệ xưởng, phòng
công tơ, hay bàn của người cho vay.
