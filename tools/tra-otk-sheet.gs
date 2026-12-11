// Trà OTK — ghi đơn đặt hàng và khách nhận thiệp từ hoangbachdang.com/tra-otk vào Google Sheet "Đơn hàng Trà OTK".
// Đơn mới: thêm dòng ở trang "Đơn hàng" và gửi email báo. Khách nhận thiệp: thêm dòng ở trang "Khách nhận thiệp".
// Mỗi sáng 7 giờ (sau khi chạy caiNhacSinhNhat một lần): email danh sách khách sinh nhật hôm nay kèm link Zalo.
// Triển khai: Ứng dụng web, thực thi với tư cách "Tôi", người có quyền truy cập "Bất kỳ ai"; URL dán vào SHEET_URL trong api/tra-don.js.
var SHEET_ID = '1-AAM4CUJUhfzkIB3OLNqvATITBWsUqboIOl49uHHN3M';
var EMAIL = 'hoangbachdang@gmail.com';
var TZ = 'Asia/Ho_Chi_Minh';
var TABS = {
  don: { name: 'Đơn hàng', head: ['Thời gian', 'Họ tên', 'SĐT', 'Loại trà', 'Nhu cầu', 'Số lượng', 'Địa chỉ nhận', 'Ghi chú', 'Trạng thái', 'Mã đơn'] },
  thiep: { name: 'Khách nhận thiệp', head: ['Thời gian', 'Họ tên', 'SĐT/Zalo', 'Ngày sinh (ngày/tháng)', 'Thiệp gửi tới', 'Lời chúc', 'Mã'] }
};

// Chặn chuỗi bị Google Sheet hiểu thành công thức, giữ số 0 đầu số điện thoại.
function cell(v) {
  v = String(v == null ? '' : v).slice(0, 600);
  return /^[=+\-@0]/.test(v) ? "'" + v : v;
}

function tab(key) {
  var ss = SpreadsheetApp.openById(SHEET_ID), t = TABS[key];
  var sh = ss.getSheetByName(t.name);
  if (!sh && key === 'don') {
    // Trang có sẵn đầu tiên của bảng là trang đơn hàng: đổi tên cho rõ.
    sh = ss.getSheets().filter(function (s) { return s.getName() !== TABS.thiep.name; })[0] || null;
    if (sh) sh.setName(t.name);
  }
  if (!sh) sh = ss.insertSheet(t.name);
  if (sh.getLastRow() === 0) sh.appendRow(t.head);
  if (sh.getFrozenRows() === 0) sh.setFrozenRows(1);
  // Bảng tạo trước khi có cột "Loại trà": chèn cột sau "SĐT", dữ liệu cũ tự dời sang phải.
  if (key === 'don' && sh.getRange(1, 3).getValue() === 'SĐT' && sh.getRange(1, 4).getValue() !== 'Loại trà') {
    sh.insertColumnAfter(3);
    sh.getRange(1, 4).setValue('Loại trà');
  }
  return sh;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d || !d.ten || !d.sdt) return out({ ok: false });
    if (d.loai === 'thiep') {
      tab('thiep').appendRow([cell(d.t), cell(d.ten), cell(d.sdt), d.ns ? "'" + String(d.ns).slice(0, 10) : '', cell(d.toi), cell(d.loichuc), cell(d.id)]);
      return out({ ok: true });
    }
    tab('don').appendRow([cell(d.t), cell(d.ten), cell(d.sdt), cell(d.loaitra), cell(d.nhucau), cell(d.sl), cell(d.dc), cell(d.gc), 'Mới', cell(d.id)]);
    try {
      MailApp.sendEmail(EMAIL, '[Trà OTK] Đơn mới: ' + d.ten + ' – ' + d.sdt,
        'Đơn mới từ hoangbachdang.com/tra-otk\n\n'
        + 'Thời gian: ' + d.t + '\n'
        + 'Họ tên: ' + d.ten + '\n'
        + 'SĐT: ' + d.sdt + '  (Zalo: https://zalo.me/' + String(d.sdt).replace(/\D/g, '') + ')\n'
        + 'Loại trà: ' + (d.loaitra || '') + '\n'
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

// Email mỗi sáng: khách sinh nhật hôm nay, kèm link Zalo và lời chúc gợi ý.
function nhacSinhNhat() {
  var sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TABS.thiep.name);
  if (!sh || sh.getLastRow() < 2) return;
  var today = Utilities.formatDate(new Date(), TZ, 'dd/MM');
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues();
  var seen = {}, list = [];
  rows.forEach(function (r) {
    var m = String(r[3]).trim().match(/^(\d{1,2})\s*[\/.\-]\s*(\d{1,2})/);
    if (!m) return;
    var dm = ('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2);
    var so = String(r[2]).replace(/\D/g, '');
    if (dm !== today || !so || seen[so]) return;
    seen[so] = 1;
    list.push('• ' + r[1] + ' – ' + r[2] + ' – nhắn Zalo: https://zalo.me/' + so);
  });
  if (!list.length) return;
  MailApp.sendEmail(EMAIL, '[Trà OTK] Hôm nay sinh nhật ' + list.length + ' khách',
    'Khách sinh nhật hôm nay (' + today + '):\n\n' + list.join('\n')
    + '\n\nLời chúc gợi ý:\n"Chúc mừng sinh nhật anh/chị! Trà Thái Nguyên OTK chúc anh/chị tuổi mới an vui, '
    + 'mọi việc hanh thông, ngày nào cũng có những phút thảnh thơi bên chén trà ngon."');
}

// Chạy một lần trong trình chỉnh sửa để bật email nhắc sinh nhật lúc 7 giờ sáng mỗi ngày.
function caiNhacSinhNhat() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'nhacSinhNhat') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('nhacSinhNhat').timeBased().everyDays(1).atHour(7).inTimezone(TZ).create();
  return 'Đã bật nhắc sinh nhật 7 giờ sáng mỗi ngày';
}
