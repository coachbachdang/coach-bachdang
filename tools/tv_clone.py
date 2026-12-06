"""Nhân bản trang Bcons Central Park cho chuyên viên tư vấn khác, mỗi người một dự án Vercel riêng.

Mỗi người trong TVS có thư mục output/<slug>/ làm Root Directory của dự án Vercel tên <slug>
(trang chạy ở https://<slug>.vercel.app). Thư mục chỉ chứa 3 trang HTML đã đổi tên, số điện thoại,
và vercel.json. Ảnh, bảng giá (gia-can.json), dữ liệu nội bộ, engine.js, xuất Excel, PDF được lấy
thẳng từ hoangbachdang.com (vercel.json rewrite), nên giá và chính sách luôn là bản mới nhất.
Khách để lại thông tin trên trang nhân bản vẫn về cùng Google Sheet, cột nguồn ghi tên miền và tên người tư vấn.

SAU MỖI LẦN SỬA BPTH/index.html, baogia-bpth/index.html, baogia-bpth/phieu/index.html: chạy lại
  python3 -I tools/tv_clone.py
rồi commit cả thư mục output/<slug>/ trong cùng lần sửa.
Thêm người tư vấn mới: thêm dòng !output/<slug> vào .vercelignore (thư mục output bị bỏ qua khi dựng trang)
và chuyển hướng /output/<slug>/ trong vercel.json gốc về tên miền riêng.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGIN = "https://hoangbachdang.com"

TVS = [
    {"slug": "bcons-thuhuong", "name": "Thu Hường", "greet": "chị Thu Hường", "ascii": "Thu Huong",
     "phone": "0783 493 139", "tel": "0783493139"},
]

ME_NAME, ME_PHONE, ME_TEL = "Bạch Đằng", "0784 313 668", "0784313668"

PRIVACY_DATE = "06/12/2026"

def privacy(tv, base, dom, out_dir):
    s = open(os.path.join(ROOT, "chinh-sach-quyen-rieng-tu.html"), encoding="utf-8").read()
    n, ph, tel = tv["name"], tv["phone"], tv["tel"]
    R = [
        ("Chính sách quyền riêng tư | Bạch Đằng · Tư vấn Bcons Central Park", f"Chính sách quyền riêng tư | {n} · Tư vấn Bcons Central Park"),
        ("Cách Bạch Đằng thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân khi anh chị đăng ký tư vấn, tra giá căn hộ Bcons Central Park hoặc gửi biểu mẫu trên Facebook.",
         f"Cách {n} thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân khi anh chị đăng ký tư vấn, tra giá căn hộ Bcons Central Park trên {dom}."),
        (f'href="{ORIGIN}/chinh-sach-quyen-rieng-tu"', f'href="{base}/chinh-sach-quyen-rieng-tu"'),
        ("Bạch Đằng · Tư vấn căn hộ</span>", f"{n} · Tư vấn căn hộ</span>"),
        ("Cập nhật ngày 06/12/2026", f"Cập nhật ngày {PRIVACY_DATE}"),
        ("Chính sách này cho anh chị biết Bạch Đằng thu thập", f"Chính sách này cho anh chị biết {n} thu thập"),
        ("<li>Trang thông tin dự án Bcons Central Park: hoangbachdang.com/BPTH</li>", f"<li>Trang thông tin dự án Bcons Central Park: {dom}</li>"),
        ("<li>Công cụ tra giá theo mã căn và phiếu báo giá: hoangbachdang.com/baogia-bpth/phieu</li>", f"<li>Công cụ tra giá theo mã căn và phiếu báo giá: {dom}/baogia-bpth/phieu</li>"),
        ("      <li>Biểu mẫu đăng ký trong quảng cáo trên Facebook, Instagram của Bạch Đằng</li>\n", ""),
        ("<p>Hoàng Bạch Đằng, chuyên viên tư vấn căn hộ, Sàn Trung Tâm | Bcons Homes.</p>",
         f"<p>{n}, chuyên viên tư vấn căn hộ, Sàn Trung Tâm | Bcons Homes.</p>"),
        ('<p>Điện thoại, Zalo: <a href="tel:0784313668">0784 313 668</a> · Email: <a href="mailto:hoangbachdang@gmail.com">hoangbachdang@gmail.com</a></p>',
         f'<p>Điện thoại, Zalo: <a href="tel:{tel}">{ph}</a></p>'),
        ("      <li>Với biểu mẫu trên Facebook: các câu trả lời anh chị điền trong biểu mẫu</li>\n", ""),
        ("Bạch Đằng không thu thập số căn cước", f"{n} không thu thập số căn cước"),
        ("Bạch Đằng chỉ xử lý thông tin khi anh chị đánh dấu đồng ý", f"{n} chỉ xử lý thông tin khi anh chị đánh dấu đồng ý"),
        ("bằng cách nhắn Zalo hoặc gọi 0784 313 668.", f"bằng cách nhắn Zalo hoặc gọi {ph}."),
        ("Bạch Đằng không mua, bán, cho thuê", f"{n} không mua, bán, cho thuê"),
        ("Vercel (lưu trữ website), Meta (khi anh chị gửi biểu mẫu trên Facebook, Instagram), Zalo", "Vercel (lưu trữ website), Zalo"),
        # Danh sách đăng ký do người hỗ trợ kỹ thuật quản lý: nêu vai trò, không nêu tên (luật yêu cầu cho khách biết thông tin đi đến đâu)
        ("<li>Nhà cung cấp dịch vụ kỹ thuật giúp vận hành trang: Google",
         "<li>Người hỗ trợ kỹ thuật vận hành trang, quản lý danh sách đăng ký; người này không dùng thông tin của anh chị để liên hệ tư vấn</li>\n      <li>Nhà cung cấp dịch vụ kỹ thuật giúp vận hành trang: Google"),
        ("Để thực hiện các quyền trên, anh chị gọi hoặc nhắn Zalo 0784 313 668, hoặc gửi email hoangbachdang@gmail.com. Bạch Đằng sẽ phản hồi",
         f"Để thực hiện các quyền trên, anh chị gọi hoặc nhắn Zalo {ph}. {n} sẽ phản hồi"),
        ('nhắn "KHÔNG GỌI" qua Zalo hoặc tin nhắn tới 0784 313 668.', f'nhắn "KHÔNG GỌI" qua Zalo hoặc tin nhắn tới {ph}.'),
        ("<p>Danh sách đăng ký chỉ do Bạch Đằng quản lý, không công khai trên trang.",
         f"<p>Danh sách đăng ký chỉ {n} và người hỗ trợ kỹ thuật vận hành trang xem được, không công khai trên trang."),
        ("Bạch Đằng không chủ động thu thập thông tin của người dưới 18 tuổi.", f"{n} không chủ động thu thập thông tin của người dưới 18 tuổi."),
        ("<p>© 2026 Bạch Đằng | 0784 313 668 · ", f"<p>© 2026 {n} | {ph} · "),
    ]
    for a, b in R:
        assert s.count(a) == 1, f"chính sách: không thấy đúng 1 lần: {a[:60]}"
        s = s.replace(a, b)
    left = [m.group(0) for m in re.finditer(r"0784 ?313 ?668|784313668|hoangbachdang@|hoangbachdang\.com|Facebook|Meta", s)]
    assert not left, f"chính sách còn: {left[:5]}"
    assert "Bạch Đằng" not in s, "chính sách còn tên Bạch Đằng"
    open(os.path.join(out_dir, "chinh-sach-quyen-rieng-tu.html"), "w", encoding="utf-8").write(s)

def build(tv):
    dom = tv.get("domain") or f'{tv["slug"]}.vercel.app'
    base = f"https://{dom}"
    out_dir = os.path.join(ROOT, "output", tv["slug"])
    tv_js = '<script>window.TV = ' + json.dumps({"name": tv["name"], "phone": tv["phone"], "ascii": tv["ascii"]}, ensure_ascii=False) + ';</script>'
    src_tag = ' + " · TV ' + tv["name"] + '"'

    def common(s):
        # Thẻ meta, đường dẫn tuyệt đối: về tên miền của người tư vấn
        s = s.replace(f'href="{ORIGIN}/BPTH"', f'href="{base}/BPTH"')
        s = s.replace(f'href="{ORIGIN}/baogia-bpth/phieu"', f'href="{base}/baogia-bpth/phieu"')
        s = s.replace(f'content="{ORIGIN}/baogia-bpth/phieu"', f'content="{base}/baogia-bpth/phieu"')
        s = s.replace(f'"{ORIGIN}/baogia-bpth/phieu"', 'location.origin + "/baogia-bpth/phieu"')
        s = s.replace(f'"{ORIGIN}/baogia-bpth"', 'location.origin + "/baogia-bpth"')
        s = s.replace('>hoangbachdang.com/BPTH<', f'>{dom}/BPTH<')
        # Nguồn khách trong Google Sheet: thêm tên người tư vấn
        s = s.replace("location.host + location.pathname", "location.host + location.pathname" + src_tag)
        # Người tư vấn đứng tên trên engine.js, xuất Excel, PDF
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + tv_js, 1) if '<meta charset="utf-8">' in s else s.replace("<head>", "<head>\n" + tv_js, 1)
        return s

    def public(s):
        # Câu ghi ai biên soạn: trang của người tư vấn, nội dung lập từ tài liệu dự án
        s = s.replace(f"Trang thông tin do chuyên viên tư vấn {ME_NAME} (Sàn Trung Tâm | Bcons Homes) biên soạn từ",
                      f"Trang thông tin của chuyên viên tư vấn {tv['name']} (Sàn Trung Tâm | Bcons Homes), biên soạn từ")
        s = s.replace(f"Công cụ báo giá do chuyên viên tư vấn {ME_NAME} (Sàn Trung Tâm | Bcons Homes) xây dựng từ",
                      f"Công cụ báo giá của chuyên viên tư vấn {tv['name']} (Sàn Trung Tâm | Bcons Homes), lập từ")
        s = s.replace(f"Chào anh {ME_NAME}", f"Chào {tv['greet']}")
        s = s.replace(ME_NAME, tv["name"]).replace(ME_PHONE, tv["phone"]).replace(ME_TEL, tv["tel"])
        # Trang nhân bản không lên Google: tránh trùng nội dung với hoangbachdang.com
        if 'name="robots"' not in s:
            s = s.replace("</title>", '</title>\n<meta name="robots" content="noindex, follow">', 1)
        return s

    def internal(s):
        # Trang nội bộ: chỉ đổi chữ ký tin Zalo; các câu "Báo Bạch Đằng cập nhật" giữ nguyên (người quản lý dữ liệu)
        return s.replace(f'"{ME_NAME} · {ME_PHONE}"', f'"{tv["name"]} · {tv["phone"]}"')

    pages = [("BPTH/index.html", public), ("baogia-bpth/phieu/index.html", public), ("baogia-bpth/index.html", internal)]
    for rel, fn in pages:
        s = open(os.path.join(ROOT, rel), encoding="utf-8").read()
        s = fn(common(s))
        left = [m.group(0) for m in re.finditer(r"0784 ?313 ?668|784313668", s)]
        assert not left, f"{rel}: còn số của {ME_NAME}: {left[:3]}"
        if fn is public:
            assert ME_NAME not in s, f"{rel}: còn tên {ME_NAME}"
            assert s.count(ORIGIN) == s.count(f"{ORIGIN}/BPTH/img/og-"), f"{rel}: còn đường dẫn về {ORIGIN}"
        assert "window.TV = " in s, f"{rel}: thiếu window.TV"
        p = os.path.join(out_dir, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, "w", encoding="utf-8").write(s)
        if rel == "BPTH/index.html":
            # Trang chủ = trang thông tin (file thật, không dùng rewrite: rewrite tới .../index.html báo 404 khi bật cleanUrls)
            open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8").write(
                s.replace(f'<link rel="canonical" href="{base}/BPTH">', f'<link rel="canonical" href="{base}/">'))

    # Trang 404 riêng: gõ sai đường dẫn vẫn về trang của người tư vấn
    page404 = f"""<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Không tìm thấy trang | Bcons Central Park · {tv['name']}</title><meta name="robots" content="noindex">
<style>body{{margin:0;font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f6f4ee;color:#1f2a24;display:grid;place-items:center;min-height:100vh}}
main{{max-width:420px;padding:32px 24px;text-align:center}}h1{{font-size:22px;margin:0 0 8px}}p{{margin:0 0 20px;color:#55605a}}
a{{display:block;margin:10px 0;padding:12px 16px;border-radius:10px;text-decoration:none;font-weight:600}}
.p{{background:#1f4d3a;color:#fff}}.s{{background:#fff;color:#1f4d3a;border:1px solid #cfd8d2}}</style></head>
<body><main><h1>Không tìm thấy trang này</h1><p>Đường dẫn có thể đã đổi. Anh chị xem thông tin dự án hoặc nhắn {tv['name']} để được gửi đúng link.</p>
<a class="p" href="/">Trang thông tin Bcons Central Park</a><a class="s" href="/baogia-bpth/phieu">Tra giá theo mã căn</a>
<a class="s" href="https://zalo.me/{tv['tel']}" target="_blank" rel="noopener">Nhắn Zalo {tv['name']} · {tv['phone']}</a></main></body></html>
"""
    open(os.path.join(out_dir, "404.html"), "w", encoding="utf-8").write(page404)

    # Chính sách quyền riêng tư riêng: người tư vấn chịu trách nhiệm; danh sách đăng ký do người hỗ trợ kỹ thuật quản lý (không nêu tên)
    privacy(tv, base, dom, out_dir)

    proxy = lambda src, dst: {"source": src, "destination": ORIGIN + dst}
    cfg = {
        "cleanUrls": True,
        "rewrites": [
            proxy("/BPTH/img/:path*", "/BPTH/img/:path*"),
            proxy("/baogia-bpth/plan/:path*", "/baogia-bpth/plan/:path*"),
            proxy("/baogia-bpth/vendor/:path*", "/baogia-bpth/vendor/:path*"),
            proxy("/api/xem-can", "/api/xem-can"),
            proxy("/baogia-bpth/:file(engine\\.js|plans\\.js|xuat-excel\\.js|xuat-pdf\\.js|gia-can\\.json|data\\.enc\\.json)", "/baogia-bpth/:file"),
        ],
        "headers": [{"source": "/(.*)", "headers": [{"key": "X-Robots-Tag", "value": "noindex"}]}],
    }
    json.dump(cfg, open(os.path.join(out_dir, "vercel.json"), "w"), ensure_ascii=False, indent=2)
    print(f'{tv["name"]}: output/{tv["slug"]}/ → https://{dom}')

if __name__ == "__main__":
    for tv in TVS: build(tv)
