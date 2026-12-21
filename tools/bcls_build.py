"""Dựng khu vực riêng hoangbachdang.com/bcls từ bản app Bát Cực Linh Số.

Bản nguồn là app chạy trong Claude (dùng claude.use('downloads') để tải file); tệp nguồn
KHÔNG nằm trong repo. Bản website đổi phần tải file sang tải trực tiếp của trình duyệt,
thêm nút In và nút khóa app, rồi đóng gói vào api/_bcls_payload.js. Máy chủ (api/bcls.js)
chỉ trả app về sau khi nhập đúng mã truy cập; bcls/index.html là trang nhập mã.

Chạy:  python3 -I tools/bcls_build.py ĐƯỜNG_DẪN_TỆP_NGUỒN.html   rồi commit
       bcls/index.html và api/_bcls_payload.js
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
s = Path(sys.argv[1]).read_text(encoding="utf-8")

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
    "<title>Bát Cực Linh Số · Khu vực riêng</title>\n<meta name=\"robots\" content=\"noindex, nofollow\">")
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
    ' Công cụ do <a href="https://hoangbachdang.com/" style="color:inherit">Coach Bạch Đằng · hoangbachdang.com</a> biên soạn để học và tham khảo. · <a href="#" id="bclsLock" style="color:inherit">Khóa app trên thiết bị này</a></div></footer>')

# Tải file trực tiếp + nút In
rep('<button id="bHtml" hidden>Tải bản HTML để in</button>',
    '<button id="bHtml" hidden>Tải bản HTML để in</button><button id="bPrint" hidden>In báo cáo</button>')
rep("""(async()=>{try{DL=(await window.claude?.use?.('downloads'))||null}catch(e){DL=null}$('bPdf').hidden=$('bHtml').hidden=!DL;if(!DL)$('repMsg').textContent='Nút tải PDF hiện khi mở app trong Claude; trong lúc đó có thể sao chép nội dung.'})();""",
    """const nativeSave=({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:filename.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);return Promise.resolve({status:'saved'})};
DL={save:nativeSave};$('bPdf').hidden=$('bHtml').hidden=$('bPrint').hidden=false;
$('bPrint').addEventListener('click',()=>window.print());
$('bclsLock').addEventListener('click',async e=>{e.preventDefault();let t=null;try{t=localStorage.getItem('bcls.tok')||sessionStorage.getItem('bcls.tok');localStorage.removeItem('bcls.tok');sessionStorage.removeItem('bcls.tok')}catch(x){}try{if(t)await fetch('/api/bcls',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fn:'logout',token:t})})}catch(x){}location.reload()});""")
rep("</style>\n<script>new MutationObserver",
    "@media print{@page{size:A4;margin:14mm}body{background:#fff}body>*:not(#baocao){display:none!important}#baocao,#baocao[hidden]{display:block!important;padding:0;background:#fff}#baocao>.wrap>*:not(#pv){display:none!important}#pv{box-shadow:none!important;max-width:none!important;height:auto!important;overflow:visible!important;border-radius:0!important;background:#fff}.sheet{font-size:14px!important}.sheet .rf{margin-top:14px!important}.sheet h2{margin:16px 0 6px!important}#scaler{transform:none!important;width:auto!important}.sheet{width:auto!important;padding:0}}\n</style>\n<script>new MutationObserver")

(ROOT / "api" / "_bcls_payload.js").write_text(
    "// App Bát Cực Linh Số, chỉ trả về qua api/bcls.js sau khi nhập đúng mã. Tạo bởi tools/bcls_build.py\n"
    "module.exports = " + json.dumps(s, ensure_ascii=False) + ";\n", encoding="utf-8")
(ROOT / "bcls").mkdir(exist_ok=True)
(ROOT / "bcls" / "index.html").write_text((ROOT / "tools" / "bcls_gate.html").read_text(encoding="utf-8"), encoding="utf-8")
print("ok", len(s))
