import { neon } from '@neondatabase/serverless';

export const dynamic = 'force-dynamic';
const db = () => neon(process.env.DATABASE_URL);
const clean = (v, n) => (typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, n); // mảng/object không thành chữ "[object Object]"
const PER_MINUTE = 30; // rộng vì cả hội trường dùng chung wifi = chung một IP

export async function GET() {
  const rows = await db()`select id::text, name, org, msg from leaves where not hidden order by id`;
  return Response.json(rows);
}

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const name = clean(b?.name, 40), org = clean(b?.org, 70), msg = clean(b?.msg, 300);
  const cid = clean(b?.cid, 40) || null; // mã điện thoại tạo cho mỗi lần gửi; gửi lại cùng mã thì không tạo lá mới
  if (!name || !msg) return Response.json({ error: 'Thiếu họ tên hoặc ý tưởng' }, { status: 400 });
  // Vercel tự ghi IP thật của khách vào x-forwarded-for; chạy local thì rỗng
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  // shortcut: đếm rồi chèn trong một câu, nhiều request cùng lúc có thể vượt giới hạn vài lá; đủ để chặn script gửi hàng loạt
  // "old" đọc dữ liệu trước câu lệnh: có thì là lần gửi lại, trả số cũ. CTE không thấy dòng vừa chèn nên đếm id nhỏ hơn + 1
  const [row] = await db()`
    with ins as (
      insert into leaves (name, org, msg, ip, cid)
      select ${name}, ${org}, ${msg}, ${ip}, ${cid}
      where (select count(*) from leaves where ip = ${ip} and created_at > now() - interval '1 minute') < ${PER_MINUTE}
      on conflict (cid) do nothing
      returning id),
    old as (select id from leaves where cid = ${cid})
    select (select count(*) from leaves where id < x.id and not hidden)::int + 1 as no
    from (select id from ins union all select id from old) x limit 1`;
  if (!row) return Response.json({ error: 'Gửi quá nhanh' }, { status: 429 });
  return Response.json(row);
}
