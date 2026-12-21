// Khu vực riêng Bát Cực Linh Số — hoangbachdang.com/bcls
// App chỉ được trả về sau khi nhập đúng mã truy cập. Mã do chủ website tự tạo ở lần mở đầu
// (cần mã khởi tạo dùng một lần), lưu dạng băm scrypt trong Upstash Redis dùng chung với /qlch.
// Nếu đặt biến môi trường BCLS_PIN thì biến này được ưu tiên (dùng khi quên mã).
// Sai 10 lần trong 10 phút → khóa tạm. Phiên đăng nhập là mã ngẫu nhiên, hết hạn sau 30 ngày.
// Nhật ký đăng nhập: thời gian, loại máy, khu vực ước lượng, IP đã che; giữ 90 ngày, tối đa 300 dòng.
const crypto = require('crypto');
const PAYLOAD = require('./_bcls_payload.js');

const P = 'bcls:';
const SETUP_HASH = '72f3e249c5a8a65dbf7f30c9e82b9a85:644ae95e7d953640bc75620f122d9c81f27f0dd71da349f429c84be7d14e3528';
const TOKEN_TTL = 60 * 60 * 24 * 30;
const LOG = P + 'log', LOG_MAX = 300, LOG_DAYS = 90;

function err(message, code) { const e = new Error(message); e.code = code || ''; return e; }
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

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
  if (!url || !token) throw err('Website chưa kết nối kho dữ liệu.', 'db');
  return { url: url.replace(/\/+$/, ''), token };
}
async function redis(path, body) {
  const { url, token } = redisCfg();
  let r, j;
  try {
    r = await fetch(url + path, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    j = await r.json();
  } catch (e) { throw err('Không kết nối được kho dữ liệu.', 'db'); }
  if (!r.ok || (j && j.error)) throw err('Lỗi kho dữ liệu.', 'db');
  return j;
}
const cmd = (...c) => redis('', c).then((j) => j.result);

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
function same(a, b) {
  const h = (s) => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
}
function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(String(pin), salt, 32).toString('hex');
}
function verifyHash(pin, stored) {
  const [salt, hex] = String(stored || '').split(':');
  if (!salt || !hex) return false;
  const a = crypto.scryptSync(String(pin || ''), salt, 32), b = Buffer.from(hex, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
async function guard() {
  if (num(await cmd('GET', P + 'fail')) >= 10) throw err('Nhập sai quá nhiều lần. Vui lòng thử lại sau 10 phút.', 'locked');
}
async function failed() { await cmd('INCR', P + 'fail'); await cmd('EXPIRE', P + 'fail', '600'); }
async function pinState() {
  if (process.env.BCLS_PIN) return { mode: 'env' };
  const stored = await cmd('GET', P + 'pin');
  return stored ? { mode: 'hash', stored } : { mode: 'none' };
}
function checkNewPin(pin) {
  pin = String(pin || '');
  if (pin.length < 6) throw err('Mã truy cập cần tối thiểu 6 ký tự.');
  if (pin.length > 100) throw err('Mã truy cập quá dài.');
  return pin;
}

function hdr(req, k) {
  const h = (req && req.headers) || {};
  const v = h[k];
  return String(Array.isArray(v) ? v[0] : (v || ''));
}
function device(ua) {
  ua = String(ua || '');
  const os = /iPad/.test(ua) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android'
    : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook'
    : /Linux/.test(ua) ? 'Linux' : 'Thiết bị khác';
  const br = /Zalo/i.test(ua) ? 'Zalo' : /FBAN|FBAV|FB_IAB/.test(ua) ? 'Facebook' : /coc_coc|CocCoc/i.test(ua) ? 'Cốc Cốc'
    : /Edg(A|iOS)?\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : '';
  return br ? os + ' · ' + br : os;
}
function meta(req) {
  const dec = (v) => { try { return decodeURIComponent(v); } catch (e) { return v; } };
  const city = dec(hdr(req, 'x-vercel-ip-city')), country = hdr(req, 'x-vercel-ip-country');
  const ip = (hdr(req, 'x-forwarded-for').split(',')[0] || hdr(req, 'x-real-ip')).trim();
  const mip = !ip ? '' : ip.includes(':') ? ip.split(':').slice(0, 3).join(':') + ':…' : ip.replace(/\.\d+$/, '.x');
  return { dev: device(hdr(req, 'user-agent')).slice(0, 60), place: [city, country].filter(Boolean).join(', ').slice(0, 80), ip: mip.slice(0, 60) };
}
async function logEv(req, ev, sid) {
  try {
    const e = { t: Date.now(), ev, ...meta(req) };
    if (sid) e.sid = sid;
    await cmd('LPUSH', LOG, JSON.stringify(e));
    await cmd('LTRIM', LOG, '0', String(LOG_MAX - 1));
    await cmd('EXPIRE', LOG, String(LOG_DAYS * 86400));
  } catch (x) { /* nhật ký lỗi thì vẫn cho đăng nhập */ }
}
const parseSess = (v) => { let s = null; try { s = JSON.parse(v); } catch (e) { s = null; } return s && typeof s === 'object' ? s : {}; };
async function session(body) {
  const h = sha(String(body.token || ''));
  if (!body.token || !(await cmd('GET', P + 'tok:' + h))) throw err('Phiên đăng nhập đã hết hạn. Nhập lại mã truy cập.', 'auth');
  return h;
}
async function tokKeys(prefix) {
  const out = [];
  let cur = '0', n = 0;
  do {
    const r = await cmd('SCAN', cur, 'MATCH', P + 'tok:' + (prefix || '') + '*', 'COUNT', '500');
    cur = String(r[0]);
    out.push(...(r[1] || []));
  } while (cur !== '0' && ++n < 50);
  return [...new Set(out)];
}
async function issue(req, ev) {
  const token = crypto.randomBytes(32).toString('hex'), h = sha(token), now = Date.now();
  await cmd('SET', P + 'tok:' + h, JSON.stringify({ c: now, l: now, ...meta(req) }), 'EX', String(TOKEN_TTL));
  await logEv(req, ev, h.slice(0, 12));
  return { token, html: PAYLOAD };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method === 'GET') {
    let db = false, setup = false;
    try { const st = await pinState(); db = true; setup = st.mode !== 'none'; } catch (e) { /* kho chưa kết nối */ }
    return res.status(200).json({ ok: true, app: 'bcls', db, setup });
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  let body = req.body;
  if (Buffer.isBuffer(body)) body = body.toString('utf8');
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  try {
    if (body.fn === 'setup') {
      await guard();
      if ((await pinState()).mode !== 'none') throw err('Mã truy cập đã được tạo. Hãy đăng nhập bằng mã đó.', 'exists');
      const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!verifyHash(code, SETUP_HASH)) { await failed(); await logEv(req, 'fail'); throw err('Mã khởi tạo chưa đúng.', 'auth'); }
      const pin = checkNewPin(body.pin);
      const r = await cmd('SET', P + 'pin', hashPin(pin), 'NX');
      if (r !== 'OK') throw err('Mã truy cập đã được tạo. Hãy đăng nhập bằng mã đó.', 'exists');
      return res.status(200).json({ ok: true, data: await issue(req, 'setup') });
    }
    if (body.fn === 'login') {
      await guard();
      const st = await pinState();
      if (st.mode === 'none') throw err('Chưa tạo mã truy cập.', 'nosetup');
      const ok = st.mode === 'env' ? same(body.pin || '', process.env.BCLS_PIN) : verifyHash(body.pin, st.stored);
      if (!ok) { await failed(); await logEv(req, 'fail'); throw err('Mã truy cập chưa đúng.', 'auth'); }
      await cmd('DEL', P + 'fail');
      return res.status(200).json({ ok: true, data: await issue(req, 'login') });
    }
    if (body.fn === 'open') {
      const h = sha(String(body.token || '')), key = P + 'tok:' + h;
      const v = body.token ? await cmd('GET', key) : null;
      if (!v) throw err('Phiên đăng nhập đã hết hạn. Nhập lại mã truy cập.', 'auth');
      const s = parseSess(v), now = Date.now(), fresh = !s.l || now - s.l > 3600e3;
      await cmd('SET', key, JSON.stringify({ ...s, c: s.c || null, l: now, ...meta(req) }), 'EX', String(TOKEN_TTL));
      if (fresh) await logEv(req, 'open', h.slice(0, 12));
      return res.status(200).json({ ok: true, data: { html: PAYLOAD } });
    }
    if (body.fn === 'logout') {
      if (body.token) {
        const h = sha(String(body.token));
        if (await cmd('GET', P + 'tok:' + h)) await logEv(req, 'logout', h.slice(0, 12));
        await cmd('DEL', P + 'tok:' + h);
      }
      return res.status(200).json({ ok: true });
    }
    if (body.fn === 'log') {
      const h = await session(body);
      const since = Date.now() - LOG_DAYS * 86400e3;
      const raw = (await cmd('LRANGE', LOG, '0', String(LOG_MAX - 1))) || [];
      const entries = raw.map((x) => { try { return JSON.parse(x); } catch (e) { return null; } }).filter((e) => e && e.t >= since);
      const keys = await tokKeys();
      const vals = keys.length ? (await cmd('MGET', ...keys)) || [] : [];
      const sessions = [];
      keys.forEach((k, i) => {
        if (!vals[i]) return;
        const kh = k.slice((P + 'tok:').length), s = parseSess(vals[i]);
        sessions.push({ id: kh.slice(0, 12), cur: kh === h, c: s.c || null, l: s.l || null, dev: s.dev || '', place: s.place || '', ip: s.ip || '' });
      });
      sessions.sort((a, b) => (b.cur - a.cur) || ((b.l || 0) - (a.l || 0)));
      return res.status(200).json({ ok: true, data: { entries, sessions, days: LOG_DAYS } });
    }
    if (body.fn === 'revoke') {
      const h = await session(body), id = String(body.id || '');
      if (!/^[0-9a-f]{12}$/.test(id)) throw err('Thiết bị không hợp lệ.');
      if (h.startsWith(id)) throw err('Đây là thiết bị đang dùng. Dùng “Khóa app trên thiết bị này” để đăng xuất.');
      const ks = await tokKeys(id);
      if (ks.length) await cmd('DEL', ...ks);
      await logEv(req, 'revoke', id);
      return res.status(200).json({ ok: true, data: { n: ks.length } });
    }
    if (body.fn === 'logoutOthers') {
      const h = await session(body);
      const ks = (await tokKeys()).filter((k) => k !== P + 'tok:' + h);
      if (ks.length) await cmd('DEL', ...ks);
      await logEv(req, 'others', h.slice(0, 12));
      return res.status(200).json({ ok: true, data: { n: ks.length } });
    }
    if (body.fn === 'changePin') {
      const key = P + 'tok:' + sha(String(body.token || ''));
      if (!body.token || !(await cmd('GET', key))) throw err('Phiên đăng nhập đã hết hạn.', 'auth');
      const st = await pinState();
      if (st.mode === 'env') throw err('Mã đang đặt bằng biến môi trường BCLS_PIN trên Vercel; đổi mã tại đó.');
      if (!verifyHash(body.old, st.stored)) { await guard(); await failed(); throw err('Mã hiện tại chưa đúng.', 'auth'); }
      await cmd('SET', P + 'pin', hashPin(checkNewPin(body.pin)));
      await logEv(req, 'pin', sha(String(body.token)).slice(0, 12));
      return res.status(200).json({ ok: true });
    }
    throw err('Thao tác không hợp lệ.');
  } catch (e) {
    return res.status(200).json({ ok: false, error: (e && e.message) || String(e), code: (e && e.code) || '' });
  }
};
