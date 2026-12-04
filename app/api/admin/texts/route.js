import { db, allowed, deny, savedTexts } from '../../../../lib/db.js';
import { DEFAULTS, MAX_LEN } from '../../../../lib/texts.js';

export const dynamic = 'force-dynamic';

// Chỉ những chữ admin đã sửa (khoá → nội dung); khoá không có = đang dùng mặc định
export async function GET(req) {
  if (!allowed(req)) return deny();
  return Response.json(await savedTexts());
}

// Body: { khoá: "nội dung mới" | null }; null hoặc chuỗi rỗng = trả về mặc định
export async function PUT(req) {
  if (!allowed(req)) return deny();
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object' || Array.isArray(b)) return Response.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
  const set = [], del = [];
  for (const [k, v] of Object.entries(b)) {
    if (!Object.hasOwn(DEFAULTS, k)) return Response.json({ error: `Không có mục "${k}"` }, { status: 400 });
    if (v !== null && typeof v !== 'string') return Response.json({ error: `Mục "${k}" phải là chữ` }, { status: 400 });
    const t = (v || '').replace(/\r\n?/g, '\n').trim();
    if (t.length > MAX_LEN) return Response.json({ error: `Mục "${k}" dài quá ${MAX_LEN} ký tự` }, { status: 400 });
    if (!t || t === DEFAULTS[k]) del.push(k); else set.push([k, t]);
  }
  try {
    const sql = db();
    if (set.length || del.length) await sql.transaction([
      ...set.map(([k, t]) => sql`insert into site_texts (key, value) values (${k}, ${t})
        on conflict (key) do update set value = excluded.value, updated_at = now()`),
      ...(del.length ? [sql`delete from site_texts where key = any(${del})`] : []),
    ]);
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Không lưu được. Đã chạy lại db/schema.sql chưa?' }, { status: 500 });
  }
  return Response.json(await savedTexts());
}
