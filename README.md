# Everus

Everus = ever + us, bên nhau mãi mãi. Thiệp cưới online tại [everus.io.vn](https://everus.io.vn).

## Cấu trúc

```
apps/
  home/          trang chủ everus.io.vn
  <ten-khach>/   thiệp của từng khách, mỗi khách một thư mục
```

Mỗi thư mục trong `apps/` là một app độc lập, build và deploy riêng, nên sửa thiệp của khách này không ảnh hưởng khách khác.

## Chạy

```bash
pnpm install
pnpm dev          # trang chủ, http://localhost:3000 (bận thì Next tự lấy cổng kế tiếp)
pnpm build        # build tất cả app
```

Chạy riêng một app: `pnpm --filter <ten-khach> dev`

## Thêm khách mới

1. Tạo `apps/<ten-khach>/` với `package.json` có `"name": "<ten-khach>"`.
2. Cho `tsconfig.json` kế thừa `../../tsconfig.base.json`.
3. Chạy `pnpm install` ở thư mục gốc.
4. Thêm `wrangler.jsonc`, deploy thành một Worker riêng, trỏ tên miền `<ten-khach>.everus.io.vn`.

## Deploy

Mỗi app là một Worker trên Cloudflare, cùng trỏ về repo này. Cấu hình nằm trong `apps/<app>/wrangler.jsonc`, `name` phải trùng tên Worker trên Cloudflare.

Trang chủ (Worker `everus`):

- Path: `/`
- Build command: `pnpm --filter home build`
- Deploy command: `npx wrangler deploy --config apps/home/wrangler.jsonc`

App `home` xuất HTML tĩnh ra `apps/home/out`, nên cũng đặt được lên hosting tĩnh bất kỳ.

## Sửa thông tin liên hệ

Điền số Zalo, link Facebook trong `apps/home/lib/site.ts`. Khi còn trống, trang chủ hiện "Sắp nhận đặt thiệp".
