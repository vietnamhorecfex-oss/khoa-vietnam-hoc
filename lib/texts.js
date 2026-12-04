// Mọi chữ hiển thị trên giao diện. Admin sửa ở /admin > Nội dung; ô để trống thì dùng giá trị mặc định ở đây.
// Trong nội dung: **chữ** = in đậm, xuống dòng = xuống dòng.
export const FIELDS = [
  ['Tiêu đề chung', [
    ['pageTitle', 'Tên tab trình duyệt', 'Chung tay kết nối, đưa Việt Nam học vươn xa'],
    ['org', 'Dòng nhỏ trên tiêu đề', 'NGÀNH VIỆT NAM HỌC'],
    ['title1', 'Tiêu đề — phần 1', 'CHUNG TAY KẾT NỐI,'],
    ['title2', 'Tiêu đề — phần 2 (chữ nghiêng)', 'Đưa Việt Nam học vươn xa'],
  ]],
  ['Màn hình lớn', [
    ['sub', 'Dòng giới thiệu dưới tiêu đề', 'Mỗi ý tưởng là một chiếc lá — cùng vun đắp ngành Việt Nam học vươn cao'],
    ['thanks', 'Dòng giới thiệu ở màn tổng kết', 'Trân trọng cảm ơn thầy cô, sinh viên và doanh nghiệp đã góp ý tưởng xây dựng ngành 🌿'],
    ['btnFinal', 'Nút “Tổng kết”', 'Tổng kết'],
    ['btnBack', 'Nút quay lại từ màn tổng kết', 'Quay lại'],
    ['liveWait', 'Trạng thái: đang kết nối', 'ĐANG KẾT NỐI'],
    ['liveOn', 'Trạng thái: đã kết nối', 'TRỰC TIẾP'],
    ['liveOff', 'Trạng thái: mất kết nối', 'MẤT KẾT NỐI'],
    ['qrText', 'Chữ dưới mã QR', 'Quét mã để **góp ý tưởng**'],
    ['empty', 'Chữ trên cây khi chưa có ý tưởng', 'Hãy là người đầu tiên góp một ý tưởng…'],
    ['boardLabel', 'Nhãn cạnh số đếm (khung bên phải)', 'ý tưởng\nxây dựng ngành'],
    ['boardEmpty', 'Khung bên phải khi chưa có ý tưởng', 'Chưa có ý tưởng nào — quét mã QR để gửi ý tưởng đầu tiên.'],
    ['total', 'Chữ cạnh tổng số ở cuối màn hình', 'ý tưởng đã được gửi gắm để xây dựng ngành Việt Nam học'],
    ['toast', 'Thông báo khi có lá mới (sau tên người gửi)', 'vừa góp một ý tưởng'],
    ['anon', 'Tên hiển thị khi thiếu tên', 'Ẩn danh'],
  ]],
  ['Form điện thoại', [
    ['lblName', 'Nhãn ô họ tên', 'Họ và tên'],
    ['phName', 'Chữ mờ trong ô họ tên', 'Nguyễn Văn A'],
    ['lblOrg', 'Nhãn ô lớp / doanh nghiệp', 'Lớp (hoặc tên doanh nghiệp)'],
    ['phOrg', 'Chữ mờ trong ô lớp / doanh nghiệp', 'VD: tên lớp hoặc tên công ty'],
    ['lblMsg', 'Nhãn ô ý tưởng', 'Ý tưởng / góp ý của bạn'],
    ['phMsg', 'Chữ mờ trong ô ý tưởng', 'Bạn muốn ngành Việt Nam học làm gì để ngày càng vươn cao?'],
    ['btnSend', 'Nút gửi', 'GỬI Ý TƯỞNG 🌿'],
    ['sending', 'Nút gửi khi đang gửi', 'Đang gửi…'],
    ['errName', 'Lỗi: thiếu họ tên', 'Vui lòng nhập họ và tên.'],
    ['errMsg', 'Lỗi: thiếu ý tưởng', 'Vui lòng nhập ý tưởng của bạn.'],
    ['errFast', 'Lỗi: gửi quá nhanh', 'Bạn gửi hơi nhanh, vui lòng thử lại sau một phút.'],
    ['errNet', 'Lỗi: mất mạng', 'Chưa gửi được. Vui lòng kiểm tra mạng và thử lại.'],
  ]],
  ['Màn gửi thành công', [
    ['okTitle', 'Dòng trên cùng', 'GỬI THÀNH CÔNG'],
    ['okNoLabel', 'Chữ trước số lá', 'Lá số'],
    ['okText', 'Lời nhắn', 'Ý tưởng của bạn đã trở thành một chiếc lá trên **Cây Ý Tưởng**.\nHãy nhìn lên màn hình lớn nhé! ✨'],
    ['okAgain', 'Nút gửi thêm', 'Gửi thêm ý tưởng'],
    ['okView', 'Liên kết xem cây', 'Xem cây'],
  ]],
];

export const DEFAULTS = Object.fromEntries(FIELDS.flatMap(([, f]) => f.map(([k, , d]) => [k, d])));
export const MAX_LEN = 500;

// Giá trị đã lưu đè lên mặc định; khoá lạ hoặc chuỗi rỗng bị bỏ qua
export function merge(saved) {
  const out = { ...DEFAULTS };
  for (const [k, v] of Object.entries(saved || {})) if (k in DEFAULTS && typeof v === 'string' && v.trim()) out[k] = v;
  return out;
}

// **đậm** và xuống dòng → các mảnh [chữ, đậm?] theo từng dòng; dùng chung cho React và public/tree.js (bản chép)
export function rich(s) {
  return String(s).split('\n').map(line => line.split('**').map((t, i) => [t, i % 2 === 1]).filter(([t]) => t));
}
