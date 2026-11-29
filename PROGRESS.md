# FloodAI Admin — tiến độ

## Bản nền tảng admin web đã triển khai — 28/11/2026
- Yêu cầu: web React/Next.js riêng, dùng admin trong Stitch project10365538413880413187; thư mục D:\HOC_TAP\nam_4\DACN2\FloodAIAdmin. Không khởi tạo lại Flutter, không sửa backend/CORS hoặc dữ liệu người dùng.
- Next16.4.6/React19.3.1/TypeScript; shared shell/sidebar7mục/header/font local/tokens Stitch. Mặc định /moderation. BFF HttpOnly/SameSite Strict, role ADMIN qua GET /me mỗi request, exact origin/host cho mutations, allowlist/no-store/timeout/no auto retry write.
- Đăng nhập/logout; queue bài/bình luận và URL filters/page; review fullcontent/private media/history/confirm approve hoặc reject reason/snapshot recheck/404409. Reportspending+resolve/dismiss, không tự ẩn nội dung. Catalog areas/basins/stations/metrics create/update+weather-location; sources list/detail/forms; models/thresholds readonly; moderation/catalog audit paging. Forms warn unsaved, native dialog, drawer focus trap/Escape, stale-response guard.
- Đọc Stitch shell/text của7mục, xem screenshot queue/review trước viết. Đã xem UI desktop queue, source và login; mobile390x844 sources/cards/drawer; review reject requires reason; filter empty. Bản cuối UI tạo basin fixture và PUT weather-location fixture thành công, tên/giá trị mới xuất hiện; Escape đóng drawer, focus về menu. Font/tokens/spacing giống thiết kế; field thiếu không bù mẫu.

## Kiểm tra thực tế
- TypeScript, ESLint sạch. Prettier đã format source/tests/config. Production build thành công sau các sửa cuối. npm audit --omit=dev:0 vulnerabilities.
- npm test với ADMIN_TEST_URL=http://127.0.0.1:3001:4/4 test qua, không skip. Test BFF thật trên Next production với upstream fixture127.0.0.1:5391: anonymous401, USER403, sai password401, cookieHttpOnly/SameSiteStrict/no token JSON, Origin403, route cấm404, catalogGET/POST201/PUT200 (0 tọa độ được giữ), moderationPOST204 và repeat409, logout204/revoked401.
- Dừng fixture upstream: login qua Next trả502. Không đưa fixture/credentials/sample rows vào src; fixture chỉ nằm tests và RAM của server thử.
- Backend thật5289: admin/catalog/areas khi chưa có phiên trả401. Web thật3000 login200, BFF không phiên401. Chưa đăng nhập ADMIN Supabase, không coi fixturepass là liveauthenticatedpass. Không tạo/nâng quyền tài khoản hoặc quyết định bài thật.

## Giới hạn và bước tiếp
- Người dùng chưa có API GET list/detail; trang hiển thị chưa triển khai. Queue thiếu submitted/observed/type/count và server-side keyword/area/date filter; chỉ lọc trang hiện tại. Reports thiếu resolved history/time. Sources thiếu coverage/ingestion/health. Model chỉ xem. Chưa có màn chi tiết trạm riêng, metadata dùng dialog; chưa observations metadata UI.
- Backend chưa ETag/version: recheck snapshot không bảo đảm ngăn toàn bộ race giữa GET/PUT/POST. Không tuyên bố hỗ trợ concurrency tuyệt đối.
- README.md và docs/stitch-admin.md mô tả APIs/giới hạn/cách chạy/test. Web production local vẫn chạy cổng3000 nối5289; thông tin PID ở build/qa-processes.json. Đã dừng server thử3001/fixture5391 sau kiểm tra, giữ backend người dùng.
- Bước tiếp theo: đăng nhập tài khoản ADMIN thật để xác minh authenticated flow với backend hiện tại; sau đó chọn bổ sung API người dùng hay điều khiển model. Không tự nâng quyền hoặc thao tác nội dung thật.


## Đồng bộ backend mới — đang triển khai (29/11/2026)
- User yêu cầu sửa web admin theo backend168f87c; backup C:\Users\ADMIN\AppData\Local\Temp\FloodAIAdmin-before-api-update-20261129-192827
- Đã đối chiếu source/DTO/Next bundled docs. Thêm users/list/detail/status, reason report/history, moderator phân công; mở allowlist đúngmethodPATCH/DELETE và bỏroutelegacy. ĐangthaymànmodelGloFAS vàbổsungcatalogbranches/links/source metadata, tests. KhôngghiDB/thaybackend/authsession.

## Đồng bộ backend mới — hoàn tất 29/11/2026
- Backend contract168f87c: users list/search/role/status/page/detail và PATCH khóa/mở USER (ADMIN readonly); report resolve bắt buộc reason và history; moderator GET/PUT/DELETE theo khu vực; branches CRUD, hydrology-links nullable, sources timeBasis/supportsUpdates. BFF thêm đúng method/path và giữ HttpOnly/session ADMIN/exact-Origin.
- Thay màn model legacy bằng tra cứu registry/forecast-locations/flow-forecasts GloFAS: ngày UTC, m³/s, quality/stale/limitations/source/reference; pending không gọi forecast. Không còn gọi các route models/thresholds/observations bị backend xóa. Giữ theme/font/shell, dữ liệu thật không fallback fixture.
- Format Prettier; ESLint và TypeScript sạch;8/8 tests pass/no skip trên Next production + fixture RAM5391. Fixture cần reset trước lần chạy lại (đã reset và xác minh). Production build thành công; source mới và tài liệu README/stitch-admin cập nhật.
- Kiểm tra UI fixture bằng trình duyệt: USER khóa/mở; phân công/thu hồi; lưu branch/source IDs; lịch sử report reason;8ngàyUTC và pending; screenshot dialog GloFAS ở viewport hẹp. Chưa test thao tác quản trị với tài khoản/DB thật; không tạo/khóa tài khoản thật hoặc sửa backend.
- Bản production thật đang chạy127.0.0.1:3000 nối localhost:5289 trong session77011. Login200, /api/auth/me và BFFusers không phiên401, publicregistrybackend200. Đã dừng QA3001 và fixture5391, giữ backend5289/tunnel. Backup source trước sửa: C:\Users\ADMIN\AppData\Local\Temp\FloodAIAdmin-before-api-update-20261129-192827.
- Bước tiếp do user chọn: đăng nhập ADMIN thật để nghiệm thu read-only/được phép thao tác cụ thể; chưa tự mở rộng sang Flutter hoặc đổi quyền người dùng.
