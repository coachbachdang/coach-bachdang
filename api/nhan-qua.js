// Phễu /nghe-coach: lưu F1 vào Google Sheet sẵn có, gửi quà và hẹn giờ chuỗi email qua Resend.
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbymRkZ6Mh8MMrc4kigoNNZAxLW-m3BXQPar42oRvKf6Z4mBlKkDzCCCjJ4gl0wynlgqPQ/exec';
const LINK = 'https://hoangbachdang.com/nghe-coach?qua=1';
const ZALO = 'https://zalo.me/g/ahcqkwxqlrqfuwiekuux';
const BUOI_1 = { chu: '20 giờ, thứ Ba 19/1/2027', ngay: '2027-01-19' };
const BUOI_2 = { chu: '20 giờ, thứ Năm 21/1/2027', ngay: '2027-01-21' };

const sach = (v, n) => {
  v = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
};
const cho = (ms) => new Promise((o) => setTimeout(o, ms));

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const goc = (req.headers && req.headers.origin) || '';
  if (!/^https:\/\/([\w-]+\.)*(hoangbachdang\.com|vercel\.app)$/.test(goc)) return res.status(403).json({ ok: false });
  const d = req.body || {};
  if (d.web) return res.status(200).json({ ok: true });
  if (d.dongy !== true || !/^0\d{9}$/.test(d.sdt || '') || !d.ten) return res.status(400).json({ ok: false });
  const ten = sach(d.ten, 80);
  const email = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(d.email || '') ? d.email.slice(0, 120) : '';

  // Email nằm ở cột "Chia sẻ thêm" để bảng cũ khỏi gửi nhầm thư xác nhận tư vấn.
  try {
    const r = await fetch(SHEET_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain' }, redirect: 'follow',
      body: JSON.stringify({
        name: ten, phone: "'" + d.sdt, email: '', goal: 'F1 Nghề Coach: ' + sach(d.muon, 100),
        message: ['Email: ' + (email || 'chưa có'), 'Nguồn: ' + sach(d.nguon, 60), 'Mã của họ: ' + sach(d.mamoi, 12), 'Người giới thiệu: ' + (sach(d.moi, 12) || 'chưa có')].join(' | '),
      }),
    });
    const kq = await r.text();
    if (!r.ok || !/"status":"ok"/.test(kq)) throw new Error('sheet');
  } catch (e) {
    console.error('nhan-qua sheet:', e.message);
    return res.status(502).json({ ok: false });
  }

  let thu = 0;
  if (email && process.env.RESEND_API_KEY) {
    for (const t of chuoiThu(ten, new Date(), /^[a-z0-9]{1,12}$/.test(d.mamoi || '') ? d.mamoi : '')) {
      try { await gui(email, t); thu++; } catch (e) { console.error('nhan-qua email:', e.message); }
      await cho(550);
    }
  }
  return res.status(200).json({ ok: true, thu });
};

function chuoiThu(ten, nay, ma) {
  const sau = (n) => new Date(nay.getTime() + n * 864e5);
  const luc8 = (ngay) => new Date(ngay + 'T08:00:00+07:00');
  const homSau = new Date(luc8(BUOI_2.ngay).getTime() + 864e5);
  const ds = [
    { td: 'Bộ quà Buổi Coaching Đầu Tiên của ' + ten, nd: `Bộ quà của anh chị ở đây: ${LINK}${ma ? '&ma=' + ma : ''}\n\nTối nay, anh chị mời một người thân quen và làm theo kịch bản 30 phút. Đó là buổi coaching đầu tiên của anh chị.\n\nHai buổi học online cùng tôi:\n1. ${BUOI_1.chu}: thực hành buổi coaching đầu tiên\n2. ${BUOI_2.chu}: con đường làm nghề Coach\n\nNhắn Zalo giữ chỗ: ${ZALO}` },
    { luc: sau(1), td: 'Buổi coaching đầu tiên của ' + ten + ' thế nào?', nd: 'Anh chị đã mời ai cho buổi đầu tiên?\n\nHôm nay, anh chị thử chỉ một câu: "Điều gì ở chuyện này quan trọng với bạn nhất?" Rồi lặng im và nghe trọn câu trả lời.\n\nTrả lời thư này kể tôi nghe điều đã xảy ra. Tôi đọc từng thư.' },
    { luc: sau(3), td: 'Điều nghề xây dựng dạy tôi về con người', nd: 'Tôi xuất thân là kỹ sư xây dựng, rồi hơn 18 năm làm kinh doanh.\n\nTôi gặp nhiều người bên ngoài thành công mà bên trong mất phương hướng. Lúc đó tôi hiểu: công trình đứng vững nhờ phần nằm dưới mặt đất. Với con người, phần móng ấy là hiểu chính mình.\n\nCòn anh chị, trải nghiệm nào đã làm nên phần móng của mình?' },
    { luc: luc8(BUOI_1.ngay), td: 'Tối nay mình gặp nhau nhé ' + ten, nd: `Buổi 1 diễn ra lúc ${BUOI_1.chu}.\n\nAnh chị chuẩn bị một cuốn sổ và một câu hỏi mình đang mang trong lòng. Mình cùng thực hành ngay tại buổi.\n\nNhận đường dẫn tham dự qua Zalo: ${ZALO}` },
    { luc: luc8(BUOI_2.ngay), td: 'Tối nay: con đường làm nghề Coach', nd: `Buổi 2 diễn ra lúc ${BUOI_2.chu}.\n\nTôi mở toàn bộ lộ trình: công việc, thời gian và chi phí, để anh chị tự cân nhắc.\n\nNhận đường dẫn tham dự qua Zalo: ${ZALO}` },
    { luc: homSau, td: 'Bước tiếp theo của ' + ten, nd: 'Hai buổi học đã khép lại. Đây là bước tiếp theo cho người muốn làm nghề.\n\nChương trình nhập đội 30 ngày gồm 4 buổi thực hành theo nhóm 5 người, phí 139.000đ. Nhóm đầu tiên có 5 chỗ vì tôi trực tiếp kèm. Sau buổi nhóm thứ nhất, ai thấy chưa hợp được hoàn lại phí.\n\nTôi nhận vé đến 22 giờ tối nay, hoặc sớm hơn khi đủ 5 người. Nếu thấy hợp với mình, anh chị giữ chỗ và chuyển khoản tại đây:\nhttps://hoangbachdang.com/nghe-coach/nhap-doi\n\nMuốn trao đổi trước, anh chị trả lời thư này, tôi sẽ gọi.' },
  ];
  return ds.filter((t) => !t.luc || (t.luc - nay > 36e5 && t.luc - nay < 29.5 * 864e5))
    .map((t) => ({ ...t, nd: `Chào ${ten},\n\n${t.nd}\n\nHoàng Bạch Đằng\nAgeas Life\n\n--\nMuốn dừng nhận thư, anh chị trả lời thư này bằng chữ DỪNG.` }));
}

async function gui(to, t) {
  const body = { from: 'Coach Bạch Đằng <noreply@hoangbachdang.com>', to, reply_to: 'hoangbachdang@gmail.com', subject: t.td, text: t.nd };
  if (t.luc) body.scheduled_at = t.luc.toISOString();
  for (let i = 0; i < 2; i++) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (r.ok) return;
    if (r.status !== 429 || i) throw new Error('resend ' + r.status);
    await cho(1200);
  }
}
