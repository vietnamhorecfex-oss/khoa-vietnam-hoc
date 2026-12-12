import { db, allowed, deny } from '../../../lib/db.js';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  if (!allowed(req)) return deny();
  const rows = await db()`select id::text, name, org, msg, hidden, created_at from leaves order by id desc limit 300`;
  return Response.json(rows);
}

export async function POST(req) {
  if (!allowed(req)) return deny();
  const b = await req.json().catch(() => ({}));
  const id = Number(b?.id);
  if (!Number.isSafeInteger(id) || typeof b?.hidden !== 'boolean') return Response.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
  const [row] = await db()`update leaves set hidden = ${b.hidden} where id = ${id} returning id::text, hidden`;
  return row ? Response.json(row) : Response.json({ error: 'Không tìm thấy' }, { status: 404 });
}

// Xoá hẳn một ý tưởng (không khôi phục được); muốn giữ lại thì dùng Ẩn
export async function DELETE(req) {
  if (!allowed(req)) return deny();
  const b = await req.json().catch(() => ({}));
  const id = Number(b?.id);
  if (!Number.isSafeInteger(id)) return Response.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
  const [row] = await db()`delete from leaves where id = ${id} returning id::text`;
  return row ? Response.json(row) : Response.json({ error: 'Không tìm thấy' }, { status: 404 });
}
