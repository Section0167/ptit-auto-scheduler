# PTIT · Tự xếp lịch

Extension trình duyệt **Manifest V3** dành cho cổng đăng ký tín chỉ Học viện Công nghệ Bưu chính Viễn thông (**`https://dkmh.ptit.edu.vn/course-registration`**), tương thích mọi ngành học và mọi học kỳ. Tiện ích **tự phát hiện học kỳ đang mở và danh sách môn học trực tiếp từ bảng đăng ký của bạn**, hỗ trợ cả môn có nhiều **Tổ thực hành (`Nhóm + Tổ`)** ở các ngành kỹ thuật/CNTT, tự động ghép các tổ hợp lịch **Chỉ sáng (tiết 1–6)** hoặc **Chỉ chiều (tiết 7–12)** không trùng ngày/tiết, hỗ trợ **Tự tạo lịch thủ công**, vẽ lưới tuần bằng SVG, lưu tách biệt theo từng học kỳ qua F5 (`chrome.storage.local`) và chỉ hỗ trợ tích checkbox theo yêu cầu (không bao giờ tự gửi đăng ký).

---

## Mục lục

- [Tính năng chính](#tính-năng-chính)
- [Nguyên tắc an toàn](#nguyên-tắc-an-toàn)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cài đặt (Load Unpacked)](#cài-đặt-load-unpacked)
- [Hướng dẫn sử dụng](#hướng-dẫn-sử-dụng)
  - [Tự phát hiện học kỳ & môn học của mọi ngành](#tự-phát-hiện-học-kỳ--môn-học-của-mọi-ngành)
  - [Ba chế độ xếp lịch](#ba-chế-độ-xếp-lịch)
  - [Lưu và khôi phục lịch qua F5](#lưu-và-khôi-phục-lịch-qua-f5)
  - [Tìm dòng và tích nhóm khi mở cổng](#tìm-dòng-và-tích-nhóm-khi-mở-cổng)
- [Kiến trúc & thuật toán xếp lịch](#kiến-trúc--thuật-toán-xếp-lịch)
- [Quyền truy cập & quyền riêng tư](#quyền-truy-cập--quyền-riêng-tư)

---

## Tính năng chính

- **Nút Kiểm tra cập nhật từ GitHub (`v1.4.0`):** Nút **Cập nhật** ngay trên thanh tiêu đề panel gọi GitHub Releases API từ Service Worker (`start.js`) để đối chiếu phiên bản mới nhất và hiện liên kết tải trực tiếp gói ZIP khi có bản mới.
- **Tự phát hiện học kỳ & danh sách môn trên cổng:**
  - Tự đọc học kỳ hiện hành trực tiếp trên trang đăng ký (`HK1`, `HK2`, `HK3`, `HK Hè`, `HK Phụ` của mọi năm học) để hiển thị tiêu đề, tách kho lưu trữ theo từng học kỳ và đối chiếu an toàn trước khi tích.
  - Không lưu sẵn mã môn cá nhân. Khi mở panel lần đầu (hoặc bấm **Tự nhận môn trên cổng**), tiện ích tự quét bảng để lấy toàn bộ môn hiện có của ngành bạn dưới dạng danh sách thẻ tích chọn nhanh (`1–12` môn).
- **Hỗ trợ cột `Tổ` (Nhóm + Tổ thực hành) và mã nhóm mở rộng:** Phân biệt chính xác các dòng cùng `Nhóm` nhưng khác `Tổ` (ví dụ `N01 · Tổ 01` và `N01 · Tổ 02` ở các môn thực hành CNTT/ATTT/ĐTVT), hỗ trợ mã nhóm chữ+số (`CLC1`, `01E`...) và số tín chỉ thập phân (`2.5` TC).
- **3 chế độ xếp lịch linh hoạt:**
  - **Chỉ sáng (`1–6`):** Tự động tìm mọi tổ hợp lịch mà toàn bộ các buổi học nằm trong tiết 1–6.
  - **Chỉ chiều (`7–12`):** Tự động tìm mọi tổ hợp lịch mà toàn bộ các buổi học nằm trong tiết 7–12.
  - **Tự tạo:** Chọn thủ công từng nhóm/tổ học phần (kể cả ghép sáng + chiều + tối), báo ngay khi 2 môn trùng ngày & tiết cụ thể.
- **Kiểm tra trùng theo ngày thực tế, không chỉ theo thứ:** Phân tích từng đoạn lịch dạng `Thứ X / Chủ nhật, tiết A → B, ..., dd/mm/yy đến dd/mm/yy`, mở rộng từng buổi theo ngày UTC thực tế và mã hóa thành khóa `utcDay * 32 + period`. Xử lý chính xác môn học cách tuần, môn có nhiều khung giờ, buổi Chủ nhật và tiết tối (đến tiết 16).
- **Lưới lịch tuần bằng SVG:** Tự dựng lưới lịch toàn bộ các tuần học của phương án đang chọn, hiển thị tổng số tuần, tổng số tín chỉ, màu phân biệt cho từng môn (tối đa 12 môn), tooltip chi tiết từng ô tiết và ghi chú riêng các ngày Chủ nhật có lịch học.
- **Lưu tự động qua F5 (`chrome.storage.local`):** Lưu độc lập kết quả gần nhất cho từng chế độ (`Sáng`, `Chiều`, `Tự tạo`) theo đúng mã học kỳ đang mở (`ptit-<năm>-hk<kỳ>-*`). Khi quét thất bại hoặc chọn nhầm nhóm trùng, bản lưu hợp lệ trước đó không bị ghi đè.
- **Cô lập giao diện bằng Shadow DOM & tương thích 2 kiểu bảng DOM:** Nút nổi `Xếp lịch · PTIT` nằm trong Shadow DOM `#ptit-fast`, không ảnh hưởng CSS của cổng và nhận diện được cả `<table>` truyền thống lẫn giao diện khối lưới tách tiêu đề.

---

## Nguyên tắc an toàn

Tiện ích được thiết kế với các lớp bảo vệ cứng để tránh sai sót khi đăng ký tín chỉ:

1. **Không tự động gửi/lưu đăng ký:** Chức năng **Tích nhóm** chỉ bấm chọn checkbox của các nhóm/tổ trong lịch đã xem trước; người dùng tự kiểm tra lại và xác nhận trên cổng.
2. **Chặn tích khi cổng khóa hoặc lệch học kỳ:**
   - Từ chối tích khi trang hiển thị `NGOÀI THỜI GIAN ĐĂNG KÝ`.
   - Đối chiếu học kỳ trực tiếp trên trang phải khớp với học kỳ lúc xếp lịch (`liveTerm.id === current.termId`).
   - Dừng ngay nếu xuất hiện hộp thoại (`[role=dialog]`, `dialog[open]`) trên cổng.
3. **Quy trình tích 3 pha (`Kiểm tra → Tích → Đối chiếu`):**
   - **Pha 1 (Kiểm tra):** Tìm lại đúng dòng `(Mã MH, Nhóm, Tổ)` trên bảng thật, xác minh không có nhóm/tổ khác của cùng môn đã được tích, kiểm tra khớp 100% danh sách ngày/tiết (`fresh.join() === r.slots.join()`), còn chỗ (`seats > 0`) và checkbox không bị khóa.
   - **Pha 2 (Tích):** Lần lượt tích từng ô chưa được chọn và chờ cổng phản hồi.
   - **Pha 3 (Đối chiếu):** Đọc lại DOM xác nhận cổng đã thực sự ghi nhận trạng thái `checked` cho đủ tất cả các môn.
4. **Không gửi dữ liệu ra ngoài:** Chạy hoàn toàn cục bộ trên trình duyệt, không thu thập MSSV, cookie hay thông tin tài khoản.

---

## Cấu trúc thư mục

```text
ptit-auto-scheduler/
├── extension/              # Thư mục nạp trực tiếp vào trình duyệt (Load unpacked)
│   ├── manifest.json       # Cấu hình Manifest V3 (v1.4.0)
│   ├── engine.js           # Bộ phân tích ngày/tiết (parse) và bộ ghép lịch backtracking (solve)
│   ├── panel.js            # Giao diện Shadow DOM, tự nhận kỳ & môn, hỗ trợ cột Tổ, vẽ SVG, lưu storage & tích 3 pha
│   └── start.js            # Service Worker tiêm script khi cài/cập nhật hoặc bấm biểu tượng extension
├── .gitignore
└── README.md
```

---

## Cài đặt (Load Unpacked)

### Cách 1: Tải bản đóng gói sẵn từ mục Releases
1. Vào mục **Releases** của repo, tải tệp **`PTIT-Tu-Xep-Lich-v1.4.0.zip`** và giải nén ra một thư mục cố định (không xóa sau khi cài).
2. Mở trình duyệt Chromium (Chrome, Edge, Brave, Thorium) và truy cập `chrome://extensions`.
3. Bật **Developer mode** ở góc trên bên phải.
4. Nhấn **Load unpacked** và chọn thư mục **`PTIT-Tu-Xep-Lich`** vừa giải nén.

### Cách 2: Cài trực tiếp từ mã nguồn
1. Clone hoặc tải repo về máy.
2. Vào `chrome://extensions`, bật **Developer mode**, nhấn **Load unpacked** và chọn thư mục **`extension/`**.

---

## Hướng dẫn sử dụng

Trước khi tạo lịch trên tab **Chọn môn** của cổng `https://dkmh.ptit.edu.vn/course-registration`:
- Giữ nguyên các cột mặc định (`Mã MH`, `Tên môn học`, `Nhóm`, `Tổ`, `Số TC`, `Còn lại`, `Thời khóa biểu`).
- Không sửa ô lọc mã môn trong lúc tiện ích đang quét.

### Tự phát hiện học kỳ & môn học của mọi ngành

1. Mở nút **Xếp lịch · PTIT** ở góc dưới bên phải (hoặc bấm biểu tượng tiện ích trên thanh công cụ).
2. Tiện ích tự nhận diện học kỳ hiện tại trên tiêu đề cổng (ví dụ `Xếp lịch · HK1 2027–2028`) và tự đọc các môn đang hiển thị trên bảng đăng ký của bạn:
   - Nếu cổng có **1–12 môn**, tiện ích tự điền sẵn vào ô `Mã môn học` và hiện danh sách thẻ tích để bạn bỏ bớt môn không muốn học.
   - Nếu cổng có **nhiều hơn 12 môn** (thường gặp khi ngành có nhiều môn tự chọn), tiện ích hiện toàn bộ danh sách thẻ môn để bạn tích chọn `1–12` môn cần xếp lịch (ưu tiên giữ các môn bạn đã tích sẵn trên cổng).
3. Bạn cũng có thể bấm **Tự nhận môn trên cổng** bất cứ lúc nào để đọc lại danh sách môn mới, hoặc gõ tay danh sách mã môn vào ô `Mã môn học` (cách nhau bởi dấu cách, dấu phẩy hoặc chấm phẩy).

### Ba chế độ xếp lịch

- **Chỉ sáng (`1–6`):** Quét từng mã trên bảng, lọc các nhóm/tổ còn chỗ (hoặc đã tích sẵn) có toàn bộ buổi học trong tiết 1–6 rồi ghép lịch không trùng.
- **Chỉ chiều (`7–12`):** Tương tự cho tiết 7–12.
- **Tự tạo:** Tải toàn bộ nhóm/tổ hợp lệ còn chỗ của từng môn vào danh sách thả xuống (`<select>`) để bạn tự ghép. Nếu 2 nhóm trùng nhau, tiện ích báo rõ mã môn, nhóm/tổ, ngày và tiết bị trùng.

Chọn từng phương án trong danh sách kết quả để xem mã nhóm/tổ, thứ/tiết học và lưới tuần SVG. Các thao tác tạo lịch **chỉ xem trước**, chưa tích vào bất kỳ ô nào trên cổng.

### Lưu và khôi phục lịch qua F5

- Kết quả hợp lệ gần nhất của từng chế độ (`Sáng`, `Chiều`, `Tự tạo`) được lưu tự động trong `chrome.storage.local` theo tiền tố học kỳ đang phát hiện (`ptit-<năm>-hk<kỳ>-*`).
- Sau khi bấm F5 hoặc mở lại trang, lịch đã chọn sẽ tự khôi phục. Hãy bấm lại nút buổi ở hàng trên để cập nhật lại số chỗ mới nhất từ cổng trước giờ mở đăng ký.

### Tìm dòng và tích nhóm khi mở cổng

- **Tìm:** Bấm nút `Tìm` cạnh mỗi môn để lọc bảng tới mã đó, cuộn tới đúng dòng `(Nhóm, Tổ)` và viền cam nổi bật trong 15 giây kèm trạng thái thực tế (`Đã tích` / `Khóa` / `Hết chỗ` / `Còn X`).
- **Tích nhóm (`Tích N nhóm`):** Chỉ chạy khi cổng đang mở đăng ký đúng học kỳ đã xếp. Tiện ích thực hiện đủ 3 pha `Kiểm tra → Tích → Đối chiếu`. Sau khi xong, kiểm tra lại danh sách đã chọn và tự bấm gửi đăng ký trên cổng PTIT.

---

## Kiến trúc & thuật toán xếp lịch

### 1. Bộ phân tích và ghép lịch (`extension/engine.js`)

- **`parse(text)`:**
  - Tách chuỗi thời khóa biểu theo từng đoạn bắt đầu bằng `Thứ 2..7,` hoặc `Chủ nhật,`.
  - Xác thực chặt tính hợp lệ của lịch dương, kiểm tra thứ khớp ngày bắt đầu (`(a + 3) % 7 + 2 === day`), bước nhảy tuần chia hết cho 7 và giới hạn tiết trong `1..16`.
  - Chuyển từng buổi thành mảng số nguyên duy nhất `utcDay * 32 + period` đã sắp xếp.
- **`solve(lists, start)`:**
  - Lọc các nhóm/tổ thỏa mãn: `(checked || seats > 0)` và mọi tiết nằm trong `[start, start + 5]`.
  - Quay lui (**backtracking**) kết hợp `Set` kiểm tra trùng slot `O(1)`.
  - Ngưỡng bảo vệ chống treo trình duyệt: dừng khi đạt **500 lịch** hoặc **100.000 lượt xét nhóm** (`limited: true`).

### 2. Tự nhận diện & tương tác cổng (`extension/panel.js`)

- `detectTerm()` trích xuất học kỳ từ trang đăng ký (`HK1/2/3/Hè/Phụ` + năm học), tự động cập nhật tiêu đề panel, khóa `chrome.storage.local` và kiểm soát lệch học kỳ trong `guard(true)`.
- `detectCourses()` đọc toàn bộ dòng hợp lệ trên bảng (tạm xóa ô lọc nếu đang lọc dở rồi khôi phục lại ngay sau khi đọc) để dựng bộ thẻ chọn nhanh môn học.
- Định danh duy nhất mỗi dòng học phần bằng `rowKey = sub ? group + '/' + sub : group` (chuẩn hóa cột `Tổ`, bỏ qua ký tự rỗng/`-`/`0`) giúp xử lý chính xác cả môn lý thuyết lẫn môn có tổ thực hành.

---

## Quyền truy cập & quyền riêng tư

| Thành phần trong `manifest.json` | Mục đích |
|---|---|
| `permissions: ["scripting", "storage"]` | Tiêm lại script vào tab cổng đăng ký đang mở khi cài/bấm icon và lưu lịch cục bộ trong `chrome.storage.local` |
| `host_permissions` | `https://dkmh.ptit.edu.vn/*` (đọc bảng đăng ký môn học) và `https://api.github.com/*` (kiểm tra phiên bản mới từ GitHub Releases khi bấm nút **Cập nhật**) |
| `content_scripts.matches` | `https://dkmh.ptit.edu.vn/course-registration*` |
