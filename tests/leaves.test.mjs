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
  const { DELETE } = await import('../app/api/admin/route.js');
  const del = (key, body) => DELETE(new Request('http://x/api/admin', { method: 'DELETE', headers: key == null ? {} : { 'x-admin-key': key }, body }));
  for (const k of [null, '', 'sai']) assert.equal((await del(k, '{"id":1}')).status, 401, 'xoá cần mật khẩu: ' + k);
  for (const body of ['{"id":"1; drop table"}', '{}', 'không phải json'])
    assert.equal((await del(encodeURIComponent('mật-khẩu'), body)).status, 400, body);
});

test('chữ giao diện: giá trị đã lưu đè mặc định, bỏ qua khoá lạ và chuỗi rỗng', async () => {
  const { merge, DEFAULTS, rich } = await import('../lib/texts.js');
  const t = merge({ org: 'NGÀNH MỚI', sub: '   ', hack: 'x' });
  assert.equal(t.org, 'NGÀNH MỚI');
  assert.equal(t.sub, DEFAULTS.sub);
  assert.equal('hack' in t, false);
  assert.deepEqual(rich('Quét **mã**\nxong'), [[['Quét ', false], ['mã', true]], [['xong', false]]]);
});

test('sửa chữ giao diện: cần mật khẩu, chỉ nhận mục có sẵn và nội dung là chữ', async () => {
  const { GET, PUT } = await import('../app/api/admin/texts/route.js');
  const req = (key, body) => new Request('http://x/api/admin/texts', { method: body ? 'PUT' : 'GET', headers: key == null ? {} : { 'x-admin-key': key }, body });
  process.env.ADMIN_KEY = 'mật-khẩu';
  const ok = encodeURIComponent('mật-khẩu');
  assert.equal((await GET(req('sai'))).status, 401);
  assert.equal((await PUT(req(null, '{"org":"x"}'))).status, 401);
  for (const body of ['{"khong_co":"x"}', '{"org":5}', '{"org":["x"]}', '[]', 'null', 'không phải json', JSON.stringify({ org: 'a'.repeat(501) }), '{"__proto__":"x"}'])
    assert.equal((await PUT(req(ok, body))).status, 400, body);
});

test('xuất file cần mật khẩu', async () => {
  const { GET } = await import('../app/api/admin/export/route.js');
  process.env.ADMIN_KEY = 'mật-khẩu';
  for (const k of [null, '', 'sai'])
    assert.equal((await GET(new Request('http://x/api/admin/export', { headers: k == null ? {} : { 'x-admin-key': k } }))).status, 401, String(k));
});
