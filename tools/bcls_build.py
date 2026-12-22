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

# Nhật ký đăng nhập, thiết bị đang đăng nhập, đổi mã truy cập (chỉ có trên bản web)
LOGIC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.4 8.4-7 10-3.6-1.6-7-5-7-10V6z"/><path d="M12 8v4l2.5 1.5"/></svg>'
LOCKIC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
rep('<b>Nguồn</b><span>Tài liệu và mức tin cậy</span></a></div>',
    '<b>Nguồn</b><span>Tài liệu và mức tin cậy</span></a></div><h4>Bảo mật</h4><div class="mg2"><a href="#" class="bclsLogOpen">' + LOGIC + '<b>Nhật ký đăng nhập</b><span>Ai đã mở app, trên thiết bị nào</span></a><a href="#" id="bclsLock2">' + LOCKIC + '<b>Khóa app</b><span>Đăng xuất trên thiết bị này</span></a></div>')
rep('<a href="#" id="bclsLock" style="color:inherit">Khóa app trên thiết bị này</a></div></footer>',
    '<a href="#" id="bclsLock" style="color:inherit">Khóa app trên thiết bị này</a> · <a href="#" class="bclsLogOpen" style="color:inherit">Nhật ký đăng nhập</a></div></footer>')
BL = r"""<div id="bclsLog" hidden role="dialog" aria-modal="true" aria-labelledby="blTitle"><div class="bl-box">
<div class="bl-h"><b id="blTitle">Nhật ký đăng nhập</b><button type="button" id="blClose">Đóng</button></div>
<div id="blBody"></div>
<details class="bl-pin" id="blPinWrap" hidden><summary>Đổi mã truy cập</summary><form id="blPin" novalidate>
<label for="blOld">Mã hiện tại</label><input id="blOld" type="password" autocomplete="current-password">
<label for="blNew">Mã mới (tối thiểu 6 ký tự)</label><input id="blNew" type="password" autocomplete="new-password">
<label for="blNew2">Nhập lại mã mới</label><input id="blNew2" type="password" autocomplete="new-password">
<button type="submit" class="bl-pri">Đổi mã</button><p id="blPinMsg" class="bl-note" role="status"></p></form></details>
</div></div>
<style>
#bclsLog{position:fixed;inset:0;z-index:70;background:rgba(5,18,17,.6);display:flex;align-items:flex-start;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 10px 10px}
#bclsLog[hidden]{display:none}
#bclsLog .bl-box{width:min(760px,100%);max-height:calc(100dvh - 20px);overflow:auto;background:var(--bg);color:var(--ink);border:1px solid var(--gold);border-radius:18px;padding:18px clamp(14px,3vw,26px) 24px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6)}
#bclsLog .bl-h{display:flex;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:-18px;background:var(--bg);padding:6px 0 10px;margin-top:-6px;z-index:1}
#bclsLog .bl-h b{font:700 28px/1.1 'Cormorant Garamond','Be Vietnam Pro',serif}
#bclsLog h3{font-size:17px;margin:22px 0 8px}
#bclsLog .bl-sum{padding:12px 14px;border-radius:12px;background:var(--panel);border-left:4px solid #2a7a4b}
#bclsLog .bl-sum.warn{border-left-color:#c8102e;font-weight:600}
#bclsLog ul.bl-ss,#bclsLog ol.bl-ev{list-style:none;margin:0;padding:0}
#bclsLog .bl-s{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line)}
#bclsLog .bl-s button{flex:0 0 auto;min-height:40px}
#bclsLog .bl-tag{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;background:var(--sel);color:var(--selt);font-size:12.5px;font-weight:600;vertical-align:2px}
#bclsLog .bl-m{font-size:13.5px;color:var(--mute)}
#bclsLog .bl-ev li{display:grid;grid-template-columns:minmax(0,9.5em) minmax(0,1fr);gap:10px;padding:9px 0 9px 10px;border-bottom:1px solid var(--line);border-left:3px solid transparent}
#bclsLog .bl-ev li.fail{border-left-color:#c8102e}
#bclsLog .bl-ev li.fail b{color:#c8102e}
#bclsLog .bl-t{font-size:13.5px;color:var(--mute);font-variant-numeric:tabular-nums}
#bclsLog .bl-seg{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
#bclsLog .bl-seg button{min-height:38px;font-size:14px}
#bclsLog .bl-seg button[aria-pressed=true]{background:var(--sel);color:var(--selt);border-color:var(--sel);font-weight:600}
#bclsLog .bl-pri{background:var(--seal);border-color:var(--seal);color:#fff;font-weight:600;min-height:44px;margin-top:12px}
#bclsLog .bl-note{font-size:13.5px;color:var(--mute)}
#bclsLog .bl-err{color:#c8102e;font-weight:600}
#bclsLog .bl-own{margin-top:14px;padding:12px 14px;border-radius:12px;border:1.5px solid var(--gold)}
#bclsLog .bl-own.me{background:var(--panel)}
#bclsLog .bl-own form{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
#bclsLog .bl-own input{flex:1 1 180px;min-height:46px;font:inherit;padding:8px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:inherit}
#bclsLog .bl-own .bl-pri{margin-top:0}
#bclsLog .bl-pin{margin-top:22px;border-top:1px solid var(--line);padding-top:12px}
#bclsLog .bl-pin summary{cursor:pointer;font-weight:600;min-height:40px;display:flex;align-items:center}
#bclsLog .bl-pin label{display:block;font-size:14px;font-weight:600;margin:10px 0 4px}
#bclsLog .bl-pin input{width:100%;max-width:340px;min-height:46px;font:inherit;padding:8px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:inherit}
@media (max-width:520px){#bclsLog .bl-ev li{grid-template-columns:1fr;gap:2px}}
@media print{#bclsLog{display:none!important}}
</style>
<script>
(()=>{
const $=id=>document.getElementById(id),D=$('bclsLog');let J=null,F='all',last=null;
const tok=()=>{try{return localStorage.getItem('bcls.tok')||sessionStorage.getItem('bcls.tok')}catch(e){return null}};
const api=b=>fetch('/api/bcls',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...b,token:tok()})}).then(r=>r.json());
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=t=>t?new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}):'—';
const EV={login:'Đăng nhập',open:'Mở lại app',fail:'Nhập sai mã',setup:'Tạo mã truy cập',logout:'Khóa app',revoke:'Đăng xuất một thiết bị',others:'Đăng xuất các thiết bị khác',pin:'Đổi mã truy cập',bind:'Đặt máy chính',unbind:'Bỏ máy chính',recover:'Khôi phục bằng mã khôi phục'};
const where=x=>[x.place,x.ip&&('IP '+x.ip)].filter(Boolean).join(' · ');
function render(){
  const {entries,sessions,days}=J,o=J.owner||{},wk=Date.now()-7*864e5,fails=entries.filter(e=>e.ev==='fail'),f7=fails.filter(e=>e.t>=wk).length;
  const list=entries.filter(e=>F==='all'||(F==='fail'?e.ev==='fail':e.ev!=='fail'));
  const own=!o.set?`<div class="bl-own"><b>Chưa có máy chính.</b> Mở mục này trên iPhone của anh, nhập mã hiện tại rồi bấm “Đặt máy này làm máy chính”. Từ lúc đó chỉ máy chính đổi được mã và đăng xuất được thiết bị khác.<form id="blBind" novalidate><input id="blBindPin" type="password" autocomplete="current-password" placeholder="Mã truy cập hiện tại" aria-label="Mã truy cập hiện tại"><button type="submit" class="bl-pri">Đặt máy này làm máy chính</button></form><p id="blBindMsg" class="bl-note" role="status"></p></div>`
   :o.me?`<div class="bl-own me"><b>Máy này là máy chính</b> (${E(o.dev)}, từ ${T(o.t)}). Chỉ máy này đổi được mã và đăng xuất được thiết bị khác. <button type="button" id="blUnbind">Bỏ máy chính</button></div>`
   :`<div class="bl-own"><b>Máy chính:</b> ${E(o.dev||'máy đã đăng ký')}${o.place?' · '+E(o.place):''}. Đổi mã và đăng xuất thiết bị chỉ làm được trên máy chính.</div>`;
  $('blPinWrap').hidden=!o.me;
  const ss=sessions.map(x=>`<li class="bl-s"><div><b>${E(x.dev||'Phiên trước khi có nhật ký')}</b>${x.cur?`<span class="bl-tag">Thiết bị này${o.me?' · máy chính':''}</span>`:''}<div class="bl-m">${E(where(x)||'Chưa có thông tin khu vực')}</div><div class="bl-m">${x.c?'Đăng nhập '+T(x.c)+' · ':''}Hoạt động gần nhất ${T(x.l)}</div></div>${x.cur||!o.me?'':`<button type="button" data-rv="${E(x.id)}">Đăng xuất</button>`}</li>`).join('');
  $('blBody').innerHTML=`<div class="bl-sum${f7?' warn':''}">${f7?`Có ${f7} lần nhập sai mã trong 7 ngày qua. Khi thấy lần lạ: trên máy chính, đổi mã truy cập và đăng xuất các thiết bị khác.`:'7 ngày qua: mọi lần đăng nhập đều nhập đúng mã.'}</div>${own}
  <h3>Thiết bị đang đăng nhập (${sessions.length})</h3><ul class="bl-ss">${ss||'<li class="bl-note">Chưa có phiên nào.</li>'}</ul>
  ${sessions.length>1&&o.me?'<button type="button" id="blOthers" class="bl-pri">Đăng xuất các thiết bị khác</button>':''}
  <h3>Lịch sử ${days} ngày</h3>
  <div class="bl-seg" role="group" aria-label="Lọc lịch sử"><button type="button" data-f="all" aria-pressed="${F==='all'}">Tất cả (${entries.length})</button><button type="button" data-f="ok" aria-pressed="${F==='ok'}">Truy cập</button><button type="button" data-f="fail" aria-pressed="${F==='fail'}">Nhập sai (${fails.length})</button></div>
  <ol class="bl-ev">${list.map(e=>`<li class="${e.ev==='fail'?'fail':''}"><span class="bl-t">${T(e.t)}</span><span><b>${EV[e.ev]||E(e.ev)}</b>${e.dev?' · '+E(e.dev):''}<br><span class="bl-m">${E(where(e))}</span></span></li>`).join('')||'<li class="bl-note">Chưa có dữ liệu.</li>'}</ol>
  <p class="bl-note">Nhật ký ghi từ ngày 21/12/2026: mỗi lần đăng nhập, mỗi lần nhập sai mã, và lần mở lại app (tối đa một lần mỗi giờ cho mỗi thiết bị). Khu vực ước lượng theo mạng, có thể lệch tỉnh thành khi dùng 4G hoặc VPN.</p>`;
}
async function load(){
  $('blBody').innerHTML='<p class="bl-note">Đang tải…</p>';
  let j;try{j=await api({fn:'log'})}catch(e){$('blBody').innerHTML='<p class="bl-err">Chưa kết nối được máy chủ. Thử lại sau.</p>';return}
  if(!j.ok){$('blBody').innerHTML=`<p class="bl-err">${E(j.error)}</p>`;if(j.code==='auth')setTimeout(()=>location.reload(),1500);return}
  J=j.data;render();
}
function open(e){if(e)e.preventDefault();last=document.activeElement;D.hidden=false;$('blClose').focus();load()}
function close(){D.hidden=true;if(last&&last.focus)last.focus()}
document.querySelectorAll('.bclsLogOpen').forEach(a=>a.addEventListener('click',open));
$('bclsLock2').addEventListener('click',e=>{e.preventDefault();$('bclsLock').click()});
$('blClose').addEventListener('click',close);
D.addEventListener('click',async e=>{
  if(e.target===D)return close();
  const f=e.target.closest('[data-f]');if(f&&J){F=f.dataset.f;render();return}
  const rv=e.target.closest('[data-rv]');
  if(rv){if(!confirm('Đăng xuất thiết bị này? Thiết bị đó cần nhập lại mã truy cập để mở app.'))return;rv.disabled=true;const j=await api({fn:'revoke',id:rv.dataset.rv});if(!j.ok)alert(j.error);load();return}
  if(e.target.id==='blUnbind'){if(!confirm('Bỏ máy chính? Sau đó cần đặt lại máy chính trước khi đổi mã hoặc đăng xuất thiết bị.'))return;e.target.disabled=true;const j=await api({fn:'unbind'});if(!j.ok)alert(j.error);load();return}
  if(e.target.id==='blOthers'){if(!confirm('Đăng xuất tất cả thiết bị khác, chỉ giữ thiết bị đang dùng?'))return;e.target.disabled=true;const j=await api({fn:'logoutOthers'});if(!j.ok)alert(j.error);load()}
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!D.hidden)close()});
D.addEventListener('submit',async e=>{
  if(e.target.id!=='blBind')return;e.preventDefault();const m=$('blBindMsg'),pin=$('blBindPin').value;
  if(!pin){m.textContent='Nhập mã truy cập hiện tại.';return}
  m.textContent='Đang đặt…';let j;try{j=await api({fn:'bind',pin})}catch(x){m.textContent='Chưa kết nối được máy chủ.';return}
  if(!j.ok){m.textContent=j.error;return}load();
});
$('blPin').addEventListener('submit',async e=>{
  e.preventDefault();const m=$('blPinMsg'),o=$('blOld').value,n=$('blNew').value;
  if(n.length<6){m.textContent='Mã mới cần tối thiểu 6 ký tự.';return}
  if(n!==$('blNew2').value){m.textContent='Hai lần nhập mã mới chưa khớp.';return}
  m.textContent='Đang đổi…';let j;try{j=await api({fn:'changePin',old:o,pin:n})}catch(x){m.textContent='Chưa kết nối được máy chủ.';return}
  if(!j.ok){m.textContent=j.error;return}
  ['blOld','blNew','blNew2'].forEach(i=>$(i).value='');m.textContent='Đã đổi mã truy cập. Lần đăng nhập sau dùng mã mới.';load();
});
})();
</script>
"""
i = s.rfind('</body>')
assert i > 0
s = s[:i] + BL + s[i:]

# Bộ đọc ảnh tự lưu trữ tại /bcls/ocr/ (không phụ thuộc CDN)
rep('<script id="core">', '<script>window.BCLS_OCR="/bcls/ocr/"</script><script id="core">')

(ROOT / "api" / "_bcls_payload.js").write_text(
    "// App Bát Cực Linh Số, chỉ trả về qua api/bcls.js sau khi nhập đúng mã. Tạo bởi tools/bcls_build.py\n"
    "module.exports = " + json.dumps(s, ensure_ascii=False) + ";\n", encoding="utf-8")
(ROOT / "bcls").mkdir(exist_ok=True)
(ROOT / "bcls" / "index.html").write_text((ROOT / "tools" / "bcls_gate.html").read_text(encoding="utf-8"), encoding="utf-8")
print("ok", len(s))
