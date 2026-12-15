"""Tạo trang Trà Mộc OTK ở tên miền riêng tramocotk.vercel.app từ trang gốc tra-otk/index.html.

Trang Trà Mộc OTK không ghi tên Bạch Đằng ở bất cứ đâu khách nhìn thấy (chữ, ảnh, thẻ chia sẻ).

output/tramocotk/ là Root Directory của dự án Vercel tên "tramocotk" (nhóm ageas-life, cùng kho GitHub này,
nối ngày 15/12/2026; Framework Preset: Other).
Thư mục chỉ chứa index.html đã đổi địa chỉ, 404.html và vercel.json. Ảnh (/tra-otk/img/...) và
API đặt hàng, nhận thiệp (/api/tra-don) lấy thẳng từ hoangbachdang.com qua rewrite, nên đơn hàng
vẫn về cùng Google Sheet "Đơn hàng Trà OTK" và email báo đơn.

SAU MỖI LẦN SỬA tra-otk/index.html: chạy lại
  python3 -I tools/tramocotk_clone.py
rồi commit cả thư mục output/tramocotk/ trong cùng lần sửa.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGIN = "https://hoangbachdang.com"
SLUG = "tramocotk"
BASE = f"https://{SLUG}.vercel.app"
OUT = os.path.join(ROOT, "output", SLUG)

REPLACE = [
    ('<link rel="canonical" href="https://hoangbachdang.com/tra-otk">', f'<link rel="canonical" href="{BASE}/">'),
    ('<meta property="og:url" content="https://hoangbachdang.com/tra-otk">', f'<meta property="og:url" content="{BASE}/">'),
    ('chan: "hoangbachdang.com/tra-otk",', f'chan: "{SLUG}.vercel.app",'),
    ('<meta property="og:image" content="https://hoangbachdang.com/tra-otk/img/og.jpg">', f'<meta property="og:image" content="{BASE}/tra-otk/img/og.jpg">'),
]

VERCEL = {
    "cleanUrls": True,
    "rewrites": [
        {"source": "/tra-otk/img/:path*", "destination": f"{ORIGIN}/tra-otk/img/:path*"},
        {"source": "/api/tra-don", "destination": f"{ORIGIN}/api/tra-don"},
    ],
    "headers": [
        {"source": "/(.*)", "headers": [{"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"}]},
    ],
}

NOT_FOUND = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Trà Mộc OTK</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/">
<style>body{{font-family:system-ui,sans-serif;background:#fbf1e6;color:#2a120c;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}}a{{color:#b3121b;font-weight:700}}</style>
</head><body><p>Trang này không có. <a href="/">Về trang Trà Mộc OTK</a></p></body></html>
"""


def main():
    src = open(os.path.join(ROOT, "tra-otk", "index.html"), encoding="utf-8").read()
    for old, new in REPLACE:
        if src.count(old) != 1:
            raise SystemExit(f"Không tìm thấy đúng một chỗ: {old}")
        src = src.replace(old, new)
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(src)
    open(os.path.join(OUT, "404.html"), "w", encoding="utf-8").write(NOT_FOUND)
    open(os.path.join(OUT, "vercel.json"), "w", encoding="utf-8").write(json.dumps(VERCEL, ensure_ascii=False, indent=2) + "\n")
    print("Đã tạo", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()
