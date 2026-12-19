# Sáng chế • Hiển vi và công nghệ ứng dụng

**[Tải SangChe.html](https://github.com/Base27-CVNSS/sangche/raw/refs/heads/main/SangChe.html)** rồi mở bằng Chrome, Firefox hoặc Edge. Một tệp chứa giao diện và dữ liệu, tra cứu được khi mất mạng. Cần kết nối khi mở hồ sơ gốc. Có thể dùng GitHub Pages từ nhánh main ở thư mục gốc.

## Danh mục ban đầu ngày 19/12/2026

144 số công bố từ US, EP, CN, JP, KR, AU, DE và FR. Bao gồm 136 hồ sơ chính và 8 hồ sơ thuộc chuyên đề y học. Tổng cộng 66 hồ sơ có mốc 2026–2036 đủ điều kiện lên lịch theo dữ liệu nguồn. Không dùng bộ đếm kết quả Google Patents làm quy mô thực của thư viện. Từng số công bố có thể là một thành viên của cùng họ.

- Lọc theo năm, trạng thái nguồn, cơ quan, trường đại học, viện, công ty và chuyên môn. Để thấy toàn bộ nhóm chấm dứt do phí, chọn mọi năm. Khi xem y học, các bộ lọc và danh sách đã lưu giới hạn trong chuyên đề này.
- Tìm bằng số công bố, tên tiếng Việt không dấu, tên nguồn, tác giả đầu tiên, mã phân loại có sẵn hoặc chủ đơn ban đầu. Ví dụ thử US7860292B2, ASML, nuoc dua hoặc neural network. Nhấn ngôi sao để lưu trên trình duyệt. Xuất CSV lấy toàn bộ kết quả đã lọc.
- [Atlas Coco](https://base27-cvnss.github.io/Atlas-Coco/) gồm các hướng liên quan đến nước dừa, nata de coco và cellulose vi khuẩn. Không quy mọi màng BC về cùng nguồn nguyên liệu.
- Ngày và trạng thái trong data.js lấy từ Google Patents. Phân loại theo chuyên môn là gợi ý biên tập đa nhãn. Mã phân loại chỉ là phần trích được, không đầy đủ. Tên đơn vị do nguồn chuẩn hóa có thể khác chủ sở hữu hiện tại. Ngày dự kiến đã qua mà nguồn vẫn ghi Active được đánh dấu để kiểm tra. Tình trạng do phí không có ngày chấm dứt đã kiểm chứng. Phải đối chiếu đăng bạ từng lãnh thổ, từng yêu cầu bảo hộ và khả năng khôi phục quyền.

## Mở rộng dữ liệu

global.sql là mẫu GoogleSQL cho bảng [Google Patents Public Data](https://console.cloud.google.com/bigquery?p=patents-public-data&d=patents&t=publications&page=table). Chưa chạy trên BigQuery. Kiểm tra trước lượng dữ liệu quét và chi phí. Truy vấn sàng lọc văn bằng B theo mã và từ khóa tiếng Anh, có thể bỏ sót hoặc phân loại nhầm. Xuất kết quả thành JSONL UTF-8, chọn Nhập dữ liệu JSONL. Tệp chỉ được đọc tại trình duyệt. Hồ sơ trùng số công bố giữ bản có trước. Tải lại trang để xóa phần nhập. Không ghi đè dữ liệu nguồn. Năm nộp + 20 chỉ hỗ trợ rà soát, không đưa vào lịch pháp lý.

Trong JSONL, id là số công bố viết liền, title là tên, tags là chuỗi mã chuyên môn theo topics trong app.js. Các trường tùy chọn gồm owner, inventor, priority, filed, published, family, cpc, horizon. Ngày dùng YYYY-MM-DD. Xuất CSV là bước lấy danh sách đọc, không dùng CSV để nhập ngược.

## Cập nhật

Sửa dữ liệu đã biên tập trong data.js, kiểm tra tính duy nhất của id và đối chiếu trang từng bằng trên Google Patents. Chạy `python build.py` để đồng bộ SangChe.html với index.html, app.js, data.js và global.sql. Bản HTML không chứa dữ liệu thử tải.
