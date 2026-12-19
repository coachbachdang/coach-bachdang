"""Cập nhật danh sách shophouse đã cọc dùng chung cho trang nội bộ /baogia-bpth.

Rổ hàng chung chưa có dòng shophouse. Danh sách này nằm trong data.enc.json (đã mã hóa),
mọi máy mở trang đều thấy; máy nào chuyên viên tự nhập mới hơn thì theo bản trên máy đó.

Cách chạy (mật khẩu qua biến môi trường, không ghi vào lệnh):
  BPTH_PASS='...' python3 -I tools/bpth_shcoc.py 03 06 07 08 09 18 [--file baogia-bpth/data.enc.json]
  BPTH_PASS='...' python3 -I tools/bpth_shcoc.py --clear
Giữ nguyên salt nên máy đã ghi nhớ mật khẩu vẫn mở được.
"""
import argparse, base64, json, os, sys, time
from datetime import datetime, timezone, timedelta
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bpth_build import kdf, ITER

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("codes", nargs="*", help="Số căn shophouse tầng 1 tháp A, VD 03 07 hoặc A1-03")
    ap.add_argument("--clear", action="store_true")
    ap.add_argument("--file", default="baogia-bpth/data.enc.json")
    a = ap.parse_args()
    pw = os.environ.get("BPTH_PASS")
    if not pw: sys.exit("Thiếu BPTH_PASS")
    enc = json.load(open(a.file)); salt = base64.b64decode(enc["salt"])
    key = kdf(pw, salt)
    data = json.loads(AESGCM(key).decrypt(base64.b64decode(enc["iv"]), base64.b64decode(enc["ct"]), None))
    if a.clear:
        data.pop("shCoc", None); print("Đã xóa danh sách shophouse đã cọc dùng chung")
    else:
        codes = sorted({"A1-" + c.split("-")[-1].zfill(2) for c in a.codes})
        if not codes: sys.exit("Chưa có mã căn")
        now = datetime.now(timezone(timedelta(hours=7)))
        data["shCoc"] = {"c": codes, "at": now.strftime("%H:%M %d/%m/%Y"), "t": int(time.time() * 1000)}
        print("Shophouse đã cọc:", ", ".join(codes))
    iv = os.urandom(12)
    ct = AESGCM(key).encrypt(iv, json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode(), None)
    enc.update({"v": 1, "alg": "AES-GCM", "kdf": "PBKDF2-SHA256", "iter": ITER, "iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(ct).decode()})
    json.dump(enc, open(a.file, "w"))

if __name__ == "__main__":
    main()
