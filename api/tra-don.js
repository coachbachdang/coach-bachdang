// Đơn đặt hàng và khách nhận thiệp Trà Thái Nguyên OTK — form ở tramocotk.vercel.app (dự án Vercel riêng, gọi API này qua rewrite).
// Mỗi bản ghi được ghi vào 2 nơi:
//   1. Google Sheet "Đơn hàng Trà OTK" của chủ trang, qua Apps Script (mã nguồn: tools/tra-otk-sheet.gs). Script cũng gửi email báo đơn mới.
//   2. Upstash Redis (cùng kho với /api/qlch), làm bản lưu dự phòng 2.000 đơn gần nhất nếu Google lỗi.
// POST (JSON) đơn hàng: {ten, sdt, loaitra: [..], nhucau, sl, dc, gc, web}. "web" là ô bẫy máy spam, người thật để trống.
// POST (JSON) khách nhận thiệp: {loai: "thiep", ten, sdt, ns (ngày/tháng hoặc ngày/tháng/năm sinh), toi (người nhận thiệp), loichuc, web}.
// GET ?ping=1: báo kho dự phòng và Google Sheet đã nối chưa, không trả dữ liệu.
// GET kèm header x-key: trả bản lưu dự phòng (chỉ chủ trang giữ mã; ở đây chỉ có mã băm SHA-256).
const crypto = require('crypto');

const SHEET_URL = 'https://script.google.com/macros/s/AKfycbxskjwXSWDx24jNpwXrYJOkz3gEMKQZws8HBx66QWHYjA4c_HJppT1y2H-O_C44cF9A/exec'; // Apps Script "Ghi đơn Trà OTK"
const LIST = 'tra:don';
const LIST_THIEP = 'tra:thiep';
const MAX = 2000;
const READ_HASH = 'a2f507b7f147235ee4b60fce01bfa4a72d4fd2b859dd0908cc18758ee5f94663';
const LOAI_TRA = ['Trà Đinh', 'Nõn Tôm', 'Móc Câu Đặc Biệt', 'Móc Câu', 'Trà Búp Loại 1', 'Trà Búp Loại 2', 'Hàng đặt', 'Chưa biết, nhờ tư vấn'];
const NHUCAU = ['Trà uống mỗi ngày (theo gói, theo ký)', 'Quà biếu gia đình', 'Quà tặng doanh nghiệp', 'Làm đại lý', 'Hỏi giá các loại trà'];

function redisCfg() {
  const e = process.env;
  let url = e.KV_REST_API_URL || e.UPSTASH_REDIS_REST_URL;
  let token = e.KV_REST_API_TOKEN || e.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    for (const k of Object.keys(e)) {
      if (!url && /_REST_API_URL$/.test(k)) url = e[k];
      if (!token && /_REST_API_TOKEN$/.test(k) && !/READ_ONLY/.test(k)) token = e[k];
    }
  }
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}
async function redis(path, body) {
  const c = redisCfg();
  if (!c) throw new Error('nodb');
  const r = await fetch(c.url + path, { method: 'POST', headers: { Authorization: 'Bearer ' + c.token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok || (j && j.error)) throw new Error('db');
  return j;
}

async function toSheet(o) {
  if (!SHEET_URL) return false;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o), redirect: 'follow', signal: ctl.signal });
    const j = await r.json().catch(() => null);
    return !!(r.ok && j && j.ok);
  } catch (_) {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const now = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 16);
const text = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim().slice(0, max);

function parseBody(req) {
  let b = req.body;
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = null; } }
  return b && typeof b === 'object' ? b : null;
}

function keyOk(key) {
  if (!key) return false;
  const a = crypto.createHash('sha256').update(String(key).trim().toUpperCase()).digest();
  const b = Buffer.from(READ_HASH, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function cleanCard(b) {
  const ten = text(b.ten, 60);
  const sdt = text(b.sdt, 20);
  const digits = sdt.replace(/\D/g, '');
  if (!ten || digits.length < 9 || digits.length > 11) return null;
  const m = text(b.ns, 12).match(/^(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[\/.\-]\s*(\d{4}))?$/);
  const year = m && m[3] && +m[3] >= 1900 && +m[3] <= new Date().getFullYear() ? '/' + m[3] : '';
  const ns = m && +m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12 ? ('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + year : '';
  return {
    loai: 'thiep',
    id: Date.now().toString(36) + crypto.randomBytes(3).toString('hex'),
    t: now(),
    ten,
    sdt,
    ns,
    toi: text(b.toi, 60),
    loichuc: text(b.loichuc, 300),
  };
}

function cleanOrder(b) {
  const ten = text(b.ten, 80);
  const sdt = text(b.sdt, 20);
  const digits = sdt.replace(/\D/g, '');
  if (!ten || digits.length < 9 || digits.length > 11) return null;
  return {
    id: Date.now().toString(36) + crypto.randomBytes(3).toString('hex'),
    t: now(),
    ten,
    sdt,
    loaitra: (Array.isArray(b.loaitra) ? b.loaitra : [b.loaitra]).filter((x) => LOAI_TRA.includes(x)).filter((x, i, a) => a.indexOf(x) === i).join(', '),
    nhucau: NHUCAU.includes(b.nhucau) ? b.nhucau : NHUCAU[4],
    sl: text(b.sl, 80),
    dc: text(b.dc, 200),
    gc: text(b.gc, 600),
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  try {
    if (req.method === 'GET') {
      if (req.query && req.query.ping) return res.status(200).json({ ok: true, db: !!redisCfg(), sheet: !!SHEET_URL });
      if (!keyOk(req.headers['x-key'])) return res.status(403).json({ ok: false, error: 'key' });
      const j = await redis('', ['LRANGE', LIST, '0', String(MAX - 1)]);
      const items = (j.result || []).map((s) => { try { return JSON.parse(s); } catch (_) { return null; } }).filter(Boolean);
      return res.status(200).json({ ok: true, items });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false });
    const b = parseBody(req);
    if (!b) return res.status(400).json({ ok: false });
    if (text(b.web, 200)) return res.status(200).json({ ok: true }); // máy spam điền ô bẫy: bỏ qua, không báo lỗi
    const card = b.loai === 'thiep';
    const o = card ? cleanCard(b) : cleanOrder(b);
    if (!o) return res.status(400).json({ ok: false, error: 'input' });

    let saved = false;
    if (redisCfg()) {
      try {
        // Chặn gửi dồn: tối đa 20 đơn mỗi 10 phút từ một kết nối (trang tramocotk.vercel.app gửi qua rewrite,
        // nhiều khách có thể chung một địa chỉ chuyển tiếp). Khóa đếm là mã băm, tự xóa.
        const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
        const rl = 'tra:don:rl:' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
        const r = await redis('/pipeline', [['INCR', rl], ['EXPIRE', rl, '600']]);
        if (r[0] && r[0].result > 20) return res.status(429).json({ ok: false, error: 'rate' });
        const list = card ? LIST_THIEP : LIST;
        await redis('/pipeline', [['LPUSH', list, JSON.stringify(o)], ['LTRIM', list, '0', String(MAX - 1)]]);
        saved = true;
      } catch (_) {}
    }
    const sheet = await toSheet(o);
    if (!saved && !sheet) return res.status(503).json({ ok: false, error: 'store' });
    return res.status(200).json({ ok: true, id: o.id });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'server' });
  }
};
