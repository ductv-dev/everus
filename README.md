# Everus

Thiệp cưới online tại [everus.io.vn](https://everus.io.vn).

Tạo và quản lý thiệp tại [app.everus.io.vn](https://app.everus.io.vn). Sau khi xuất bản, nút **Sao chép link** trả về `https://everus.io.vn/<slug>`. Link cũ dạng `https://app.everus.io.vn/i/<slug>` vẫn mở cùng bản đã đăng.

- `apps/home` là trang giới thiệu trên Worker `everus`. Worker chuyển các yêu cầu xem thiệp dạng `/<slug>` đến Studio qua service binding, giữ nguyên địa chỉ trên trình duyệt.
- `apps/studio` là ứng dụng tự tạo thiệp. Worker `everus-studio` phục vụ giao diện Next.js xuất tĩnh, API Hono, trang khách mời và tác vụ hằng ngày. D1 lưu dữ liệu, R2 lưu ảnh. Mỗi thiệp mới dùng một bản ghi, cùng một bản deploy.

## Chạy trên máy

Dùng Node.js 24 và pnpm theo phiên bản trong `package.json`. Tại thư mục gốc, chạy lần lượt hai lệnh sau.

```sh
pnpm install
pnpm studio
```

Mở [Studio local](http://localhost:8787) bằng đúng tên miền `localhost`. Lệnh trên tạo `apps/studio/.dev.vars` nếu chưa có, chạy migration D1 local, build giao diện rồi chạy Wrangler. Sau khi sửa frontend, chạy `pnpm --filter studio build` để cập nhật giao diện hoặc chạy lại `pnpm studio`. Wrangler theo dõi mã Worker khi chạy.

1. Đăng nhập bằng `admin@example.test` để thử superadmin hoặc `couple@example.test` để thử người dùng thường. Mã tự điền chỉ với địa chỉ thuộc `@example.test` trên localhost khi bật `LOCAL_OTP=1`. Email khác trong chế độ local xem mã ở terminal. Chỉ dùng dữ liệu thử trong môi trường này.
2. Chọn mẫu, nhập slug như `minh-anh-hoang-nam`, điền tên hai người, giờ và địa điểm. Dùng **Bố cục** để chọn kiểu và **Ảnh** để thêm ảnh bìa hoặc album. Nếu chưa thêm ảnh, thiệp dùng ảnh mẫu.
3. Thử đăng với **Phong bì mở thư** ở gói Free. Đổi về lời mời tĩnh để xuất bản hoặc dùng **Quản trị** trong phiên admin để cấp Pro theo slug rồi tải lại thiệp đã lưu. Phần quản trị cho phép đổi tên, quyền và trạng thái component. Để thêm mẫu chung, mở thiệp của chính admin, chọn **Bố cục → Lưu bố cục thành mẫu chung**.
4. Link `/i/minh-anh-hoang-nam` luôn trỏ tới lần đăng mới nhất. Ai có link đều xem được. Sửa và lưu nháp không thay bản đã đăng. Khi ẩn thiệp, link và ảnh bị chặn cho khách. Link localhost chỉ dùng trên máy đang chạy.

```sh
pnpm dev                      # Trang chủ tại localhost:3000
pnpm typecheck
pnpm build                    # Build cả home và studio
pnpm --filter studio test     # Kiểm thử dữ liệu, quyền, SQL và email mô phỏng
pnpm --filter studio smoke    # Sau khi build cả hai app, kiểm tra trên cổng 8791 và 8792
```

Kiểm thử tích hợp tạo D1 và R2 tạm, xác thực OTP local, thử hai tài khoản và webhook payOS bằng khóa mô phỏng, sau đó dọn dữ liệu thử. Các lệnh kiểm thử không cần tài khoản cloud.

## Đưa lên Cloudflare

Xem [hướng dẫn triển khai Studio](docs/trien-khai-studio.md). [Đề xuất kiến trúc ban đầu](docs/kien-truc-thiep-cuoi.md) có thêm hướng phát triển và ví dụ thiết kế.

### Trang chủ

Worker hiện tại dùng cấu hình `apps/home/wrangler.jsonc` và cần Worker `everus-studio` đã tồn tại. Nút **Tạo thiệp** mặc định mở `https://app.everus.io.vn`. Nút **Dùng mẫu này** giữ lựa chọn mẫu khi đăng nhập. Để thử trang chủ với Studio local, chạy `NEXT_PUBLIC_STUDIO_URL=http://localhost:8787 pnpm dev`. Cập nhật Zalo và Facebook ở `apps/home/lib/site.ts`.

```sh
pnpm --filter home build
pnpm --filter studio exec wrangler deploy --config ../home/wrangler.jsonc
```
