# Everus · Quản lý component và bán gói thiệp cưới

> Đây là bản nghiên cứu ban đầu. Phiên bản đã triển khai trong repo dùng Next.js xuất tĩnh, Hono, Better Auth, Drizzle, D1 và R2 trên Cloudflare. Các lựa chọn Supabase, Node.js server và schema chi tiết bên dưới thuộc phương án thiết kế trước khi chốt stack. Xem [cách chạy bản hiện tại](../README.md) và [hướng dẫn triển khai](trien-khai-studio.md).

## 1. Một thiệp được tạo như thế nào?

Minh Anh chọn mẫu **Vườn yêu**, nhập thông tin hai nhà, thêm hai buổi tiệc và tải ảnh. Sau đó cô đổi riêng phần mở đầu sang **Phong bì mở thư**. Ảnh và lịch cưới giữ nguyên. Nếu kiểu mở thư thuộc gói Pro, cô có thể xem thử và lưu nháp. Khi muốn gửi thiệp, cô có hai lựa chọn là mua Pro cho thiệp này hoặc đổi lại phần mở đầu miễn phí. Nếu đã gửi link từ trước, khách vẫn xem bản cũ đến khi cô bấm xuất bản lần nữa.

Để làm được vậy, **mỗi thiệp là một bản ghi có nội dung và danh sách các phần theo thứ tự**. Mọi thiệp dùng chung một ứng dụng. Developer viết các kiểu hiển thị bằng React. Superadmin chọn kiểu nào được mở bán, thuộc gói nào và phối chúng thành mẫu. Chủ thiệp chọn mẫu, thay từng phần, sắp xếp và điền nội dung.

### Hiện trạng trong repo

- [README](../README.md) mô tả mỗi khách một app và một Worker. Cách này có thể giữ cho đơn thiết kế riêng. Với khách tự tạo thiệp, tạo bản ghi mới sẽ tránh phải build và deploy theo từng đơn.
- [Trang chủ](../apps/home/app/page.tsx) đang nhận đặt qua Zalo. [Cấu hình Next.js](../apps/home/next.config.ts) xuất tĩnh và [Worker](../apps/home/wrangler.jsonc) chỉ phục vụ thư mục `out`. Next.js [liệt kê giới hạn của static export](https://nextjs.org/docs/app/guides/static-exports#unsupported-features), bao gồm route động chưa biết khi build.
- [Ba mẫu hiện tại](../apps/home/components/invitations.tsx) cùng dùng `Cover` và `Preview`. Tên và ngày nằm trong mảng mẫu, giờ và địa chỉ viết trực tiếp trong JSX, RSVP chỉ lưu trong React state. Có thể tận dụng ảnh, màu, font và bố cục này để thử bộ dựng đầu tiên.

### Cơ sở lựa chọn

| Tham khảo | Điều nên áp dụng cho Everus |
| --- | --- |
| [Shopify JSON templates](https://shopify.dev/docs/storefronts/themes/architecture/templates/json-templates) và [Sections](https://shopify.dev/docs/storefronts/themes/architecture/sections) | Mẫu lưu thứ tự và cấu hình từng phần. Cho phép thêm, ẩn, đổi vị trí theo những quy tắc xác định trước. |
| [Puck ComponentConfig](https://puckeditor.com/docs/editor/api-reference/configuration/component-config) | Mỗi kiểu có trường chỉnh sửa, giá trị mặc định và hàm hiển thị. Có thể thử Puck nếu sau này cần sửa trực tiếp trên vùng xem trước. |
| [Payload Blocks](https://payloadcms.com/docs/fields/blocks) | Một CMS có thể quản lý danh sách khối với cấu trúc khác nhau. Cân nhắc nếu đội biên tập cần quản lý nhiều loại nội dung ngoài thiệp. |
| [Ziu Love](https://ziulove.com/pricing), [Remember](https://remember.vn/goi-dich-vu), [Gửi Thương](https://www.guithuong.com/thiep-cuoi/) | Ziu Love phân gói theo mẫu và hạn mức. Remember có lựa chọn trả một lần. Gửi Thương cho lưu nháp trước khi chọn gói xuất bản. Đây là các ví dụ sản phẩm, chưa phải bằng chứng về mức giá phù hợp cho Everus. |

**Chọn cho MVP** · Tự làm danh sách các phần với nút lên/xuống, bộ chọn kiểu, form và xem trước trên điện thoại. Chỉ cho tùy chỉnh các thuộc tính đã định nghĩa. Phạm vi này giúp kiểm soát bố cục, dễ đổi mẫu và kiểm thử hơn một trình kéo thả tự do. Có thể thay giao diện editor sau này mà vẫn giữ định dạng thiệp.

## 2. Quản lý component ở đâu?

| Khái niệm | Ví dụ | Ai quản lý |
| --- | --- | --- |
| Loại phần (section) | `intro`, `hero`, `event`, `map`, `counter` | Developer quy định loại dữ liệu, vị trí và số lần được dùng |
| Kiểu hiển thị (variant) | `intro.simple`, `intro.envelope` | Developer đăng ký mã, phiên bản, form, kiểm tra dữ liệu và React component |
| Danh mục | “Phong bì mở thư”, ảnh xem thử, trạng thái bán, thứ tự | Superadmin quản lý trong database |
| Cấu hình có sẵn (preset) | Phong bì đỏ, phong bì hồng, cùng dùng `intro.envelope` | Superadmin phối màu, chọn font và giá trị mặc định trong giới hạn cho phép |
| Mẫu thiệp (template) | Vườn yêu gồm một bảng màu và danh sách các phần kèm preset | Superadmin lưu phiên bản mẫu. Khi chọn, chủ thiệp nhận một bản sao |
| Phần trên thiệp (instance) | Hai phần `event.card` có ID riêng, mỗi phần trỏ tới một buổi tiệc | Chủ thiệp bật, tắt, thay kiểu và sắp xếp |
| Quyền của gói | Dùng `intro.envelope`, tối đa bao nhiêu ảnh, có gửi email hay không | Superadmin cấu hình theo phiên bản gói, backend kiểm tra |

**Quy tắc phân loại** · Đổi màu hoặc font thì tạo preset. Đổi bố cục hay hành vi, ví dụ chạm phong bì để mở, thì viết variant. Thêm một buổi lễ thì tạo thêm dữ liệu sự kiện. Gửi mail là dịch vụ chạy nền, có thể bán riêng với giao diện bộ đếm.

### Thư viện trong code và danh mục trong database

Mỗi variant có một khóa ổn định và phiên bản, ví dụ `intro.envelope@1`. Trong code, khai báo các phần sau cùng nhau.

| Thành phần | Trách nhiệm |
| --- | --- |
| `key`, `version`, `section` | Định danh, chọn đúng kiểu và kiểm tra khả năng thay thế |
| `propsSchema`, `defaults`, `fields` | Giới hạn kiểu dữ liệu và độ dài, tạo form chọn màu, chữ, ảnh hoặc sự kiện. Có thể dùng Zod để kiểm tra ở cả client và server |
| `bindings`, `constraints` | Dữ liệu dùng chung mà phần này cần, số lần lặp, vị trí hợp lệ và các điều kiện bắt buộc |
| `render`, `migrate` | Dựng giao diện và chuyển dữ liệu cũ sang phiên bản mới khi cần |

1. Developer thêm variant cùng dữ liệu mẫu và bài kiểm thử. Tách khai báo thuần dữ liệu khỏi phần React để backend kiểm tra mà không cần tải editor.
2. Sau khi triển khai thành công, lệnh đồng bộ đọc danh sách khai báo, thêm các khóa mới ở trạng thái `draft`. Khóa duy nhất là cặp `(key, version)`. Chạy lại không ghi đè tên, gói hay trạng thái mà admin đã chỉnh. Báo lỗi nếu bản phát hành thiếu kiểu đang được sử dụng.
3. Superadmin xem thử trên mobile, đặt tên, thumbnail, chọn các gói rồi kích hoạt. Danh mục chỉ cho chọn khóa đã có trong code. Không nhập JSX, HTML, CSS hoặc script tùy ý từ trang quản trị.
4. Editor và trang khách mời dùng cùng `InvitationRenderer`. Chỉ nạp hiệu ứng khi có phần tương ứng. Editor thêm công cụ chỉnh sửa bên ngoài renderer. Bản xem thử vô hiệu hóa hành động ghi thật như gửi RSVP.

### Ví dụ dữ liệu một bản nháp

Đây là ví dụ rút gọn cho thiệp hai buổi. Thứ tự mảng quyết định thứ tự hiển thị. Tên, ảnh và ngày chỉ nhập một lần. Mỗi bản đồ lấy địa chỉ từ chính sự kiện mà nó tham chiếu.

```json
{
  "schemaVersion": 1,
  "theme": { "palette": "garden", "font": "serif" },
  "content": {
    "couple": ["Minh Anh", "Hoàng Nam"],
    "coverAssetId": "photo_01",
    "timeZone": "Asia/Ho_Chi_Minh",
    "weddingEventId": "le",
    "events": [
      { "id": "le", "title": "Lễ thành hôn", "startsAt": "2027-12-18T09:00:00+07:00", "address": "12 Tràng Thi, Hà Nội" },
      { "id": "tiec", "title": "Tiệc cưới", "startsAt": "2027-12-18T18:00:00+07:00", "address": "44 Lý Thường Kiệt, Hà Nội" }
    ]
  },
  "sections": [
    { "id": "s1", "key": "intro.envelope", "version": 1, "props": { "color": "rose" } },
    { "id": "s2", "key": "hero.single", "version": 1, "props": {} },
    { "id": "s3", "key": "event.card", "version": 1, "props": { "eventId": "le" } },
    { "id": "s4", "key": "map.link", "version": 1, "props": { "eventId": "le" } },
    { "id": "s5", "key": "event.card", "version": 1, "props": { "eventId": "tiec" } },
    { "id": "s6", "key": "map.link", "version": 1, "props": { "eventId": "tiec" } },
    { "id": "s7", "key": "counter.simple", "version": 1, "props": {} }
  ]
}
```

Khi thay kiểu, giữ ID của phần và dữ liệu dùng chung. Chỉ chuyển thuộc tính tương thích, lấy mặc định cho thuộc tính mới. Nếu một phần sắp bị bỏ, cho người dùng xem thay đổi và hoàn tác. Không xóa ảnh gốc khi đổi mẫu. Khi xóa một buổi lễ, báo các phần bị ảnh hưởng và yêu cầu chọn lại mốc cưới nếu cần.

## 3. Superadmin và phân quyền theo gói

### Ma trận gói khởi điểm

| Phần | Free | Pro bổ sung |
| --- | --- | --- |
| Mở đầu | Lời mời tĩnh | Phong bì mở thư |
| Ảnh chính và album | Ảnh bìa, lưới cơ bản | Trình chiếu, bố cục tạp chí |
| Thông tin hai nhà | Hai nhóm thông tin | Bố cục đối xứng, họa tiết riêng |
| Thời gian, địa điểm | Các buổi lễ và tiệc dạng thẻ | Lịch trình theo dòng thời gian |
| Google Maps | Nút chỉ đường riêng cho mỗi buổi | Thẻ địa điểm có ảnh và nút chỉ đường |
| Bộ đếm | Đếm ngược và đếm ngày đã cưới | Kiểu lịch lật |
| Dịch vụ | Link riêng, RSVP cơ bản khi triển khai | Email kỷ niệm nếu chủ thiệp đăng ký nhận |

Đề xuất ban đầu là **mua một lần cho từng thiệp**, gồm cả các sự kiện của hai nhà. Một tài khoản có thể giữ một thiệp Pro và một thiệp Free. Chưa cần mua lẻ từng phần. Trước khi bán, cần công bố riêng thời hạn chỉnh sửa, duy trì link, lưu ảnh và gửi email, nhất là khi ngày kỷ niệm đầu tiên nằm sau ngày hết hạn link.

### Bốn màn hình quản trị

1. **Thư viện component** · Lọc theo loại, xem thử từng phiên bản, sửa tên, ảnh và thứ tự, xem số thiệp đang dùng. Vòng đời `draft → active → retired`. Khi ngừng cung cấp, ẩn khỏi lựa chọn mới và giữ đường hiển thị cũ. Với bản nháp cũ, gợi ý thay thế nếu chưa từng xuất bản hoặc chưa mua quyền.
2. **Mẫu thiệp** · Ghép các phần, chọn preset, sắp xếp, kiểm tra ở chiều rộng điện thoại, lưu phiên bản. Tự suy ra gói phù hợp từ các phần đang bật và hạn mức. Nếu không gói nào đáp ứng thì chặn mở bán mẫu. Luôn có ít nhất một mẫu dùng trọn vẹn với Free.
3. **Gói và quyền** · Ma trận từng variant × từng gói, cột hạn mức số ảnh và tính năng dịch vụ. Cho xem trước số mẫu bị ảnh hưởng trước khi áp dụng. Mỗi lần thay đổi tạo phiên bản gói mới. Gán quyền theo khóa variant, phiên bản render phục vụ tương thích dữ liệu. Nếu bán một nâng cấp riêng, cấp khóa mới.
4. **Thiệp và đơn hàng** · Tra theo link, xem trạng thái, phiên bản đã đăng, xử lý giao dịch, cấp quyền hỗ trợ có lý do và thời hạn. Ghi nhật ký người thao tác, thời điểm, giá trị trước và sau. Tách thao tác ngừng bán khỏi ẩn khẩn cấp do lỗi hoặc vi phạm.

### Quy tắc cần giữ khi gói thay đổi

- Backend tính quyền từ thiệp và đơn đã thanh toán. Với Free dùng chính sách hiện hành cho lựa chọn mới. Với Pro giữ phiên bản quyền đã mua trong thời hạn cam kết. Nếu muốn tặng thêm quyền, thêm quyền có ghi nhận cho nhóm đã mua.
- Ví dụ admin chuyển `intro.envelope` từ Free sang Pro. Thiệp Free đã đăng vẫn hiện phong bì. Để khách được sửa địa chỉ, cho phép giữ đúng phần đã đăng theo `invitationId + instanceId + key`. Không cho nhân bản quyền này sang thiệp khác hay thêm một phần mới bị khóa. Thông báo trước nếu việc gỡ rồi đăng lại sẽ làm mất quyền giữ kiểu cũ.
- Bản nháp được dùng thử phần Pro. Khi xuất bản, server kiểm tra từng phần đang bật, hạn mức và tính năng. Trả danh sách lỗi theo ID, ví dụ `s1 → intro.envelope → cần Pro → có thể đổi sang intro.simple`. Chỉ đổi nếu người dùng đồng ý. Phần đang ẩn không đi vào dữ liệu công khai. Giới hạn tải ảnh và gửi email được kiểm tra tại chính API của dịch vụ đó.
- Thiệp đã đăng đọc phiên bản đã xuất bản, không tính lại quyền mua mỗi lần khách xem. Hết hạn link hay hoàn tiền là quy trình riêng theo điều khoản đã bán. Nên giữ bản nháp và thông báo trước khi có thay đổi ảnh hưởng link.

## 4. Backend và xuất bản

### Cấu trúc triển khai đề xuất

Giữ nguyên Worker trang chủ. Thêm một app [Next.js trên Node.js](https://nextjs.org/docs/app/getting-started/deploying#nodejs-server) cho editor, admin, trang khách mời và [API Route Handlers](https://nextjs.org/docs/app/guides/backend-for-frontend). Đây là một dịch vụ động mới cần nơi chạy Node.js. Nếu muốn chạy hoàn toàn trên Workers, thử trước luồng đăng nhập, SSR, upload và SDK thanh toán trên runtime đó. [Hướng dẫn Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) hiện ghi vinext ở giai đoạn beta.

```text
apps/home                  Trang giới thiệu tĩnh hiện tại
apps/studio                Editor, superadmin, trang khách mời, API
packages/invitations       Schema, thư viện React, renderer, mẫu thử
apps/studio/server         Kiểm tra quyền, xuất bản, đơn hàng, gửi thư
```

Khi triển khai, thêm `packages/*` vào [pnpm-workspace.yaml](../pnpm-workspace.yaml). Trang chủ có thể lấy ba mẫu thử từ package chung. Chỉ tách backend thành service riêng khi có nhu cầu vận hành độc lập.

Đề xuất dùng Supabase cho [đăng nhập](https://supabase.com/docs/guides/auth), PostgreSQL, [lưu ảnh](https://supabase.com/docs/guides/storage/security/access-control) và [lịch chạy nền](https://supabase.com/docs/guides/cron). Dùng [JSONB](https://supabase.com/docs/guides/database/json) cho bố cục linh hoạt, dữ liệu cần ràng buộc và đối soát đặt trong bảng quan hệ.

| Nhóm bảng dự kiến | Chức năng và ràng buộc chính |
| --- | --- |
| `invitations`, `drafts` | Chủ sở hữu, slug duy nhất, trạng thái link, `published_revision_id`, bản nháp JSONB và số phiên bản để phát hiện hai tab cùng sửa |
| `revisions`, `media` | Mỗi lần đăng tạo bản bất biến chỉ chứa dữ liệu được công khai. Ảnh thuộc một thiệp, có trạng thái xử lý. Giữ tệp còn được phiên bản hợp lệ tham chiếu |
| `component_catalog`, `templates` | Metadata theo khóa và phiên bản. Mẫu có phiên bản riêng với theme, các phần và giá trị mặc định |
| `plan_versions`, `plan_components` | Giá, tiền tệ, hạn mức, tính năng, thời hạn và các khóa variant được phép dùng trong từng phiên bản gói |
| `orders`, `payment_events`, `entitlements` | Đơn gắn thiệp và phiên bản gói. Mã đơn và mã giao dịch theo nhà cung cấp là duy nhất. Mỗi đơn đã trả chỉ cấp quyền một lần |
| `email_subscriptions`, `email_deliveries` | Người nhận đã xác minh, đồng ý nhận, mốc gửi tiếp theo và lịch sử theo năm |
| `admin_roles`, `audit_log` | Vai trò được cấp ở phía server và lịch sử thay đổi quyền, giá, trạng thái |

### Các bước từ bản nháp đến link

1. `POST /api/invitations` sao chép mẫu vào bản nháp. `PUT /api/invitations/:id/draft` kiểm tra chủ sở hữu, cấu trúc, dung lượng, phiên bản đang sửa. Trả `409` nếu có thay đổi mới hơn. Cho lưu bản chưa điền đủ.
2. `POST /api/invitations/:id/publish` đọc đúng phiên bản nháp vừa được duyệt. Server kiểm tra dữ liệu bắt buộc, mốc thời gian, ID duy nhất, tham chiếu sự kiện, kiểu đã đăng ký, quyền, ảnh và hạn mức. Từ chối khóa lạ hoặc thuộc tính ngoài schema. Nếu thiếu quyền, trả `403` cùng các phần cần xử lý, giữ nguyên link cũ.
3. Trong một giao dịch, kiểm tra lại phiên bản nháp và quyền, chốt theme, giá trị mặc định, phiên bản component và dữ liệu công khai. Tạo revision rồi đổi con trỏ bản đang phát hành. Lỗi ở bước nào cũng không làm lộ bản dang dở. Khi cần khôi phục, kiểm tra quyền và tài nguyên trước khi xuất bản lại.
4. Khách mở `thiep.everus.io.vn/minh-anh-hoang-nam`. App lấy revision công khai theo slug, dựng HTML và thẻ chia sẻ từ dữ liệu công khai. Khi sửa thiệp, giữ nguyên URL. Với phiên bản đầu dùng truy vấn trực tiếp, khi thêm cache cần xóa cache lúc đăng hoặc ẩn thiệp. Không cho người khác nhận lại slug cũ đã gửi.
5. Link trên là link chung cho một thiệp. Ai có link đều có thể xem và chuyển tiếp. Nếu cần riêng tư, thêm mã truy cập. Link theo tên từng khách có thể dùng token ngẫu nhiên thay cho đưa họ tên vào URL. Dạng `minhanh-hoangnam.everus.io.vn` đang ghi trong FAQ có thể hỗ trợ qua [Cloudflare wildcard route](https://developers.cloudflare.com/workers/configuration/routing/routes/) cùng DNS phù hợp. Dành riêng các tên hệ thống. Cập nhật FAQ nếu ra mắt với link dạng đường dẫn.

**Bảo vệ dữ liệu** · Kiểm tra quyền trên mỗi API và áp dụng [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) cho hàng dữ liệu của từng chủ thiệp. Chặn client ghi trực tiếp bảng quyền, thanh toán hoặc bản công khai. Không gửi khóa đặc quyền tới trình duyệt. Dùng [bucket riêng tư và URL có hạn](https://supabase.com/docs/guides/storage/buckets/fundamentals), lưu ID ảnh trong revision, chỉ cấp URL cho ảnh thuộc đúng phiên bản đang hiển thị. Kiểm tra [loại tệp, kích thước và nội dung ảnh](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), bỏ metadata vị trí. Dùng danh sách trường được phép công khai để loại email tài khoản, đơn hàng, dữ liệu phần ẩn và RSVP. Xem thêm [OWASP về kiểm tra quyền](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).

**Tương thích phiên bản** · Bản đã đăng trỏ tới `intro.envelope@1`. Khi ra bản 2, giữ renderer v1 và tài nguyên tương ứng. Chỉ nâng cấp bản nháp sau khi chuyển dữ liệu, xem trước và xác nhận. Chặn xóa v1 nếu vẫn còn bản cần dùng. Kiểm thử ảnh chụp các mẫu cũ vì sửa CSS chung cũng có thể làm thay đổi thiệp đã đăng.

## 5. Thanh toán, bản đồ và kỷ niệm

### Thanh toán một lần

Với khách tại Việt Nam, có thể thử [payOS NodeJS SDK](https://payos.vn/docs/sdks/back-end/node/) và [API webhook](https://payos.vn/docs/api/).

1. Chủ thiệp chọn gói. Server tra giá, chốt phiên bản gói, số tiền và thiệp trong đơn `pending`, rồi tạo link thanh toán. Không nhận giá do client gửi.
2. Trang quay về chỉ hiển thị trạng thái lấy từ server. Backend xác thực webhook bằng SDK, đối chiếu trạng thái thành công, mã đơn, số tiền, tiền tệ và mã liên kết thanh toán với đơn đã lưu.
3. Trong một giao dịch, ghi nhận sự kiện, chuyển đơn sang `paid` và cấp quyền cho đúng thiệp. Webhook trùng trả thành công sau khi nhận ra sự kiện đã xử lý. Dữ liệu lệch chuyển sang đối soát. Có tác vụ tra cứu đơn chờ quá lâu qua API nhà cung cấp.
4. Editor tải lại quyền và mời người dùng xuất bản. Thanh toán xong vẫn giữ nháp riêng cho đến khi chủ thiệp đồng ý công khai.

### Đếm ngược và đếm ngày đã cưới

Cho chủ thiệp chọn một sự kiện làm mốc chính, mặc định theo múi giờ `Asia/Ho_Chi_Minh`. Dùng cùng một hàm tính thời gian cho mọi kiểu bộ đếm. Ví dụ dưới đây chọn quy ước đếm theo ngày lịch địa phương.

| Theo giờ Việt Nam | Kết quả với lễ lúc 09:00 ngày 18/12/2027 |
| --- | --- |
| 08:59 ngày 18/12 | Còn 1 phút |
| Từ 09:00 đến hết ngày 18/12 | Hôm nay là ngày cưới của chúng mình |
| 00:00 ngày 19/12 | Đã cưới 1 ngày |
| Ngày 18/12/2028 | Kỷ niệm 1 năm ngày cưới · 366 ngày |

Trước giờ lễ, lấy chênh lệch giữa hai thời điểm. Sau lễ, lấy chênh lệch ngày lịch theo múi giờ thiệp. Tính lại khi người xem trở lại tab. Không cần lịch chạy nền cho từng giây hoặc ghi số ngày vào database. Với bản đồ, dùng [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) với `api=1` và địa chỉ đã mã hóa, không cần API key cho liên kết mở Maps.

### Email kỷ niệm

Chỉ gửi cho chủ thiệp đã xác nhận địa chỉ và chủ động bật nhận thư. Lấy ngày cưới từ phiên bản đã xác nhận, lưu mốc riêng tư và tính `next_send_at` theo giờ địa phương, ví dụ 08:00 ngày kỷ niệm từ năm sau. Khi đổi ngày cưới và đăng lại, cập nhật lịch. Với ngày 29/2 có thể đề xuất 28/2 trong năm thường và cho chủ thiệp xác nhận.

Dùng một tác vụ chạy định kỳ tìm thư đến hạn. Kiểm tra lại quyền và đồng ý nhận trước khi gửi, hỗ trợ hủy nhận. Đặt khóa duy nhất `(invitation_id, recipient_id, anniversary_year)` và giữ trạng thái gửi bền vững. Khi thử lại, dùng cùng khóa chống trùng ở nhà cung cấp. [Resend](https://resend.com/docs/dashboard/emails/idempotency-keys) chỉ giữ khóa 24 giờ, nên cần đối soát khi kết quả gửi chưa rõ sau khoảng này. Khi xóa thiệp, dừng lịch và xử lý dữ liệu theo chính sách đã công bố.

## 6. Nên triển khai theo thứ tự nào?

| Mốc | Điều kiện nghiệm thu |
| --- | --- |
| 1 · Dựng thử bằng dữ liệu mẫu | Hiển thị lại ba mẫu hiện có. Đổi được hai kiểu intro, thay màu và đổi thứ tự phần. Sửa một địa chỉ cập nhật cả lịch và bản đồ. Không làm mất ảnh khi đổi mẫu |
| 2 · Bản nháp và link thật | Tạo tài khoản, tải ảnh, lưu nháp, xem thử và xuất bản. Hai tài khoản không sửa được dữ liệu của nhau. Sửa nháp không ảnh hưởng link cũ. Thử chia sẻ trên Zalo và Messenger |
| 3 · Admin và gói | Admin tự phối mẫu và gán quyền. Dùng quyền thử nghiệm để kiểm tra Free/Pro trước khi kết nối cổng thanh toán. Sửa request thủ công cũng bị từ chối khi vượt gói. Đổi giá hoặc ngừng bán không làm hỏng link cũ |
| 4 · Bán gói | Webhook hợp lệ cấp đúng một lần. Sai số tiền, sự kiện trùng, giao dịch đến muộn và redirect giả đều có kiểm thử. Nâng cấp thiệp A không mở khóa thiệp B |
| 5 · Sau cưới | Kiểm thử bộ đếm tại giờ lễ, nửa đêm, năm nhuận và khi xem từ nước ngoài. Thử gửi lại job, đổi ngày cưới và hủy nhận email |

**Bắt đầu với một luồng hoàn chỉnh** · Dùng cùng dữ liệu của Minh Anh và Hoàng Nam, đổi `intro.simple` sang `intro.envelope`, xem lý do chưa thể đăng, cấp Pro thử nghiệm rồi xuất bản lại trên cùng URL. Nếu luồng này chạy được với hai kiểu mở đầu, có thể áp dụng cùng cách quản lý cho album, bản đồ và bộ đếm.
