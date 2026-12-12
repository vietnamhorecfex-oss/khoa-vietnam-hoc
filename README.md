# Cây Ý Tưởng — Ngành Việt Nam học

Next.js + Neon. Màn hình lớn hiển thị cây; điện thoại quét QR để gửi ý tưởng.

## Chạy

1. Tạo project trên Neon, chạy `db/schema.sql` trong SQL Editor.
2. `cp .env.example .env.local` rồi điền `DATABASE_URL` và `ADMIN_KEY` (mật khẩu trang quản trị).
3. `npm install && npm run dev` → mở http://localhost:3000
4. `npm test` — kiểm tra API từ chối dữ liệu xấu (không cần database)

## Đường dẫn

- `/` hoặc `/#cay` — màn hình lớn (phím **T** tổng kết, **F** toàn màn hình; rê chuột lên đầu trang để hiện nút)
- `/#ky` — form gửi ý tưởng (QR trỏ vào đây; điện thoại < 640px tự vào form)
- `/admin` — trang quản trị (cần `ADMIN_KEY`; chưa đặt thì không ai vào được):
  - tab **Ý tưởng**: xem ý tưởng mới, bấm **Ẩn** / **Hiện lại**; bấm **Xoá** để xoá hẳn (có hỏi lại, không khôi phục được); bấm **Xuất file Excel** để tải toàn bộ danh sách (họ tên, lớp/doanh nghiệp, ý tưởng, thời gian, trạng thái) dạng CSV
  - tab **Nội dung**: sửa mọi chữ trên giao diện (tiêu đề, nút, nhãn form, thông báo lỗi…). `**chữ**` = in đậm, Enter = xuống dòng; xoá trắng ô = về mặc định. Màn hình lớn tự cập nhật sau ~10 giây
- `/#tong-ket` — màn tổng kết, `/#demo` — tự thêm lá thử

## Trong lúc sự kiện

- **Ẩn ý tưởng không phù hợp:** mở `/admin` trên điện thoại người trực, bấm **Ẩn**. Hoặc dùng Neon > SQL Editor, màn hình tự cập nhật sau ~3 giây:
  `update leaves set hidden = true where id = 12;` (hiện lại: `= false`). Xem id: `select id, name, msg from leaves order by id desc;`
- **Sửa chữ trên giao diện:** `/admin` > **Nội dung** (lần đầu nhớ chạy lại `db/schema.sql` để có bảng `site_texts`).
- **Chống spam:** mỗi IP gửi tối đa 30 ý tưởng/phút (rộng vì cả hội trường chung wifi). Dựa vào header `x-forwarded-for` mà Vercel tự ghi; deploy nơi khác thì phải kiểm tra host có ghi đè header này không.
- Điện thoại mất mạng rồi bấm gửi lại: server nhận ra cùng một lần gửi (cột `cid`), không tạo lá trùng.
- Cây có 86 chỗ treo lá có tên; từ lá thứ 87, lá mới thay lá cũ ở cùng chỗ (số đếm vẫn đủ).
- Đã đổi `db/schema.sql`? Chạy lại cả file — các lệnh đều an toàn khi chạy nhiều lần.

QR lấy theo địa chỉ đang mở màn hình lớn, nên hãy mở bằng domain đã deploy (không phải localhost) để điện thoại quét được.

## Cấu trúc

- `app/page.jsx`, `app/globals.css` — giao diện (giữ nguyên từ bản HTML gốc)
- `public/qrcode.js` — thư viện vẽ QR (qrcode-generator 1.4.4), để sẵn trên server cho khỏi phụ thuộc CDN
- `public/tree.js` — hiệu ứng cây + gọi API
- `lib/texts.js` — danh sách chữ trên giao diện và chữ mặc định; thêm chữ mới thì khai báo ở đây
- `app/api/texts/route.js` — `GET` chữ hiện tại; `app/api/admin/texts/route.js` — admin đọc/lưu chữ đã sửa (bảng `site_texts`)
- `app/api/leaves/route.js` — `GET` danh sách, `POST` gửi ý tưởng
