'use client';
import { useEffect, useState } from 'react';
import { FIELDS, DEFAULTS, MAX_LEN } from '../../lib/texts.js';

const box = { position: 'fixed', inset: 0, overflow: 'auto', background: '#eef4ee', color: '#12301c', padding: '20px 14px 40px' };
const btn = { border: 0, borderRadius: 99, padding: '10px 16px', fontWeight: 700, fontSize: 15, cursor: 'pointer' };
const hhmm = t => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

export default function Admin() {
  const [key, setKey] = useState(null); // null = chưa đọc xong mật khẩu đã lưu
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('ideas');

  useEffect(() => setKey(localStorage.getItem('adminKey') || ''), []);

  async function call(body, path = '/api/admin', method = body ? 'POST' : 'GET') {
    const r = await fetch(path, { method, cache: 'no-store',
      headers: { 'x-admin-key': encodeURIComponent(key),  // header không chứa được chữ có dấu
      'content-type': 'application/json' }, body: body && JSON.stringify(body) }).catch(() => null);
    if (r?.status === 401) { localStorage.removeItem('adminKey'); setKey(''); setMsg('Sai mật khẩu.'); return; }
    if (!r?.ok) { setMsg((r && (await r.json().catch(() => null))?.error) || 'Mất kết nối, đang thử lại…'); return; }
    setMsg(''); return r.json();
  }

  useEffect(() => {
    if (!key || tab !== 'ideas') return;
    const load = () => call().then(d => d && setRows(d));
    load(); const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [key, tab]);

  // Tải file CSV (mở bằng Excel); cần gửi mật khẩu trong header nên không dùng link thường
  async function exportCsv() {
    setMsg('Đang xuất file…');
    const r = await fetch('/api/admin/export', { cache: 'no-store', headers: { 'x-admin-key': encodeURIComponent(key) } }).catch(() => null);
    if (!r?.ok) { setMsg(r?.status === 401 ? 'Sai mật khẩu.' : 'Không xuất được file, thử lại sau.'); return; }
    const url = URL.createObjectURL(await r.blob()), a = document.createElement('a');
    const d = new Date(), p = n => String(n).padStart(2, '0');
    a.href = url; a.download = `y-tuong-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.csv`;
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    setMsg('');
  }

  async function remove(row) {
    if (!confirm(`Xoá hẳn ý tưởng của ${row.name}?\n\n"${row.msg}"\n\nKhông khôi phục được. Muốn giữ lại thì bấm Ẩn.`)) return;
    const d = await call({ id: row.id }, '/api/admin', 'DELETE');
    if (d) setRows(rs => rs.filter(r => r.id !== d.id));
  }

  async function toggle(row) {
    const d = await call({ id: row.id, hidden: !row.hidden });
    if (d) setRows(rs => rs.map(r => r.id === d.id ? { ...r, hidden: d.hidden } : r));
  }

  if (key === null) return null;
  if (!key) return (
    <form style={{ ...box, display: 'grid', placeContent: 'center', gap: 12 }}
      onSubmit={e => { e.preventDefault(); const k = e.currentTarget.k.value.trim(); localStorage.setItem('adminKey', k); setKey(k); }}>
      <h1 style={{ fontSize: 22 }}>Quản trị Cây Ý Tưởng</h1>
      <label htmlFor="k">Mật khẩu quản trị</label>
      <input id="k" name="k" type="password" autoFocus required style={{ font: 'inherit', fontSize: 16, padding: 12, borderRadius: 12, border: '1.5px solid #cfe0d1' }} />
      <button style={{ ...btn, background: '#b9f078' }}>Vào</button>
      <p role="alert" style={{ color: '#b3261e' }}>{msg}</p>
    </form>
  );

  const shown = rows.filter(r => !r.hidden).length;
  return (
    <main style={box}>
      <div style={{ maxWidth: 640, margin: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <h1 style={{ fontSize: 20 }}>{tab === 'ideas' ? `Quản trị · ${shown} đang hiện, ${rows.length - shown} đã ẩn` : 'Quản trị · Nội dung'}</h1>
          <button style={{ ...btn, background: '#fff' }} onClick={() => { localStorage.removeItem('adminKey'); setKey(''); }}>Thoát</button>
        </div>
        <nav style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          {[['ideas', 'Ý tưởng'], ['texts', 'Nội dung']].map(([k, l]) => (
            <button key={k} aria-pressed={tab === k} style={{ ...btn, background: tab === k ? '#12301c' : '#fff', color: tab === k ? '#fff' : '#12301c' }}
              onClick={() => { setMsg(''); setTab(k); }}>{l}</button>
          ))}
        </nav>
        <p role="status" style={{ color: '#b3261e', minHeight: '1.2em' }}>{msg}</p>
        {tab === 'texts' ? <Texts call={call} /> : <>
        <button style={{ ...btn, background: '#b9f078', marginBottom: 12 }} onClick={exportCsv}>⬇ Xuất file Excel (danh sách + nội dung)</button>
        {!rows.length && <p>Chưa có ý tưởng nào.</p>}
        <ul style={{ listStyle: 'none', display: 'grid', gap: 10 }}>
          {rows.map(r => (
            <li key={r.id} style={{ background: '#fff', borderRadius: 16, padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: 0, opacity: r.hidden ? .5 : 1 }}>
                <b>{r.name}</b> <small style={{ color: '#4f6b57' }}>{r.org} · {hhmm(r.created_at)}</small>
                <p style={{ marginTop: 4, overflowWrap: 'anywhere', textDecoration: r.hidden ? 'line-through' : 'none' }}>{r.msg}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button style={{ ...btn, background: r.hidden ? '#e6f7e6' : '#fde2df', color: r.hidden ? '#1f6d3f' : '#b3261e' }} onClick={() => toggle(r)}>
                  {r.hidden ? 'Hiện lại' : 'Ẩn'}
                </button>
                <button style={{ ...btn, background: '#b3261e', color: '#fff' }} onClick={() => remove(r)}>Xoá</button>
              </div>
            </li>
          ))}
        </ul>
        </>}
      </div>
    </main>
  );
}

// Sửa mọi chữ trên giao diện. Ô giữ nguyên chữ mặc định thì không lưu gì; xoá trắng ô = về mặc định.
function Texts({ call }) {
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState({});
  const [note, setNote] = useState('');

  const reset = d => { setSaved(d); setDraft({ ...DEFAULTS, ...d }); };
  useEffect(() => { call(undefined, '/api/admin/texts').then(d => d && reset(d)); }, []);
  if (!saved) return <p>Đang tải…</p>;

  const cur = k => saved[k] ?? DEFAULTS[k];
  const changed = Object.keys(DEFAULTS).filter(k => draft[k].trim() !== cur(k));
  async function save() {
    setNote('');
    const d = await call(Object.fromEntries(changed.map(k => [k, draft[k]])), '/api/admin/texts', 'PUT');
    if (d) { reset(d); setNote('Đã lưu. Màn hình lớn tự cập nhật trong khoảng 10 giây; điện thoại thấy khi mở lại trang.'); }
  }

  const area = { font: 'inherit', fontSize: 15, width: '100%', padding: 10, borderRadius: 10, border: '1.5px solid #cfe0d1', resize: 'vertical' };
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <p style={{ color: '#4f6b57' }}>Viết <b>**chữ**</b> để in đậm, xuống dòng bằng Enter. Xoá trắng một ô để dùng lại chữ mặc định.</p>
      {FIELDS.map(([group, fields]) => (
        <section key={group} style={{ background: '#fff', borderRadius: 16, padding: 14, display: 'grid', gap: 12 }}>
          <h2 style={{ fontSize: 17 }}>{group}</h2>
          {fields.map(([k, label, def]) => (
            <div key={k} style={{ display: 'grid', gap: 4 }}>
              <label htmlFor={'t-' + k} style={{ fontWeight: 600, fontSize: 14 }}>
                {label} {draft[k].trim() !== cur(k) ? <span style={{ color: '#b36b00' }}>· chưa lưu</span> : saved[k] != null && <span style={{ color: '#1f6d3f' }}>· đã sửa</span>}
              </label>
              <textarea id={'t-' + k} rows={Math.max(1, def.split('\n').length, Math.ceil(def.length / 60))} maxLength={MAX_LEN} style={area}
                value={draft[k]} placeholder={def} onChange={e => setDraft(d => ({ ...d, [k]: e.target.value }))} />
              {saved[k] != null && <button type="button" style={{ ...btn, justifySelf: 'start', padding: '4px 10px', fontSize: 13, background: '#eef4ee' }}
                onClick={() => setDraft(d => ({ ...d, [k]: def }))}>Về mặc định</button>}
            </div>
          ))}
        </section>
      ))}
      <div style={{ position: 'sticky', bottom: 0, background: '#eef4ee', padding: '10px 0', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button style={{ ...btn, background: changed.length ? '#b9f078' : '#dfe8df' }} disabled={!changed.length} onClick={save}>
          {changed.length ? `Lưu ${changed.length} thay đổi` : 'Không có thay đổi'}
        </button>
        {changed.length > 0 && <button style={{ ...btn, background: '#fff' }} onClick={() => reset(saved)}>Huỷ</button>}
        <span role="status" style={{ color: '#1f6d3f' }}>{note}</span>
      </div>
    </div>
  );
}
