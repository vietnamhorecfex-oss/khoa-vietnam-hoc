import { getTexts } from '../../../lib/db.js';

export const dynamic = 'force-dynamic';

// Màn hình lớn hỏi định kỳ để chữ admin vừa sửa hiện ra mà không cần tải lại trang
export async function GET() {
  return Response.json(await getTexts());
}
