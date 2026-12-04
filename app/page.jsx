import Script from 'next/script';
import { getTexts } from '../lib/db.js';
import { rich } from '../lib/texts.js';

// Đọc chữ admin đã sửa ở mỗi lượt tải trang
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return { title: (await getTexts()).pageTitle };
}

// Chữ có **đậm** và xuống dòng; data-t cho public/tree.js biết ô nào cần cập nhật khi admin sửa
function R({ t, k, as: Tag = 'span', ...p }) {
  return (
    <Tag data-t={k} {...p}>
      {rich(t[k]).map((line, i) => [i > 0 && <br key={'br' + i} />, ...line.map(([s, b], j) => b ? <b key={i + '-' + j}>{s}</b> : s)])}
    </Tag>
  );
}

// Markup giữ nguyên từ bản HTML gốc; toàn bộ hiệu ứng và dữ liệu do public/tree.js điều khiển qua id.
export default async function Page() {
  const t = await getTexts();
  return (
    <>
      {/* ================= MÀN HÌNH LỚN ================= */}
      <div id="display">
        <canvas id="bokeh"></canvas><div className="rays"></div>
        <header>
          <R t={t} k="org" as="div" className="eyebrow" />
          <h1><R t={t} k="title1" /> <R t={t} k="title2" as="em" /></h1>
          <div className="sub" id="sub">{t.sub}</div>
          <div className="tools">
            <button className="tbtn" id="btnFinal" title="Phím T">{t.btnFinal}</button>
            <button className="tbtn" id="btnFull" title="Phím F">⛶</button>
            <div className="live" id="live"><i></i><span id="liveT">{t.liveWait}</span></div>
          </div>
        </header>

        <div className="main">
          <div className="col l">
            <div className="card">
              <div className="qrwrap" id="qr"></div>
              <R t={t} k="qrText" as="div" className="qrt" />
            </div>
          </div>

          <div className="treebox">
            <div id="treewrap"><canvas id="treecv"></canvas><svg id="tree" preserveAspectRatio="xMidYMax meet" aria-label="Cây ý tưởng"></svg></div>
            <R t={t} k="empty" as="div" className="empty" id="empty" />
            <div className="toast" id="toast"></div>
          </div>

          <div className="col r">
            <div className="card board">
              <div className="bh2"><b className="num" id="num">0</b><R t={t} k="boardLabel" /></div>
              <ul id="list"></ul>
            </div>
          </div>
        </div>

        <div className="total"><strong id="totalN">0</strong><R t={t} k="total" /></div>
      </div>

      {/* ================= FORM ĐIỆN THOẠI ================= */}
      <div id="form" hidden>
        <div className="fh">
          <R t={t} k="org" as="div" className="eyebrow" />
          <h2><R t={t} k="title1" /><R t={t} k="title2" as="em" /></h2>
        </div>
        <div className="fc" id="fForm">
          <form id="f" noValidate>
            <label htmlFor="iName"><R t={t} k="lblName" /> <i>*</i></label>
            <input id="iName" maxLength={40} autoComplete="name" placeholder={t.phName} data-tp="phName" />
            <label htmlFor="iOrg"><R t={t} k="lblOrg" /></label>
            <input id="iOrg" maxLength={70} autoComplete="organization" placeholder={t.phOrg} data-tp="phOrg" />
            <label htmlFor="iMsg"><R t={t} k="lblMsg" /> <i>*</i></label>
            <textarea id="iMsg" maxLength={300} placeholder={t.phMsg} data-tp="phMsg"></textarea>
            <div className="hint"><span id="cc">0</span>/300</div>
            <div className="err" id="err" role="alert"></div>
            <button className="go" id="go" type="submit">{t.btnSend}</button>
          </form>
        </div>
        <div className="fc ok" id="fOk" hidden>
          <div className="lf"><svg viewBox="0 0 60 90"><path d="M30 86C34 62 30 48 26 40" stroke="#6b4423" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M12 6C34 8 42 26 34 46C16 44 8 26 12 6Z" fill="#2fa862" /><path d="M12 6C22 22 28 34 34 46" stroke="#1d7a45" strokeWidth="2" fill="none" /></svg></div>
          <R t={t} k="okTitle" as="div" className="k" />
          <h3 id="okName"></h3>
          <div className="o" id="okOrg"></div>
          <div className="no"><R t={t} k="okNoLabel" /> <b id="okNo">#1</b></div>
          <R t={t} k="okText" as="p" />
          <R t={t} k="okAgain" as="button" className="again" id="again" />
          <div className="fnote"><R t={t} k="okView" as="a" href="#cay" /></div>
        </div>
      </div>

      {/* chữ cho public/tree.js; thay < để nội dung không đóng được thẻ script */}
      <script id="texts" type="application/json" dangerouslySetInnerHTML={{ __html: JSON.stringify(t).replace(/</g, '\\u003c') }} />
      <Script src="/tree.js" strategy="afterInteractive" />
    </>
  );
}
