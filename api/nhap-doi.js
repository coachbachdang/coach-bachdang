// Vé nhập đội 30 ngày: ghi người giữ chỗ vào bảng đăng ký và báo Bạch Đằng đối chiếu tiền vào tài khoản.
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbymRkZ6Mh8MMrc4kigoNNZAxLW-m3BXQPar42oRvKf6Z4mBlKkDzCCCjJ4gl0wynlgqPQ/exec';
const sach = (v, n) => {
  v = String(v == null ? '' : v).replace(/[\r\n\t|]+/g, ' ').trim().slice(0, n);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const goc = (req.headers && req.headers.origin) || '';
  if (!/^https:\/\/([\w-]+\.)*(hoangbachdang\.com|vercel\.app)$/.test(goc)) return res.status(403).json({ ok: false });
  const d = req.body || {};
  if (d.web) return res.status(200).json({ ok: true });
  if (Date.now() >= Date.parse('2027-01-22T22:05:00+07:00')) return res.status(410).json({ ok: false });
  const ten = sach(d.ten, 80);
  if (d.dongy !== true || !ten || !/^0\d{9}$/.test(d.sdt || '') || !/^NHAPDOI [A-Z0-9]{5}$/.test(d.ma || '')) return res.status(400).json({ ok: false });

  try {
    const r = await fetch(SHEET_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain' }, redirect: 'follow',
      body: JSON.stringify({
        name: ten, phone: "'" + d.sdt, email: '',
        goal: 'F1 Nghề Coach: VÉ NHẬP ĐỘI 139.000đ, chờ đối chiếu nội dung ' + d.ma,
        message: 'Email: chưa có | Nguồn: trang nhập đội | Mã chuyển khoản: ' + d.ma,
      }),
    });
    if (!r.ok || !/"status":"ok"/.test(await r.text())) throw new Error('sheet');
  } catch (e) {
    console.error('nhap-doi sheet:', e.message);
    return res.status(502).json({ ok: false });
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'Ageas Life <noreply@hoangbachdang.com>', to: 'hoangbachdang@gmail.com',
          subject: `[Vé nhập đội] ${ten}: kiểm tra tiền vào`,
          text: `${ten} vừa mở mã chuyển khoản vé nhập đội.\n\nZalo: ${d.sdt}\nMở Zalo: https://zalo.me/${d.sdt.replace(/^0/, '84')}\nSố tiền: 139.000đ\nNội dung chuyển khoản: ${d.ma}\n\nVIỆC CỦA ANH\n1. Mở app ngân hàng, tìm nội dung ${d.ma}.\n2. Thấy tiền vào thì nhắn Zalo lời này:\n\nChào ${ten}, tôi đã nhận 139.000đ. Chỗ của anh chị trong nhóm 30 ngày đã được giữ. Tôi gửi link nhóm riêng và lịch 4 buổi ngay sau đây.\n\nThư này báo họ vừa mở mã, chưa phải xác nhận tiền đã vào.`,
        }),
      });
      if (!r.ok) throw new Error('resend ' + r.status);
    } catch (e) { console.error('nhap-doi email:', e.message); }
  }
  return res.status(200).json({ ok: true });
};
