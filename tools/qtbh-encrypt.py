#!/usr/bin/env python3
"""Mã hóa trang Quy trình bán hàng (/qtbh) bằng mật khẩu.

Cách dùng:
  QTBH_PW='mật khẩu' python3 tools/qtbh-encrypt.py <đường dẫn file HTML gốc của app>
(không đặt QTBH_PW thì script hỏi mật khẩu khi chạy)

File HTML gốc là bản app trên Claude. Không đưa file gốc vào repo: repo công khai.
Script tự chỉnh bản gốc cho web (noindex, bỏ thẻ chỉ dùng trong Claude, thêm nút khóa)
rồi ghi qtbh/app.enc.json. Cùng định dạng với baogia-bpth/data.enc.json:
PBKDF2-SHA256 310.000 vòng, AES-GCM 256 bit, mỗi lần chạy sinh salt và iv mới.
"""
import base64, getpass, json, os, re, sys
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ITER = 310000
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "qtbh", "app.enc.json")


def web_version(src):
    src = re.sub(r'<meta name="claude:search" content="[^"]*">\n?', "", src)
    i = src.find('<script type="module">const h=self.claude?.hot')
    if i >= 0:
        j = src.index("</script>", i) + len("</script>")
        src = src[:i] + src[j:]
    if 'name="robots"' not in src:
        src = src.replace("</title>", '</title>\n<meta name="robots" content="noindex, nofollow, noarchive">\n<meta name="theme-color" content="#12312c">', 1)
    lock = ('<p><a href="#" id="lockq" style="color:#c9a15a">Khóa trang trên máy này</a></p>\n'
            "<script>document.getElementById('lockq').addEventListener('click',e=>{e.preventDefault();"
            "try{localStorage.removeItem('qtbh-key-v1')}catch(_){}location.reload()})</script>\n")
    k = src.rindex("</div></footer>")
    return src[:k] + lock + src[k:]


def main():
    src = open(sys.argv[1], encoding="utf-8").read()
    pw = os.environ.get("QTBH_PW") or getpass.getpass("Mật khẩu: ")
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(pw.strip().encode())
    ct = AESGCM(key).encrypt(iv, web_version(src).encode("utf-8"), None)
    b = lambda x: base64.b64encode(x).decode()
    json.dump({"v": 1, "alg": "AES-GCM", "kdf": "PBKDF2-SHA256", "iter": ITER, "salt": b(salt), "iv": b(iv), "ct": b(ct)},
              open(OUT, "w"), separators=(",", ":"))
    print("đã ghi", os.path.normpath(OUT))


if __name__ == "__main__":
    main()
