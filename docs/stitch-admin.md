# Đối chiếu Stitch admin

Nguồn: https://stitch.google.com/projects/10365538413880413187, đọc ngày 28/11/2026 qua Chrome. Đã đọc chỉ dẫn chung và mô tả các màn “Quản trị — Kiểm duyệt”, “Hàng chờ kiểm duyệt”, “Xem xét bài viết”, “Báo cáo vi phạm”, “Người dùng”, “Chi tiết trạm”, “Nguồn dữ liệu”. Đã xem trực tiếp screenshot canvas hàng chờ và xem xét trước triển khai; các con số/tài khoản/nội dung trên thiết kế không được nhập vào sản phẩm.

Giữ sidebar 240 px, header 72 px, nội dung desktop 32 px, bảng nền trắng, bề mặt 16 px, controls 12 px, typography Be Vietnam Pro, palette #0369A1 / #0F766E / #F4F7FA / #142536. Desktop hai cột cho review và nguồn dữ liệu. Màn hẹp bảng chuyển thẻ, sidebar drawer; không dùng ảnh chụp hoặc iframe Stitch làm giao diện.

Khác thiết kế theo backend hiện tại: không dựng counts tổng hoặc filter ngày trong queue. Người dùng và lịch sử báo cáo đã có API và đã triển khai. Chi tiết trạm dùng dialog metadata/liên kết nhánh–nguồn. Mục Model chuyển thành Dự báo GloFAS chỉ tra cứu, bỏ thao tác legacy bị xóa. Giữ tokens và shell hiện có.

Đăng nhập web chưa có màn desktop Stitch riêng; được xây dựng theo cùng tokens, persistent labels và quyền ADMIN. “Mở ứng dụng” chỉ hiện khi cấu hình URL thật.

Kiểm tra trực quan thực tế: đã xem queue desktop, review dialog bắt buộc lý do, form tọa độ, nguồn desktop và nguồn mobile 390x844, kiểm tra menu chuyển trang, filter không có kết quả. Dữ liệu thử là backend fixture riêng; không phải bằng chứng đã đăng nhập ADMIN Supabase. Không dùng số/ảnh test để bù dữ liệu live thiếu.


Đồng bộ 29/11/2026: kiểm tra trực tiếp bản Next production nối fixture RAM riêng: hồ sơ USER khóa/mở cập nhật trạng thái; phân công/thu hồi kiểm duyệt viên; lưu liên kết trạm; lịch sử lý do xử lý; GloFAS 8 ngày UTC và điểm chờ xác minh. Đã xem ảnh giao diện hẹp của dialog dự báo. Chưa kiểm tra thao tác quản trị với database thật.
