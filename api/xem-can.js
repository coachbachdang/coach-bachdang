// Ghi nhận ẩn danh căn được quan tâm trên phiếu báo giá Bcons Central Park
// (hoangbachdang.com/baogia-bpth/phieu và các trang nhân bản của người tư vấn, gọi qua rewrite /api/xem-can).
// POST (chuỗi JSON từ sendBeacon): {v, ev, ma, loai, pt, site, nguon, ref}. Chỉ lưu mã căn, nút bấm, nguồn và mã ngẫu nhiên
// của trình duyệt; KHÔNG lưu họ tên, số điện thoại, địa chỉ IP. Giữ 5.000 lượt gần nhất trên Upstash Redis (cùng kho với /api/qlch).
// GET kèm header x-key: trả các lượt gần nhất cho trang nội bộ /baogia-bpth. Khóa đọc nằm trong dữ liệu đã mã hóa bằng
// mật khẩu nội bộ; ở đây chỉ giữ mã băm SHA-256 của khóa.
const crypto = require('crypto');

const LIST = 'bpth:xem';
const MAX = 5000;
const READ_HASH = 'aaf969b84240c932fdaf4db66937e10aa645dc590a1164af76bb7a5466399d2b';
const EVS = ['cong', 'gia', 'zalo', 'de-so'];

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

const now = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 16);
const pick = (v, re, max) => { const s = String(v == null ? '' : v).trim().slice(0, max); return re.test(s) ? s : ''; };

function parseBody(req) {
  let b = req.body;
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = null; } }
  return b && typeof b === 'object' ? b : null;
}

function clean(b) {
  const ev = EVS.includes(b.ev) ? b.ev : '';
  const v = pick(b.v, /^[a-z0-9]{8,16}$/, 16);
  const ma = pick(String(b.ma || '').toUpperCase(), /^[A-E]\d{1,2}-\d{2}$/, 6);
  if (!ev || !v || !ma) return null;
  return {
    t: now(), v, ev, ma,
    loai: pick(b.loai, /^[a-z0-9]{1,5}$/, 5),
    pt: pick(b.pt, /^(1N|0[1-5])$/, 2),
    site: pick(String(b.site || '').toLowerCase(), /^[a-z0-9.-]{3,60}$/, 60),
    nguon: pick(b.nguon, /^[\w-]{1,30}$/, 30),
    ref: pick(String(b.ref || '').toLowerCase(), /^[a-z0-9.-]{3,60}$/, 60),
  };
}

function readOk(key) {
  if (!key) return false;
  const a = crypto.createHash('sha256').update(String(key)).digest();
  const b = Buffer.from(READ_HASH, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  try {
    if (req.method === 'POST') {
      const b = parseBody(req);
      const x = b && clean(b);
      if (!x) return res.status(204).end();
      // Chặn gửi dồn: tối đa 40 lượt/phút mỗi kết nối. Khóa đếm là mã băm, tự xóa sau 60 giây.
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
      const rl = 'bpth:xem:rl:' + crypto.createHash('sha256').update(ip + '|' + x.t.slice(0, 10)).digest('hex').slice(0, 16);
      const r = await redis('/pipeline', [['INCR', rl], ['EXPIRE', rl, '60']]);
      if (r[0] && r[0].result > 40) return res.status(204).end();
      await redis('/pipeline', [['LPUSH', LIST, JSON.stringify(x)], ['LTRIM', LIST, '0', String(MAX - 1)]]);
      return res.status(204).end();
    }
    if (req.method === 'GET') {
      if (!readOk(req.headers['x-key'])) return res.status(403).json({ ok: false });
      const n = Math.min(MAX, Math.max(1, parseInt((req.query && req.query.n) || '3000', 10) || 3000));
      const j = await redis('', ['LRANGE', LIST, '0', String(n - 1)]);
      const items = (j.result || []).map((s) => { try { return JSON.parse(s); } catch (_) { return null; } }).filter(Boolean);
      return res.status(200).json({ ok: true, items });
    }
    return res.status(405).end();
  } catch (e) {
    if (req.method === 'POST') return res.status(204).end();
    return res.status(500).json({ ok: false, error: e.message === 'nodb' ? 'nodb' : 'db' });
  }
};
