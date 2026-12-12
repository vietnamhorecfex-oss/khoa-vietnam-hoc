import { db, allowed, deny } from '../../../../lib/db.js';

export const dynamic = 'force-dynamic';

// giờ Việt Nam, dạng 12/12/2026 10:09
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
const time = d => fmt.format(d).replace(',', '');
// Ô bắt đầu bằng = + - @ bị Excel hiểu là công thức; thêm ' để giữ nguyên là chữ
const cell = v => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

// Toàn bộ ý tưởng (kể cả đã ẩn) thành file CSV mở được bằng Excel / Google Sheets
export async function GET(req) {
  if (!allowed(req)) return deny();
  const rows = await db()`select id, name, org, msg, hidden, created_at from leaves order by id`;
  const lines = [['STT', 'Họ và tên', 'Lớp / Doanh nghiệp', 'Ý tưởng', 'Thời gian gửi', 'Trạng thái']]
    .concat(rows.map((r, i) => [i + 1, r.name, r.org, r.msg, time(new Date(r.created_at)), r.hidden ? 'Đã ẩn' : 'Đang hiện']));
  // ﻿ để Excel nhận đúng chữ có dấu
  const csv = '﻿' + lines.map(l => l.map(cell).join(',')).join('\r\n') + '\r\n';
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' } });
}
