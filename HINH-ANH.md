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

## Nhân vật trong bộ cảnh dựng theo mét

Nhân vật trong `chars_horror.tsx` cao khoảng **2,45 đơn vị**, đầu to bằng gần một phần ba
thân — tỉ lệ cách điệu, cố ý. Bộ cảnh bãi giữ xe lại dựng theo mét thật (quầy cao 0,84 m),
nên mọi `<Person>` ở đây phải nhân hằng số `NG = 0.66`, không thì người to gấp rưỡi cái xe máy.
Khi dựng tập mới, chọn một trong hai: hoặc dựng cảnh theo tỉ lệ nhân vật, hoặc dựng theo mét
rồi thu nhân vật lại. Đừng trộn.

**Đừng đặt nhân vật sau một mặt bàn hay quầy.** Đã thử ông bảo vệ ngồi sau quầy: cái quầy che
hết thân, còn lại mỗi cái đầu trôi giữa khung, và vì đầu vốn to nên nó thành quả bóng. Chỉnh
sáng, nâng ghế, đổi góc máy đều không cứu được. Cách đúng là cho nhân vật một cảnh riêng đứng
đủ người (`ongbay`), còn cảnh quầy để tĩnh vật.

Hai nhân vật của dòng truyện ma đi làm:

| Khoá | Ai | Dấu nhận |
|---|---|---|
| `baove` | Ông Bảy, bảo vệ già | Đồng phục xanh xám, cầu vai, túi ngực, phù hiệu vàng, mũ lưỡi trai, tóc hoa râm, hơi khom |
| `hung` | Hưng, người kể | Áo khoác gió có khoá kéo, tóc ngắn, dáng thẳng |
| `me` | Mẹ, ~55 | Áo bà ba nâu có nẹp dọc ngực, tóc búi sau gáy |
| `ba` | Ba, ~60 | Sơ mi cũ hai túi ngực, tóc ngắn hoa râm |

Màu áo `baove` là `#3f5a6b` — xanh lạnh, nên trong cảnh ấm bản thân ông ấy đã là mảng lạnh.

## Bộ cảnh theo tập

| Tập | File | Cảnh |
|---|---|---|
| Bãi giữ xe | `src/scenes_ve.tsx` | `vemac` `baixe` `choi` `ongbay` `demxe` `sove` `vedu` |
| Mâm cơm | `src/scenes_com.tsx` | `chenmac` `mamcom` `ancom` `chan` `buong` `gac` `hinh` `baychen` |

Dùng lại được cho các tập sau: `Xe` (xe máy), `Ve` (tấm vé), `So` (chữ số), và cả cụm
bàn–sổ–đèn trong `choi` — chỉ cần đổi vật trên bàn là thành phòng bảo vệ xưởng, phòng
công tơ, hay bàn của người cho vay.

## Bốn lỗi của tập mâm cơm

**Vật rỗng nhìn vào trong thấy thủng.** Cái chén dựng bằng hình trụ hở hai đầu
(`cylinderGeometry` với `openEnded`) chỉ được vẽ một mặt, nên lòng chén đen kịt. Đã thêm
`hai` vào `M` (`side` DoubleSide) cho những vật phải thấy được bên trong. Hễ dựng thứ gì
rỗng — chén, tô, lu, ống — là phải nhớ.

**Lòng vật cùng màu với thứ đựng bên trong thì mức đựng tàng hình.** Chén vơi một nửa
trông y hệt chén đầy, vì thành trong và hạt cơm đều trăng trắng như nhau. Mà mức cơm lại
là cú ngoặt của cả tập. Chữa bằng một lớp thành trong tối hơn hẳn (`#b8b1a0`) để mặt cơm
sáng nổi lên trên nó.

**Khung 9:16 chỉ rộng bằng 0,5625 lần chiều cao.** Cái chạn bát dựng nằm ngang, ở `fov` 36
cách 1,5 m thì bề ngang thấy được chỉ 55 cm — chồng chén rơi hẳn ra ngoài khung mà nhìn
ảnh không biết là mất. Đã dựng lại thành chạn ba tầng cao 1,6 m. Luật: **lấp khung dọc
bằng chiều cao, đừng bày hàng ngang.**

**Nhìn thẳng từ trên xuống thì nhân vật chỉ còn cái đầu.** Đầu các nhân vật to gần một phần
ba thân, nên cảnh cả nhà quây quanh mâm chụp từ trên thành một vòng tóc. Chữa bằng cách đẩy
người ra xa tâm (bán kính 0,8 → 1,0 m) và chếch máy đi, đừng dựng đứng.

Kèm theo: tư thế `bet` (ngồi xếp bằng) mới thêm vào `chars_horror`. Tư thế `sit` có sẵn là
ngồi ghế — đùi ngang, cẳng chân thả xuống dưới y = 0 — nên đặt lên chiếu là chân thọc xuyên sàn.

## Lỗi nặng nhất: hai mặt sàn nằm chồng đúng y = 0

Cảnh mâm cơm có nền nhà `planeGeometry` rộng 6 m ở y = 0, rồi trải cái chiếu cũng ở
y = 0. Hai mặt phẳng trùng nhau tuyệt đối thì bộ đệm độ sâu không phân xử được: máy nhích
vài mi-li-mét giữa hai khung là mặt thắng đổi, cả mảng sàn nhảy từ nâu sáng sang nâu tối
rồi lại sáng. **195 khung trên 8010 nhấp nháy** — xem thành phim thì chớp như đèn hỏng.

Ba điều đáng nhớ:

Bước `check` bắt được, nhưng nó in ra "khung đáng ngờ" kèm gợi ý *render lại với
concurrency 1* — mà phim này vốn đã render ở concurrency 1. Em suýt bỏ qua vì tưởng báo
nhầm. **Nhìn một khung bị đánh dấu là chưa đủ: phải xem nó cạnh hai khung liền kề.** Một
mình nó trông hoàn toàn bình thường.

Chẩn đoán sai hai lần. Đầu tiên đổ cho đèn đổ bóng — tắt đi, vẫn nháy. Rồi đổ cho sọc chiếu
quá mảnh — nâng cao lên, giảm tương phản, chỉ bớt từ 23 xuống 16. Phép thử quyết định là
**bỏ hẳn sọc đi: nháy nặng thêm, lên 30.** Hoá ra sọc đang che bớt chỗ hai mặt sàn tranh
nhau. Hễ sửa mà chỉ đỡ một phần thì thường là chưa đúng bệnh.

Chữa bằng cách hạ nền nhà xuống y = −0,012 ở cả bảy cảnh. Chênh sáng giữa hai khung liền
nhau từ 23 còn **0,32**. Luật: **không bao giờ để hai mặt phẳng nằm cùng một cao độ** —
nền với chiếu, chiếu với ván, tường với tranh. Cách nhau ít nhất 5 mm.

## Chọn độ chếch máy khi quay một cái đựng

Thử ba góc trên cùng cái chén, cùng cự ly 0,70 m:

| Độ chếch | Thấy gì | Dùng khi |
|---|---|---|
| 14° | Dáng chén rõ, lòng chén đen kịt | Không dùng |
| 29° | Thấy cả dáng chén lẫn mặt cơm | Cảnh mở, cảnh thường |
| 50° | Mất dáng, nhưng đọc được mức bên trong | Cảnh nói về mức đựng |

Vì vậy `chenmac` có `nhin="trong"` để đổi sang góc 50° cho riêng các cảnh đếm cơm.

## Kiểm một vật có lọt khung không, trước khi render

Ở khung 9:16, nửa góc nhìn dọc là `fov/2`, nửa góc ngang là `arctan(0,5625 × tan(fov/2))` —
với `fov` 46 thì chỉ 13,4°. Tính góc giữa trục nhìn và véc-tơ từ máy tới vật; lớn hơn là vật
nằm ngoài khung. Con số đếm đặt trên mặt chiếu tiền cảnh lệch 27° trong khi nửa góc dọc chỉ
23°, nên nó rơi ra ngoài mà ảnh thử không hề báo lỗi. Cuối cùng bỏ hẳn con số: để một graphic
bị mép khung cắt cụt còn tệ hơn là không có.
