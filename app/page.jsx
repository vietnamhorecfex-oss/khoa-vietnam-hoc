import Script from 'next/script';

// Markup giữ nguyên từ bản HTML gốc; toàn bộ hiệu ứng và dữ liệu do public/tree.js điều khiển qua id.
export default function Page() {
  return (
    <>
      {/* ================= MÀN HÌNH LỚN ================= */}
      <div id="display">
        <canvas id="bokeh"></canvas><div className="rays"></div>
        <header>
          <div className="eyebrow" id="cfgOrg"></div>
          <h1><span id="cfgT1"></span> <em id="cfgT2"></em></h1>
          <div className="sub" id="sub"></div>
          <div className="tools">
            <button className="tbtn" id="btnDemo" title="Thêm một chiếc lá thử để xem hiệu ứng (phím D)">＋ Lá thử</button>
            <button className="tbtn" id="btnFinal" title="Phím T">Tổng kết</button>
            <button className="tbtn" id="btnFull" title="Phím F">⛶</button>
            <div className="live" id="live"><i></i><span id="liveT">ĐANG KẾT NỐI</span></div>
          </div>
        </header>

        <div className="main">
          <div className="col l">
            <div className="card">
              <div className="qrwrap" id="qr"></div>
              <div className="qrt">Quét mã để <b>góp ý tưởng</b></div>
            </div>
          </div>

          <div className="treebox">
            <div id="treewrap"><canvas id="treecv"></canvas><svg id="tree" preserveAspectRatio="xMidYMax meet" aria-label="Cây ý tưởng"></svg></div>
            <div className="empty" id="empty">Hãy là người đầu tiên góp một ý tưởng…</div>
            <div className="toast" id="toast"></div>
          </div>

          <div className="col r">
            <div className="card board">
              <div className="bh2"><b className="num" id="num">0</b><span>ý tưởng<br />xây dựng Khoa</span></div>
              <ul id="list"></ul>
            </div>
          </div>
        </div>

        <div className="total"><strong id="totalN">0</strong><span>ý tưởng đã được gửi gắm để xây dựng Khoa Việt Nam học</span></div>
      </div>

      {/* ================= FORM ĐIỆN THOẠI ================= */}
      <div id="form" hidden>
        <div className="fh">
          <div className="eyebrow" id="fOrg"></div>
          <h2><span id="fT1"></span><em id="fT2"></em></h2>
        </div>
        <div className="fc" id="fForm">
          <form id="f" noValidate>
            <label htmlFor="iName">Họ và tên <i>*</i></label>
            <input id="iName" maxLength={40} autoComplete="name" placeholder="Nguyễn Văn A" />
            <label htmlFor="iOrg">Lớp (hoặc tên doanh nghiệp)</label>
            <input id="iOrg" maxLength={70} autoComplete="organization" placeholder="VD: lớp của bạn hoặc tên doanh nghiệp" />
            <label htmlFor="iMsg">Ý tưởng / góp ý của bạn <i>*</i></label>
            <textarea id="iMsg" maxLength={300} placeholder="Bạn muốn Khoa Việt Nam học làm gì để ngày càng vươn cao?"></textarea>
            <div className="hint"><span id="cc">0</span>/300</div>
            <div className="err" id="err" role="alert"></div>
            <button className="go" id="go" type="submit">GỬI Ý TƯỞNG 🌿</button>
          </form>
        </div>
        <div className="fc ok" id="fOk" hidden>
          <div className="lf"><svg viewBox="0 0 60 90"><path d="M30 86C34 62 30 48 26 40" stroke="#6b4423" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M12 6C34 8 42 26 34 46C16 44 8 26 12 6Z" fill="#2fa862" /><path d="M12 6C22 22 28 34 34 46" stroke="#1d7a45" strokeWidth="2" fill="none" /></svg></div>
          <div className="k">GỬI THÀNH CÔNG</div>
          <h3 id="okName"></h3>
          <div className="o" id="okOrg"></div>
          <div className="no">Lá số <b id="okNo">#1</b></div>
          <p>Ý tưởng của bạn đã trở thành một chiếc lá trên <b>Cây Ý Tưởng</b>.<br />Hãy nhìn lên màn hình lớn nhé! ✨</p>
          <button className="again" id="again">Gửi thêm ý tưởng</button>
          <div className="fnote"><a href="#cay">Xem cây</a></div>
        </div>
      </div>

      <Script src="/tree.js" strategy="afterInteractive" />
    </>
  );
}
