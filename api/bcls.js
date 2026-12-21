// Khu vực riêng Bát Cực Linh Số — hoangbachdang.com/bcls
// App chỉ được trả về sau khi nhập đúng mã truy cập. Mã do chủ website tự tạo ở lần mở đầu
// (cần mã khởi tạo dùng một lần), lưu dạng băm scrypt trong Upstash Redis dùng chung với /qlch.
// Nếu đặt biến môi trường BCLS_PIN thì biến này được ưu tiên (dùng khi quên mã).
// Sai 10 lần trong 10 phút → khóa tạm. Phiên đăng nhập là mã ngẫu nhiên, hết hạn sau 30 ngày.
const crypto = require('crypto');
const PAYLOAD = require('./_bcls_payload.js');

const P = 'bcls:';
const SETUP_HASH = '72f3e249c5a8a65dbf7f30c9e82b9a85:644ae95e7d953640bc75620f122d9c81f27f0dd71da349f429c84be7d14e3528';
const TOKEN_TTL = 60 * 60 * 24 * 30;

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
async function issue() {
  const token = crypto.randomBytes(32).toString('hex');
  await cmd('SET', P + 'tok:' + sha(token), '1', 'EX', String(TOKEN_TTL));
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
      if (!verifyHash(code, SETUP_HASH)) { await failed(); throw err('Mã khởi tạo chưa đúng.', 'auth'); }
      const pin = checkNewPin(body.pin);
      const r = await cmd('SET', P + 'pin', hashPin(pin), 'NX');
      if (r !== 'OK') throw err('Mã truy cập đã được tạo. Hãy đăng nhập bằng mã đó.', 'exists');
      return res.status(200).json({ ok: true, data: await issue() });
    }
    if (body.fn === 'login') {
      await guard();
      const st = await pinState();
      if (st.mode === 'none') throw err('Chưa tạo mã truy cập.', 'nosetup');
      const ok = st.mode === 'env' ? same(body.pin || '', process.env.BCLS_PIN) : verifyHash(body.pin, st.stored);
      if (!ok) { await failed(); throw err('Mã truy cập chưa đúng.', 'auth'); }
      await cmd('DEL', P + 'fail');
      return res.status(200).json({ ok: true, data: await issue() });
    }
    if (body.fn === 'open') {
      const key = P + 'tok:' + sha(String(body.token || ''));
      if (!body.token || !(await cmd('GET', key))) throw err('Phiên đăng nhập đã hết hạn. Nhập lại mã truy cập.', 'auth');
      await cmd('EXPIRE', key, String(TOKEN_TTL));
      return res.status(200).json({ ok: true, data: { html: PAYLOAD } });
    }
    if (body.fn === 'logout') {
      if (body.token) await cmd('DEL', P + 'tok:' + sha(String(body.token)));
      return res.status(200).json({ ok: true });
    }
    if (body.fn === 'changePin') {
      const key = P + 'tok:' + sha(String(body.token || ''));
      if (!body.token || !(await cmd('GET', key))) throw err('Phiên đăng nhập đã hết hạn.', 'auth');
      const st = await pinState();
      if (st.mode === 'env') throw err('Mã đang đặt bằng biến môi trường BCLS_PIN trên Vercel; đổi mã tại đó.');
      if (!verifyHash(body.old, st.stored)) { await guard(); await failed(); throw err('Mã hiện tại chưa đúng.', 'auth'); }
      await cmd('SET', P + 'pin', hashPin(checkNewPin(body.pin)));
      return res.status(200).json({ ok: true });
    }
    throw err('Thao tác không hợp lệ.');
  } catch (e) {
    return res.status(200).json({ ok: false, error: (e && e.message) || String(e), code: (e && e.code) || '' });
  }
};
