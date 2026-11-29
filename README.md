# FloodAI Admin

Web quản trị React + Next.js App Router + TypeScript, tách riêng ứng dụng Flutter. Mặc định vào hàng chờ kiểm duyệt, dùng thiết kế [Stitch FloodAI](https://stitch.google.com/projects/10365538413880413187).

## Chạy local

1. Chạy backend .NET tại cổng 5289.
2. Trong thư mục `D:\HOC_TAP\nam_4\DACN2\FloodAIAdmin`:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Mở http://localhost:3000. `FLOODAI_API_URL` là origin của backend, mặc định `http://localhost:5289`, không chứa `/api/v1`. Không cần Supabase key ở web. Không đưa token/mật khẩu hoặc chuỗi kết nối database vào source/env frontend. `NEXT_PUBLIC_FLOODAI_APP_URL` tùy chọn, chỉ đặt khi thực sự có Flutter web; nếu trống sẽ không tạo liên kết giả.

Build production local: `npm run build`, sau đó `npm start`. Dừng phiên web cũ trước khi build lại. Web mặc định chỉ bind loopback. Khi triển khai qua HTTPS, cấu hình proxy bảo toàn Host/protocol; đặt `COOKIE_SECURE=true` và kiểm tra lại Origin. Không dùng môi trường local HTTP trên mạng công cộng.

Dùng tài khoản đã được cấp vai trò ADMIN trên backend. Tài khoản thường không truy cập được; web không tự nâng quyền, tạo tài khoản mẫu hoặc gửi mật khẩu qua chat. Hướng dẫn cấp quyền trên backend: lệnh `--promote-admin <email>` trong README backend, chỉ chạy khi chủ dự án cho phép.

## Đã triển khai

- Đăng nhập, kiểm tra phiên /me, đăng xuất thu hồi phiên; chặn USER và tài khoản bị khóa.
- Shell theo Stitch: sidebar 240 px, 7 mục, header tài khoản, drawer màn hình hẹp, font Be Vietnam Pro local, bộ màu/chữ/spacing thống nhất. Không có KPI giả hoặc dashboard mặc định.
- Hàng chờ bài viết/bình luận, phân trang API, tìm từ khóa/khu vực trong trang hiện tại; bộ lọc/trang lưu trong URL.
- Xem xét toàn văn, ảnh qua proxy có xác thực, nhật ký theo nội dung, duyệt/từ chối có xác nhận, bắt buộc lý do từ chối. Kiểm tra lại snapshot hàng chờ trước POST, xử lý 404/409 và không báo thành công khi thất bại.
- Báo cáo chưa xử lý, chi tiết, ghi nhận RESOLVED/DISMISSED với lý do bắt buộc; lịch sử xử lý và bộ lọc kết quả. Xử lý báo cáo không tự đổi trạng thái nội dung.
- Danh mục khu vực/hệ thống sông/trạm/thông số: liệt kê, tìm trên danh sách đã tải, tạo/sửa; tọa độ thời tiết theo endpoint riêng, null không đổi thành 0. Snapshot được so lại trước cập nhật.
- Nguồn dữ liệu: danh sách/chi tiết/thêm/sửa; giữ trường định danh theo quy tắc backend. Không suy diễn trạng thái ACTIVE thành kết nối thành công. Liên kết tham chiếu bỏ credentials/query/fragment.
- Người dùng: tìm tên/email, lọc vai trò/trạng thái, phân trang, hồ sơ, khóa/mở khóa USER với xác nhận. ADMIN chỉ tra cứu.
- Phân công/thu hồi kiểm duyệt viên theo khu vực; không đổi vai trò tài khoản.
- Nhánh sông: tạo/sửa; liên kết nhánh và nguồn cập nhật của trạm, hỗ trợ gỡ liên kết bằng null. Nguồn có timeBasis và supportsUpdates.
- Dự báo GloFAS: registry theo lưu vực/trạng thái, dự báo theo ngày UTC, lưu lượng m³/s, chất lượng/giới hạn/nguồn và ngưỡng phân vị tham chiếu. Điểm chưa hỗ trợ không gọi dự báo. Đã bỏ API model/ngưỡng/quan trắc legacy bị backend xóa.
- Nhật ký kiểm duyệt và danh mục với phân trang.
- Loading, lỗi, thử lại, dữ liệu trống, focus hiển thị, dialog native và xác nhận rời form chưa lưu.

## Giới hạn đã đối chiếu contract

- API chưa hỗ trợ tạo/xóa tài khoản hoặc sửa vai trò trên web; khóa/mở khóa chỉ áp dụng USER.
- Queue không có thời điểm gửi/ghi nhận/postType/totalCount và không lọc toàn bộ theo keyword/area/date. Không dựng số đếm hoặc ngày gửi mẫu. Chi tiết queue lấy từ trang hàng chờ đã mở; nếu thứ tự trang thay đổi, quay lại hàng chờ để chọn lại.
- Reports có lịch sử xử lý; tên reporter/resolver và thời điểm gửi báo cáo chưa có trong contract. Hiển thị ID khi contract chỉ có ID.
- Sources chưa có coverage/ingestion/update interval/health. Dùng “Chưa có thông tin”; không có scheduler/scraper giả.
- Chưa có màn chi tiết trạm riêng giống hoàn toàn Stitch; metadata và liên kết thủy văn dùng dialog. Danh mục lưu vực/trạm database độc lập với registry điểm GloFAS theo code.
- Registry GloFAS chỉ tra cứu; backend đã bỏ đăng ký/bật tắt model legacy.
- Chưa có UI cập nhật chất lượng quan trắc hoặc phát lại lịch sử trong admin.
- Backend chưa có ETag/version để cập nhật có điều kiện. Đọc lại snapshot giảm ghi đè nhưng không loại bỏ hoàn toàn thay đổi xảy ra giữa GET và PUT/POST. Backend xử lý xung đột trạng thái kiểm duyệt bằng transaction; không tuyên bố ngăn mọi trường hợp sửa nội dung đồng thời.
- Chưa có tài khoản ADMIN thật để xác minh luồng authenticated với Supabase. Không coi fixture pass là live API pass.

## Kiến trúc

- `src/app`: routing, layouts, Next Route Handlers.
- `src/components`: shell, auth guard, dialog, các trạng thái và hook tải dữ liệu có bỏ response cũ.
- `src/features`: kiểm duyệt, danh mục/nguồn, người dùng, GloFAS, nhật ký.
- `src/lib`: contract, API client, chính sách proxy và giao tiếp backend ở server.
- `tests`: fixture backend độc lập và kiểm thử; không import vào mã ứng dụng.

Trình duyệt gọi cùng origin Next.js. Route Handlers chuyển tiếp đến backend cố định, route allowlist, không CORS wildcard. Token nằm trong cookie HttpOnly/SameSite=Strict, thời hạn từ backend; không trả token cho JS/localStorage. Mỗi request dữ liệu xác minh /me và vai trò ADMIN; backend tiếp tục phân quyền. Request ghi kiểm tra Origin/Host. Fetch không cache, timeout 15 giây, không tự retry POST/PUT. Proxy không theo redirect; route không cho phép được chặn trước khi gọi backend.

## Kiểm thử

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

Test HTTP tích hợp chỉ chạy khi đặt `ADMIN_TEST_URL` tới một bản Next production nối **fixture backend**, tuyệt đối không trỏ fixture test tới backend dữ liệu thật. Mặc định HTTP test skip, policy test vẫn chạy.

Để tái lập HTTP test, dùng ba terminal và port riêng:

```powershell
# Terminal 1
node tests/fixture-backend.mjs

# Terminal 2: build riêng, không ghi đè bản web đang chạy
$env:FLOODAI_ADMIN_DIST='.next-admin-qa'
npm run build
$env:FLOODAI_API_URL='http://127.0.0.1:5391'
npx next start --hostname 127.0.0.2 --port 3001

# Terminal 3
$env:ADMIN_TEST_URL='http://127.0.0.2:3001'
npm test
```

Fixture có trạng thái trong RAM; chạy lại backend fixture để reset trước lượt test tiếp theo. Kiểm thử ghi chỉ sửa fixture. Đăng nhập fixture dùng email `admin@example.test`, mật khẩu `fixture-password`, không dùng với backend thật. Tắt cả hai tiến trình fixture sau kiểm thử. Xem kết quả thực tế trong PROGRESS.md.

Dùng host kiểm thử 127.0.0.2 để tách cookie khỏi web thật. Sau kiểm thử, bỏ FLOODAI_ADMIN_DIST/FLOODAI_API_URL của fixture trước khi build/chạy bản thật.
