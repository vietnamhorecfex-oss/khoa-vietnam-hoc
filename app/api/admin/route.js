import { neon } from '@neondatabase/serverless';
import { timingSafeEqual } from 'node:crypto';

export const dynamic = 'force-dynamic';
const db = () => neon(process.env.DATABASE_URL);

// Chưa đặt ADMIN_KEY thì từ chối tất cả; so sánh thời gian hằng để không đoán dần được mật khẩu
function allowed(req) {
  const want = Buffer.from(encodeURIComponent(process.env.ADMIN_KEY || '')), got = Buffer.from(req.headers.get('x-admin-key') || '');
  return want.length > 0 && want.length === got.length && timingSafeEqual(want, got);
}
const deny = () => Response.json({ error: 'Sai mật khẩu' }, { status: 401 });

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
