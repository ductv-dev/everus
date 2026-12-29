# Everus Studio trên Cloudflare

Studio có một Worker riêng. Trang chủ hiện có không cần chuyển runtime hoặc tạo Worker cho từng khách. Các lệnh dưới đây dùng cho người quản trị triển khai, chạy từ thư mục gốc của repo. Bước tạo tài nguyên và deploy thay đổi tài khoản Cloudflare thật. Kiểm tra đúng tài khoản và hạn mức trước khi thực hiện.

## 1. Chuẩn bị

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm --filter studio test
pnpm --filter studio smoke
pnpm --filter studio exec wrangler deploy --dry-run
pnpm --filter studio exec wrangler login
pnpm --filter studio exec wrangler whoami
```

## 2. D1 và R2

Dùng lại tài nguyên đã có nếu đúng dự án. Với thiết lập mới, tạo database và bucket riêng tư. Tên bucket cần duy nhất trong tài khoản.

```sh
pnpm --filter studio exec wrangler d1 create everus
pnpm --filter studio exec wrangler r2 bucket create everus-media
```

Trong [wrangler.jsonc](../apps/studio/wrangler.jsonc), thay UUID toàn số 0 bằng ID thật của D1. Chỉ giữ một binding `DB` và một binding `MEDIA` nếu CLI đề nghị thêm cấu hình. Dùng đúng tên bucket vừa tạo. Giữ bucket riêng tư vì Worker kiểm tra quyền cho từng ảnh.

Đặt `vars.APP_URL` bằng origin HTTPS của Studio, không có dấu / cuối. Gắn `app.everus.io.vn` vào Worker `everus-studio` để phục vụ đăng nhập, chỉnh sửa và thanh toán. Gắn `everus.io.vn` vào Worker `everus` cho trang chủ và link thiệp. Không cần wildcard DNS.

```sh
pnpm --filter studio exec wrangler d1 migrations apply DB --remote
```

Với database đang hoạt động, kiểm tra bản sao lưu và danh sách migration trước khi áp dụng. Các migration đã áp dụng không nên sửa trực tiếp. Mỗi thay đổi schema dùng một tệp mới.

## 3. Đăng nhập và email

Tạo secret ngẫu nhiên riêng cho production bằng trình quản lý mật khẩu, tối thiểu 32 byte. Dùng địa chỉ email đã kiểm soát cho superadmin và địa chỉ gửi đã xác minh với Resend. Nhập từng giá trị ở lời nhắc của Wrangler. Không đưa secret vào git hoặc biến `NEXT_PUBLIC_*`.

```sh
pnpm --filter studio exec wrangler secret put BETTER_AUTH_SECRET
pnpm --filter studio exec wrangler secret put ADMIN_EMAIL
pnpm --filter studio exec wrangler secret put RESEND_API_KEY
pnpm --filter studio exec wrangler secret put MAIL_FROM
pnpm --filter studio exec wrangler deploy
```

Không đặt `LOCAL_OTP` ở production. Không dùng lại tệp `.dev.vars` khi triển khai. Worker từ chối thao tác ghi từ origin khác với `APP_URL`, ngoại trừ webhook có chữ ký. Khi đã cấu hình tên miền, thử đăng nhập bằng email thật, thử hai tài khoản riêng và kiểm tra quyền quản trị.

Cron chạy lúc 01:00 UTC, tương ứng 08:00 giờ Việt Nam. Thư kỷ niệm lấy mốc ngày từ bản đã xuất bản của thiệp Pro. Chủ thiệp đăng ký trong tab **Gói** và có thể tắt trong tab này hoặc qua link hủy nhận. Ẩn link không tự hủy dịch vụ email. Thư chưa xác nhận thành công có `deliveries.sent IS NULL`. Cần đối soát với Resend trước khi gửi lại để tránh trùng.

## 4. Bật payOS khi đã chốt giá

Để trống `PRO_VND` khi chưa mở bán. Khi sẵn sàng, đặt giá một lần cho từng thiệp bằng số nguyên VND tại `vars.PRO_VND` trong cấu hình Worker. Khai báo ba secret tương ứng kênh thanh toán.

```sh
pnpm --filter studio exec wrangler secret put PAYOS_CLIENT_ID
pnpm --filter studio exec wrangler secret put PAYOS_API_KEY
pnpm --filter studio exec wrangler secret put PAYOS_CHECKSUM_KEY
pnpm --filter studio exec wrangler deploy
```

Đăng ký webhook `https://app.everus.io.vn/api/payos` trong payOS, thay origin nếu cần. Xác nhận payOS kiểm tra được webhook. Thử thanh toán thật chỉ với sự đồng ý của chủ tài khoản. Giá được chốt trong đơn và Pro chỉ cấp cho đúng thiệp khi có webhook hợp lệ hoặc kết quả đối soát qua SDK. Người dùng có thể bấm **Kiểm tra thanh toán** trong tab **Gói**. Tham số trên URL quay về không cấp quyền. Đơn sai số tiền, nhiều lần chuyển hoặc kết quả không khớp cần đối soát riêng.

## 5. Link công khai trên tên miền trang chủ

Giữ `APP_URL` cho đăng nhập, thanh toán và trang quản trị. Worker trang chủ dùng service binding `STUDIO` để chuyển các đường dẫn dạng `/<slug>` đến trang khách mời. Chỉ chuyển yêu cầu đọc thiệp, ảnh và tài nguyên tĩnh, không chuyển cookie, thao tác quản trị hay ghi dữ liệu.

1. Deploy Studio rồi deploy trang chủ bằng `pnpm --filter studio exec wrangler deploy --config ../home/wrangler.jsonc` sau khi build cả hai app.
2. Mở một thiệp đã xuất bản tại `https://everus.io.vn/<slug>`. Kiểm tra ảnh và thử ẩn thiệp.
3. Cấu hình production đã đặt `vars.PUBLIC_URL=https://everus.io.vn` cho nút sao chép và thẻ chia sẻ. Link cũ `https://app.everus.io.vn/i/<slug>` vẫn hoạt động. Khi chạy Studio trên localhost, link dùng `/i/<slug>` để tránh mở nhầm thiệp trên production.

## 6. Phạm vi và vận hành

- Slug giữ nguyên sau mỗi lần xuất bản. Khách không cần đăng nhập. Chưa hỗ trợ đường dẫn theo từng người, wildcard subdomain hay khóa riêng cho từng khách.
- Bản đầu có hai gói cố định. Superadmin quản lý quyền và mẫu trong Studio. Muốn thêm kiểu giao diện mới, cập nhật [định nghĩa](../apps/studio/lib/invitation.ts), [renderer](../apps/studio/app/preview.tsx), thêm migration khai báo component và chạy lại kiểm thử. Giữ renderer của kiểu đã dùng khi ngừng mở bán.
- Free và Pro có thể hiển thị tối đa 20 ảnh một thiệp. Giới hạn lưu hiện tại là 30 hoặc 100 lượt tải ảnh thành công cho mỗi thiệp, mỗi tệp WebP tối đa 3 MB. Gỡ ảnh khỏi nháp không xóa đối tượng R2 vì các phiên bản cũ có thể còn tham chiếu. Trước khi mở bán rộng, chốt thời hạn lưu dữ liệu, quy trình dọn tệp và theo dõi dung lượng.
- Trước khi mở cho lượng lớn người dùng, đo CPU Worker, hạn mức D1/R2 và số email mỗi ngày. Đặt giới hạn lưu lượng trên API đăng nhập, tạo thiệp, tải ảnh và thanh toán theo nhu cầu. Các bài kiểm thử local không xác nhận hạn mức tài khoản thật.
