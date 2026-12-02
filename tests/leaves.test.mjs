// Kiểm tra cổng nhận dữ liệu từ người lạ: các trường hợp này bị từ chối trước khi chạm tới database.
import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../app/api/leaves/route.js';

const post = body => POST(new Request('http://x/api/leaves', { method: 'POST', body }));

test('từ chối khi thiếu họ tên hoặc ý tưởng, hoặc dữ liệu không phải JSON', async () => {
  for (const body of ['{"name":"   ","msg":"ý tưởng"}', '{"name":"An","msg":"\n\t "}', '{}', 'null', 'không phải json', '{"name":["a"],"msg":{}}'])
    assert.equal((await post(body)).status, 400, body);
});
