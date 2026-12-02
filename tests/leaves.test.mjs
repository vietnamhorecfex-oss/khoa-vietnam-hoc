// Kiểm tra cổng nhận dữ liệu từ người lạ: các trường hợp này bị từ chối trước khi chạm tới database.
import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../app/api/leaves/route.js';

const post = body => POST(new Request('http://x/api/leaves', { method: 'POST', body }));

test('từ chối khi thiếu họ tên hoặc ý tưởng, hoặc dữ liệu không phải JSON', async () => {
  for (const body of ['{"name":"   ","msg":"ý tưởng"}', '{"name":"An","msg":"\n\t "}', '{}', 'null', 'không phải json', '{"name":["a"],"msg":{}}'])
    assert.equal((await post(body)).status, 400, body);
});

test('trang quản trị từ chối khi sai hoặc thiếu mật khẩu, kể cả khi chưa đặt ADMIN_KEY', async () => {
  const { GET, POST: SET } = await import('../app/api/admin/route.js');
  const req = (key, body) => new Request('http://x/api/admin', { method: body ? 'POST' : 'GET', headers: key == null ? {} : { 'x-admin-key': key }, body });
  delete process.env.ADMIN_KEY;
  assert.equal((await GET(req(''))).status, 401, 'chưa đặt ADMIN_KEY thì không ai vào được');
  process.env.ADMIN_KEY = 'mật-khẩu';
  for (const k of [null, '', 'sai', encodeURIComponent('mật-khẩ')]) {
    assert.equal((await GET(req(k))).status, 401, String(k));
    assert.equal((await SET(req(k, '{"id":1,"hidden":true}'))).status, 401, String(k));
  }
  assert.equal((await SET(req(encodeURIComponent('mật-khẩu'), '{"id":"1; drop table","hidden":true}'))).status, 400);
});
