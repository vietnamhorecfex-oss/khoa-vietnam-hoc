import { neon } from '@neondatabase/serverless';
import { timingSafeEqual } from 'node:crypto';
import { merge } from './texts.js';

export const db = () => neon(process.env.DATABASE_URL);

// Chưa đặt ADMIN_KEY thì từ chối tất cả; so sánh thời gian hằng để không đoán dần được mật khẩu
export function allowed(req) {
  const want = Buffer.from(encodeURIComponent(process.env.ADMIN_KEY || '')), got = Buffer.from(req.headers.get('x-admin-key') || '');
  return want.length > 0 && want.length === got.length && timingSafeEqual(want, got);
}
export const deny = () => Response.json({ error: 'Sai mật khẩu' }, { status: 401 });

// Chữ admin đã sửa; database lỗi hoặc chưa có bảng thì trả {} để trang vẫn chạy bằng chữ mặc định
export async function savedTexts() {
  try {
    const rows = await db()`select key, value from site_texts`;
    return Object.fromEntries(rows.map(r => [r.key, r.value]));
  } catch (e) {
    console.error('Không đọc được site_texts, dùng chữ mặc định:', e.message);
    return {};
  }
}
export const getTexts = async () => merge(await savedTexts());
