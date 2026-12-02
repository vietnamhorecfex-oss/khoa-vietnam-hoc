'use client';
import { useEffect, useState } from 'react';

const box = { position: 'fixed', inset: 0, overflow: 'auto', background: '#eef4ee', color: '#12301c', padding: '20px 14px 40px' };
const btn = { border: 0, borderRadius: 99, padding: '10px 16px', fontWeight: 700, fontSize: 15, cursor: 'pointer' };
const hhmm = t => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

export default function Admin() {
  const [key, setKey] = useState(null); // null = chưa đọc xong mật khẩu đã lưu
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => setKey(localStorage.getItem('adminKey') || ''), []);

  async function call(body) {
    const r = await fetch('/api/admin', { method: body ? 'POST' : 'GET', cache: 'no-store',
      headers: { 'x-admin-key': encodeURIComponent(key),  // header không chứa được chữ có dấu
      'content-type': 'application/json' }, body: body && JSON.stringify(body) }).catch(() => null);
    if (r?.status === 401) { localStorage.removeItem('adminKey'); setKey(''); setMsg('Sai mật khẩu.'); return; }
    if (!r?.ok) { setMsg('Mất kết nối, đang thử lại…'); return; }
    setMsg(''); return r.json();
  }

  useEffect(() => {
    if (!key) return;
    const load = () => call().then(d => d && setRows(d));
    load(); const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [key]);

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
          <h1 style={{ fontSize: 20 }}>Quản trị · {shown} đang hiện, {rows.length - shown} đã ẩn</h1>
          <button style={{ ...btn, background: '#fff' }} onClick={() => { localStorage.removeItem('adminKey'); setKey(''); }}>Thoát</button>
        </div>
        <p role="status" style={{ color: '#b3261e', minHeight: '1.2em' }}>{msg}</p>
        {!rows.length && <p>Chưa có ý tưởng nào.</p>}
        <ul style={{ listStyle: 'none', display: 'grid', gap: 10 }}>
          {rows.map(r => (
            <li key={r.id} style={{ background: '#fff', borderRadius: 16, padding: 14, display: 'flex', gap: 12, alignItems: 'center', opacity: r.hidden ? .5 : 1 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{r.name}</b> <small style={{ color: '#4f6b57' }}>{r.org} · {hhmm(r.created_at)}</small>
                <p style={{ marginTop: 4, overflowWrap: 'anywhere', textDecoration: r.hidden ? 'line-through' : 'none' }}>{r.msg}</p>
              </div>
              <button style={{ ...btn, background: r.hidden ? '#e6f7e6' : '#fde2df', color: r.hidden ? '#1f6d3f' : '#b3261e' }} onClick={() => toggle(r)}>
                {r.hidden ? 'Hiện lại' : 'Ẩn'}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
