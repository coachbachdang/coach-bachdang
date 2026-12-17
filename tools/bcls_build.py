"""Dựng trang hoangbachdang.com/bcls từ bản app Bát Cực Linh Số (tools/bcls_source.html).

Bản nguồn là app chạy trong Claude (dùng claude.use('downloads') để tải file).
Bản trên website đổi phần tải file sang tải trực tiếp của trình duyệt, thêm nút In,
thẻ chia sẻ (og) và bỏ liên kết tới hồ sơ nghiên cứu riêng.

Chạy:  python3 -I tools/bcls_build.py   rồi commit bcls/index.html
"""
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
s = (ROOT / "tools" / "bcls_source.html").read_text(encoding="utf-8")

def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, (old[:80], n)
    s = s.replace(old, new)

URL = "https://hoangbachdang.com/bcls"
DESC = ("Luận giải số điện thoại, biển số theo phương pháp Bát Cực Linh Số: tách cặp số, "
        "8 sao, mức năng lượng, khắc chế, chuỗi nhân quả, so sánh nhiều số và báo cáo in PDF cho khách.")

# Tiêu đề, mô tả, thẻ chia sẻ
rep("<title>Bát Cực Linh Số</title>",
    "<title>Bát Cực Linh Số – Luận giải số điện thoại | Coach Bạch Đằng</title>\n"
    f'<meta name="description" content="{DESC}">\n'
    f'<link rel="canonical" href="{URL}">\n'
    '<meta property="og:type" content="website">\n'
    f'<meta property="og:url" content="{URL}">\n'
    '<meta property="og:title" content="Bát Cực Linh Số – Luận giải số điện thoại">\n'
    f'<meta property="og:description" content="{DESC}">\n'
    f'<meta property="og:image" content="{URL}/og.png">\n'
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n'
    '<meta name="twitter:card" content="summary_large_image">')
a = s.index('<meta name="claude:search"'); b = s.index(">", a) + 1
s = s[:a] + s[b:]

# Câu chữ dành cho người đọc công khai
rep("Ghi chú tay đỏ ở trang 61: đổi chỗ số 7 và số 9", "Quy luật đổi chỗ số 7 và số 9")
rep("Các con số viết tay dưới bảng chi tiết ghi lại một quy luật đối xứng:", "Bảng 64 cặp ẩn một quy luật đối xứng:")
rep("<li><b>Ghi chú tay đỏ trang 61 là quy luật đổi 7 ⇄ 9</b>Các số viết tay chỉ có ở những cặp chứa 7 hoặc 9, và đều khớp quy luật ở mục Khắc chế. Phục Vị và Ngũ Quỷ được đánh dấu vì giữ nguyên sao.</li>",
    "<li><b>Quy luật đổi 7 ⇄ 9</b>Kiểm trên cả 28 cặp có chữ số 7 hoặc 9: đổi 7 thành 9 (hoặc ngược lại) làm sao lật sang sao đối ứng; Phục Vị và Ngũ Quỷ giữ nguyên sao.</li>")
rep(" (ghi chú tay tr. 61)`)", ")`)")

# Chân trang: bỏ liên kết hồ sơ riêng, thêm liên kết trang chủ
rep(' Danh mục tài liệu, dị bản và 10 chuyên đề: <a href="https://claude.ai/artifact/7VvHx4Zxd1f6VqPXQsEC8u" style="color:inherit">Hồ sơ nghiên cứu Bát Cực Linh Số</a>.</div></footer>',
    ' Công cụ do <a href="https://hoangbachdang.com/" style="color:inherit">Coach Bạch Đằng · hoangbachdang.com</a> biên soạn để học và tham khảo.</div></footer>')

# Tải file trực tiếp + nút In
rep('<button id="bHtml" hidden>Tải bản HTML để in</button>',
    '<button id="bHtml" hidden>Tải bản HTML để in</button><button id="bPrint" hidden>In báo cáo</button>')
rep("""(async()=>{try{DL=(await window.claude?.use?.('downloads'))||null}catch(e){DL=null}$('bPdf').hidden=$('bHtml').hidden=!DL;if(!DL)$('repMsg').textContent='Nút tải PDF hiện khi mở app trong Claude; trong lúc đó có thể sao chép nội dung.'})();""",
    """const nativeSave=({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:filename.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);return Promise.resolve({status:'saved'})};
DL={save:nativeSave};$('bPdf').hidden=$('bHtml').hidden=$('bPrint').hidden=false;
$('bPrint').addEventListener('click',()=>window.print());""")
rep("</style>\n<script>new MutationObserver",
    "@media print{@page{size:A4;margin:14mm}body{background:#fff}body>*:not(#baocao){display:none!important}#baocao,#baocao[hidden]{display:block!important;padding:0;background:#fff}#baocao>.wrap>*:not(#pv){display:none!important}#pv{box-shadow:none!important;max-width:none!important;height:auto!important;overflow:visible!important;border-radius:0!important;background:#fff}.sheet{font-size:14px!important}.sheet .rf{margin-top:14px!important}.sheet h2{margin:16px 0 6px!important}#scaler{transform:none!important;width:auto!important}.sheet{width:auto!important;padding:0}}\n</style>\n<script>new MutationObserver")

(ROOT / "bcls").mkdir(exist_ok=True)
(ROOT / "bcls" / "index.html").write_text(s, encoding="utf-8")
print("ok", len(s))
