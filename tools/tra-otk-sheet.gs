// Ghi đơn Trà OTK từ hoangbachdang.com/tra-otk vào Google Sheet "Đơn hàng Trà OTK" và gửi email báo đơn mới.
// Cài đặt: mở Google Sheet → Tiện ích mở rộng → Apps Script → dán toàn bộ file này → Lưu
// → Triển khai → Tùy chọn triển khai mới → Ứng dụng web: Thực thi với tư cách "Tôi", Người có quyền truy cập "Bất kỳ ai"
// → Cấp quyền → sao chép URL ứng dụng web, dán vào SHEET_URL trong api/tra-don.js.
var SHEET_ID = '1-AAM4CUJUhfzkIB3OLNqvATITBWsUqboIOl49uHHN3M';
var EMAIL = 'hoangbachdang@gmail.com';
var HEAD = ['Thời gian', 'Họ tên', 'SĐT', 'Nhu cầu', 'Số lượng', 'Địa chỉ nhận', 'Ghi chú', 'Trạng thái', 'Mã đơn'];

// Chặn chuỗi bị Google Sheet hiểu thành công thức, giữ số 0 đầu số điện thoại.
function cell(v) {
  v = String(v == null ? '' : v).slice(0, 600);
  return /^[=+\-@0]/.test(v) ? "'" + v : v;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d || !d.ten || !d.sdt) return out({ ok: false });
    var sh = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEAD);
    if (sh.getFrozenRows() === 0) sh.setFrozenRows(1);
    sh.appendRow([cell(d.t), cell(d.ten), cell(d.sdt), cell(d.nhucau), cell(d.sl), cell(d.dc), cell(d.gc), 'Mới', cell(d.id)]);
    try {
      MailApp.sendEmail(EMAIL, '[Trà OTK] Đơn mới: ' + d.ten + ' – ' + d.sdt,
        'Đơn mới từ hoangbachdang.com/tra-otk\n\n'
        + 'Thời gian: ' + d.t + '\n'
        + 'Họ tên: ' + d.ten + '\n'
        + 'SĐT: ' + d.sdt + '\n'
        + 'Nhu cầu: ' + d.nhucau + '\n'
        + 'Số lượng: ' + (d.sl || '') + '\n'
        + 'Địa chỉ nhận: ' + (d.dc || '') + '\n'
        + 'Ghi chú: ' + (d.gc || '') + '\n\n'
        + 'Bảng đơn: https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit');
    } catch (mailErr) {}
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out({ ok: true, app: 'tra-otk' });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
