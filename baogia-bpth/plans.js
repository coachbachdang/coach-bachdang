/* Mặt bằng tầng điển hình và vị trí từng căn, theo bản vẽ gốc của Chủ đầu tư (thư mục "2. Mặt Bằng Tầng" và marketing).
   b: khung căn [x0,y0,x1,y1], c: tâm vòng số căn, m: mẫu căn trên bản vẽ. Tọa độ quy về khung 1920 x 1358 (bản gốc 5846 x 4134).
   Ảnh ở /baogia-bpth/plan/: {bản vẽ}-m.webp (trong trang), {bản vẽ}-x.webp (phóng to), {bản vẽ}-{số căn}.webp (mặt bằng căn).
   Tòa Bamboo tầng 10–15 dùng bản vẽ riêng, cùng bố cục, lệch 7,7 điểm theo chiều dọc so với bản điển hình.
   Số căn (trục) giống nhau ở mọi tầng; đã đối chiếu diện tích tim tường từng trục với bảng giá. */
const PLAN_DATA = {"A":{"img":"orchid","name":"Orchid","u":{"22":{"b":[137,432,258,606],"c":[179,287],"m":"B5"},"23":{"b":[263,432,326,606],"c":[274,287],"m":"D3"},"24":{"b":[331,432,394,606],"c":[370,287],"m":"D3"},"25":{"b":[399,432,463,606],"c":[464,287],"m":"D3"},"26":{"b":[467,432,534,606],"c":[562,286],"m":"D1"},"27":{"b":[540,432,606,606],"c":[661,287],"m":"D1"},"01":{"b":[761,432,855,606],"c":[808,288],"m":"D5"},"02":{"b":[858,432,927,606],"c":[905,287],"m":"D1"},"03":{"b":[930,432,1058,606],"c":[1001,287],"m":"B1"},"04":{"b":[1061,432,1185,606],"c":[1129,287],"m":"B1"},"05":{"b":[1355,432,1492,606],"c":[1416,287],"m":"B4"},"06":{"b":[1495,432,1622,606],"c":[1567,287],"m":"B1"},"07":{"b":[1626,432,1778,606],"c":[1708,287],"m":"A2"},"21":{"b":[137,637,265,797],"c":[200,859],"m":"B8"},"20":{"b":[269,637,410,797],"c":[338,859],"m":"C4"},"19":{"b":[412,637,497,797],"c":[453,858],"m":"D6"},"18":{"b":[500,637,637,797],"c":[568,859],"m":"C4"},"17":{"b":[642,637,727,797],"c":[680,859],"m":"D6"},"16":{"b":[730,637,815,797],"c":[775,859],"m":"D6"},"15":{"b":[818,637,957,797],"c":[887,859],"m":"C4"},"14":{"b":[960,637,1099,797],"c":[1028,859],"m":"C4"},"13":{"b":[1103,637,1187,797],"c":[1140,858],"m":"D6"},"12":{"b":[1191,637,1275,797],"c":[1235,858],"m":"D6"},"11":{"b":[1278,637,1417,797],"c":[1347,859],"m":"C4"},"10":{"b":[1421,637,1505,797],"c":[1462,859],"m":"D6"},"09":{"b":[1509,637,1647,797],"c":[1578,859],"m":"C4"},"08":{"b":[1651,637,1778,797],"c":[1715,859],"m":"B8"}}},"B":{"img":"bamboo","name":"Bamboo","u":{"16":{"b":[922,78,1028,153],"c":[899,71],"m":"B5"},"15":{"b":[922,153,1028,197],"c":[899,125],"m":"D1"},"14":{"b":[922,197,1028,241],"c":[898,177],"m":"D1"},"13":{"b":[922,241,1028,286],"c":[899,228],"m":"D4"},"12":{"b":[922,286,1028,330],"c":[898,281],"m":"D4"},"05":{"b":[922,468,1028,534],"c":[901,537],"m":"C1"},"04":{"b":[922,534,1028,605],"c":[902,589],"m":"C1"},"03":{"b":[922,605,1028,648],"c":[901,642],"m":"D1"},"02":{"b":[922,648,1028,690],"c":[901,698],"m":"D1"},"01":{"b":[922,690,1028,735],"c":[900,751],"m":"D1"},"33":{"b":[922,830,1028,925],"c":[900,876],"m":"B4"},"32":{"b":[922,925,1028,1000],"c":[900,966],"m":"B1"},"31":{"b":[922,1000,1028,1087],"c":[901,1043],"m":"A2"},"17":{"b":[1045,78,1140,155],"c":[1178,113],"m":"B8"},"18":{"b":[1045,155,1140,212],"c":[1178,184],"m":"D6"},"19":{"b":[1045,212,1140,293],"c":[1177,261],"m":"C4"},"20":{"b":[1045,293,1140,375],"c":[1176,324],"m":"C4"},"21":{"b":[1045,375,1140,430],"c":[1176,402],"m":"D6"},"22":{"b":[1045,430,1140,510],"c":[1176,462],"m":"C4"},"23":{"b":[1045,510,1140,565],"c":[1176,540],"m":"D6"},"24":{"b":[1045,565,1140,630],"c":[1176,600],"m":"C4"},"25":{"b":[1045,630,1140,690],"c":[1176,677],"m":"D6"},"26":{"b":[1045,690,1140,750],"c":[1176,737],"m":"D6"},"27":{"b":[1045,750,1140,830],"c":[1176,814],"m":"C4"},"28":{"b":[1045,830,1140,910],"c":[1176,876],"m":"C4"},"29":{"b":[1045,910,1140,970],"c":[1176,955],"m":"D6"},"30":{"b":[1045,970,1140,1087],"c":[1175,1044],"m":"A1"},"09":{"b":[652,308,732,418],"c":[661,215],"m":"B6"},"10":{"b":[732,308,802,418],"c":[719,215],"m":"B1"},"11":{"b":[805,308,882,418],"c":[781,214],"m":"B1"},"08":{"b":[652,432,732,540],"c":[668,560],"m":"B6"},"07":{"b":[732,432,810,540],"c":[731,560],"m":"B1"},"06":{"b":[810,432,905,515],"c":[793,560],"m":"B2"}}},"E":{"img":"tamarind","name":"Tamarind","u":{"13":{"b":[710,252,890,388],"c":[826,192],"m":"B3"},"14":{"b":[893,232,1008,388],"c":[944,192],"m":"C1"},"15":{"b":[1008,232,1128,388],"c":[1062,192],"m":"C1"},"16":{"b":[1128,232,1243,388],"c":[1180,193],"m":"C1"},"17":{"b":[1243,232,1380,388],"c":[1297,192],"m":"B8"},"21":{"b":[905,422,1008,605],"c":[1020,639],"m":"D5"},"20":{"b":[1008,422,1087,605],"c":[1119,640],"m":"D4"},"19":{"b":[1088,422,1220,605],"c":[1216,640],"m":"B1"},"18":{"b":[1220,422,1380,605],"c":[1314,640],"m":"A2"},"12":{"b":[540,390,676,555],"c":[456,504],"m":"C2"},"11":{"b":[518,555,676,665],"c":[456,622],"m":"C3"},"10":{"b":[518,678,676,790],"c":[457,738],"m":"C1"},"09":{"b":[518,848,676,962],"c":[456,903],"m":"C1"},"08":{"b":[518,962,676,1082],"c":[457,1030],"m":"C1"},"07":{"b":[518,1082,676,1220],"c":[456,1156],"m":"B8"},"01":{"b":[708,605,892,680],"c":[955,769],"m":"D1"},"02":{"b":[708,680,892,752],"c":[955,845],"m":"D1"},"03":{"b":[708,752,892,825],"c":[955,920],"m":"D1"},"04":{"b":[708,825,892,955],"c":[955,994],"m":"B1"},"05":{"b":[708,955,892,1085],"c":[955,1073],"m":"B1"},"06":{"b":[708,1085,892,1222],"c":[955,1162],"m":"B5"}}}};
const PLAN_W = 1920, PLAN_H = 1358, PLAN_CROP_H = 1270;   /* bỏ dải tiêu đề vàng cuối bản vẽ */
/* Mặt bằng căn hộ điển hình có nội thất (thư mục "4. Thiết Kế Căn Hộ"), cắt phần bản vẽ: /baogia-bpth/plan/mau-{mẫu}.webp.
   Thêm mẫu mới: cắt ảnh rồi thêm mã mẫu vào danh sách này. */
/* Hướng và view của từng căn, đọc từ bản vẽ mặt bằng tầng điển hình của Chủ đầu tư:
   hướng theo la bàn in trên từng bản vẽ (Orchid: Đông ở phía trên; Bamboo, Tamarind: Bắc ở phía trên),
   view theo nhãn "Hướng nhìn về..." / "View..." in ở cạnh tương ứng. Căn góc có thêm mặt thứ hai.
   Tầm nhìn thực tế tùy tầng và công trình xung quanh; xác nhận theo từng căn trước khi cam kết với khách. */
const PLAN_VIEW = {
  A:{ s:{ Dg:["Đông","ngoai","Quốc lộ 1A, sân vận động Đồng Nai, sân bay Long Thành"], Tn:["Tây","noi","sân chơi nghệ thuật, công viên sự kiện"],
          Bg:["Bắc","ngoai","Đại học Công nghệ Đồng Nai"], Ng:["Nam","ngoai","Trung tâm hành chính TP. Đồng Nai"] },
      u:{ "22":"Dg,Bg", "23":"Dg", "24":"Dg", "25":"Dg", "26":"Dg", "27":"Dg", "01":"Dg", "02":"Dg", "03":"Dg", "04":"Dg", "05":"Dg", "06":"Dg", "07":"Dg,Ng",
          "08":"Tn,Ng", "09":"Tn", "10":"Tn", "11":"Tn", "12":"Tn", "13":"Tn", "14":"Tn", "15":"Tn", "16":"Tn", "17":"Tn", "18":"Tn", "19":"Tn", "20":"Tn", "21":"Tn,Bg" } },
  B:{ s:{ Tn1:["Tây","noi","hồ Nhật Nguyệt, đảo nhiệt đới"], Tn2:["Tây","noi","quảng trường nhạc nước"], Tn3:["Tây","noi","đảo nhiệt đới"],
          Dn:["Đông","noi","sân chơi nghệ thuật, công viên sự kiện"], Bg:["Bắc","ngoai","sân bay Biên Hòa, công viên Dương Tử Giang"],
          Nn:["Nam","noi","quảng trường nhạc nước"], Ng:["Nam","ngoai","sông Đồng Nai, Cù Lao Phố"] },
      u:{ "01":"Tn2", "02":"Tn2", "03":"Tn2", "04":"Tn2", "05":"Tn2", "06":"Nn", "07":"Nn", "08":"Nn,Tn3", "09":"Bg,Tn3", "10":"Bg", "11":"Bg",
          "12":"Tn1", "13":"Tn1", "14":"Tn1", "15":"Tn1", "16":"Tn1,Bg", "17":"Dn,Bg", "18":"Dn", "19":"Dn", "20":"Dn", "21":"Dn", "22":"Dn", "23":"Dn",
          "24":"Dn", "25":"Dn", "26":"Dn", "27":"Dn", "28":"Dn", "29":"Dn", "30":"Dn,Ng", "31":"Tn2,Ng", "32":"Tn2", "33":"Tn2" } },
  E:{ s:{ Bg:["Bắc","ngoai","sân bay Biên Hòa, công viên Dương Tử Giang"], Nn:["Nam","noi","đảo nhiệt đới"], Dn:["Đông","noi","đảo nhiệt đới"],
          Tg:["Tây","ngoai","sông Đồng Nai"], Dg:["Đông","ngoai","Quốc lộ 1A, sân vận động Đồng Nai"], Nx:["Nam","",""] },
      u:{ "01":"Dn", "02":"Dn", "03":"Dn", "04":"Dn", "05":"Dn", "06":"Dn,Nx", "07":"Tg,Nx", "08":"Tg", "09":"Tg", "10":"Tg", "11":"Tg", "12":"Tg",
          "13":"Bg", "14":"Bg", "15":"Bg", "16":"Bg", "17":"Bg,Dg", "18":"Nn,Dg", "19":"Nn", "20":"Nn", "21":"Nn" } }
};
const VIEW_KIND = { noi:"nội khu", ngoai:"ngoại khu" };
/* Shophouse tầng 1 tháp Orchid: hướng theo mặt bằng tổng thể tầng 1 của Chủ đầu tư (mũi tên Bắc hướng lên; đường Phan Trung phía Nam)
   và sơ đồ mã căn tầng 1: dãy A1-01 đến A1-06 và A1-21 mặt ngoài phía Đông; dãy A1-07 đến A1-20 mặt phía Tây, nhìn ra công viên nội khu.
   Căn góc: A1-21 (Đông, Bắc), A1-20 (Tây, Bắc), A1-06 (Đông, Nam), A1-07 (Tây, Nam). Cùng hướng các căn tầng trên của tháp A */
const SH_VIEW = { s:{ Dg:["Đông","ngoai",""], Tn:["Tây","noi","sân chơi nghệ thuật, công viên sự kiện"], Bg:["Bắc","ngoai",""], Ng:["Nam","ngoai",""] },
  u:{ "01":"Dg","02":"Dg","03":"Dg","04":"Dg","05":"Dg","06":"Dg,Ng","07":"Tn,Ng","08":"Tn","09":"Tn","10":"Tn","11":"Tn","12":"Tn","13":"Tn","14":"Tn","15":"Tn","16":"Tn","17":"Tn","18":"Tn","19":"Tn","20":"Tn,Bg","21":"Dg,Bg" } };
function unitView(code){
  const m = /^([A-E])(\d{1,2})-(\d{2})$/.exec(String(code || "").toUpperCase()); if (!m) return null;
  const sh = m[1] === "A" && +m[2] === 1;
  if (!sh && +m[2] < 3) return null;   /* tầng 1–2 là khối đế thương mại; riêng tầng 1 tháp A là shophouse */
  const V = sh ? SH_VIEW : PLAN_VIEW[m[1]]; const ks = V && V.u[m[3]]; if (!ks) return null;
  const faces = ks.split(",").map(k=>{ const [dir, kind, text] = V.s[k]; return { dir, kind, text }; });
  return { faces, dirs:[...new Set(faces.map(f=>f.dir))], kinds:[...new Set(faces.filter(f=>f.kind).map(f=>f.kind))], corner: faces.length > 1 };
}
/* Một dòng mô tả cho phiếu và chi tiết căn */
function unitViewTxt(code){
  const v = unitView(code); if (!v) return "";
  const views = v.faces.filter(f=>f.text).map(f=>`${f.text} (${VIEW_KIND[f.kind]})`);
  return `Hướng ${v.dirs.join(" và ")}${v.corner ? " · căn góc" : ""}${views.length ? " · nhìn ra " + views.join("; ") : ""}`;
}
const VIEW_NOTE = "Hướng theo la bàn và view theo nhãn trên bản vẽ mặt bằng tầng của Chủ đầu tư; tầm nhìn thực tế tùy tầng và công trình xung quanh.";

const PLAN_LAYOUTS = ["A1", "A2", "B1", "B2", "B3", "B4", "B5", "B6", "B8", "C1", "C2", "C3", "C4", "D1", "D3", "D4", "D5", "D6"];

function planInfo(code){
  const p = typeof parseUnit === "function" ? parseUnit(code) : null;
  if (!p || !p.open || p.floor < 3) return null;   /* tầng 1 tháp A là shophouse: xem shPlanInfo */
  const T = PLAN_DATA[p.code[0]], u0 = T && T.u[p.unit];
  if (!u0) return null;
  /* Bamboo tầng 10–15: bản vẽ riêng */
  const alt = p.code[0] === "B" && p.floor >= 10 && p.floor <= 15, dx = alt ? 0.3 : 0, dy = alt ? -7.7 : 0;
  const u = { m:u0.m, b:[u0.b[0]+dx, u0.b[1]+dy, u0.b[2]+dx, u0.b[3]+dy], c:[u0.c[0]+dx, u0.c[1]+dy] };
  return { p, T, u, img: alt ? "bamboo-1015" : T.img, sheet: alt ? "mặt bằng điển hình tầng 10–15" : "mặt bằng tầng điển hình" };
}
/* Phần nền mờ bên ngoài khung căn, để căn được chọn nổi lên */
function planDim(vb, b, op, W, H){
  const [x, y, w, h] = [-2000, -2000, (W || PLAN_W) + 4000, (H || PLAN_H) + 4000];   /* phủ cả phần ảnh lộ ra ngoài khung xem */
  const hole = Array.isArray(b[0]) ? polyD(b) : `M${b[0]} ${b[1]}v${b[3]-b[1]}h${b[2]-b[0]}v${b[1]-b[3]}z`;   /* b: khung [x0,y0,x1,y1] hoặc viền nhiều điểm */
  return `<path d="M${x} ${y}h${w}v${h}h${-w}z ${hole}" fill="#fff" fill-opacity="${op}" fill-rule="evenodd"/>`;
}
/* Đường viền khép kín từ danh sách điểm [[x,y],...] */
function polyD(p){ return "M" + p.map(q => q[0] + " " + q[1]).join("L") + "z"; }
/* Mặt bằng căn: phóng to vùng căn trên bản vẽ tầng */
function planUnitSvg(I, cls){
  const [x0, y0, x1, y1] = I.u.b, w = x1 - x0, h = y1 - y0, pad = Math.round(Math.max(w, h) * 0.16);
  const vb = [Math.round(x0 - pad), Math.round(y0 - pad), Math.round(w + 2*pad), Math.round(h + 2*pad)];   /* đúng khung đã cắt sẵn trong ảnh mặt bằng căn */
  return `<svg class="${cls || "pl-unit"}" viewBox="${vb.join(" ")}" role="img" aria-label="Mặt bằng căn ${I.p.code}, mẫu ${I.u.m}">`+
    `<image href="/baogia-bpth/plan/${I.img}-${I.p.unit}.webp" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" preserveAspectRatio="none"/>`+
    planDim(vb, I.u.b, .62)+
    `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="#d1462f" stroke-width="${Math.max(2, w/60)}" rx="3"/></svg>`;
}
/* Vị trí căn trên mặt bằng tầng */
function planFloorSvg(I, big){
  const [x0, y0, x1, y1] = I.u.b, [cx, cy] = I.u.c, vb = [0, 0, PLAN_W, PLAN_CROP_H];
  return `<svg class="pl-floor" viewBox="${vb.join(" ")}" role="img" aria-label="Vị trí căn ${I.p.code} trên mặt bằng tầng tòa ${I.T.name}">`+
    `<image href="/baogia-bpth/plan/${I.img}-${big ? "x" : "m"}.webp" width="${PLAN_W}" height="${PLAN_H}"/>`+
    planDim(vb, I.u.b, .5)+
    `<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="#d1462f" fill-opacity=".07" stroke="#d1462f" stroke-width="6" rx="4"/>`+
    `<circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="#d1462f" stroke-width="6"><animate attributeName="r" values="24;40;24" dur="1.8s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values="1;.2;1" dur="1.8s" repeatCount="indefinite"/></circle></svg>`;
}
/* Sơ đồ tòa: 22 tầng, tầng 1–2 khối đế thương mại, đánh dấu tầng của căn */
function planTowerSvg(floor){
  const n = 22, fh = 9, top = 6, w = 54;
  let s = `<svg class="pl-tower" viewBox="0 0 96 ${top + n*fh + 18}" role="img" aria-label="Tầng ${floor} trên tổng ${n} tầng">`;
  for (let f = n; f >= 1; f--) {
    const y = top + (n - f) * fh, on = f === floor, pod = f <= 2;
    s += `<rect x="${pod ? 4 : 10}" y="${y}" width="${pod ? w + 12 : w}" height="${fh - 1.5}" rx="1.5" fill="${on ? "#d1462f" : pod ? "#c9d3ce" : "#e6ece9"}"/>`;
    if (on || f === 1 || f === n || f % 5 === 0) s += `<text x="${pod ? w + 20 : w + 14}" y="${y + fh - 2}" font-size="${on ? 8.5 : 7}" font-weight="${on ? 700 : 400}" fill="${on ? "#d1462f" : "#7a8a84"}">${on ? "◀ " : ""}${f}</text>`;
  }
  return s + `<text x="4" y="${top + n*fh + 13}" font-size="7" fill="#7a8a84">Tầng 1–2 thương mại</text></svg>`;
}
/* Khối hoàn chỉnh cho phiếu báo giá và ô chi tiết căn */
function planBlockHtml(code, opt){
  const I = planInfo(code); if (!I) return "";
  const o = opt || {};
  const lay = PLAN_LAYOUTS.includes(I.u.m) ? `/baogia-bpth/plan/mau-${I.u.m}.webp` : "";
  return `<div class="pl-block">`+
    (lay ? `<figure class="pl-fig"><a class="pl-zoom" href="${lay}" data-img-open data-title="Mặt bằng mẫu căn ${I.u.m}" aria-label="Mở mặt bằng mẫu căn ${I.u.m} cỡ lớn"><img class="pl-lay" src="${lay}" alt="Mặt bằng mẫu căn ${I.u.m} có bố trí nội thất" loading="lazy"></a>`+
      `<figcaption>Mặt bằng mẫu căn ${I.u.m}, kích thước ghi theo milimét · nội thất minh họa, đồ rời không thuộc bàn giao · căn thực tế có thể đối xứng theo vị trí, xem đúng chiều ở hình bên dưới</figcaption></figure>` : "")+
    `<div class="pl-row"><figure class="pl-fig"><button type="button" class="pl-zoom" data-plan-open="${I.p.code}" aria-label="Phóng to mặt bằng căn">${planUnitSvg(I)}</button>`+
      `<figcaption>Căn ${I.p.code} trên bản vẽ tầng, đúng chiều thực tế · mẫu ${I.u.m}</figcaption></figure>`+
      `<figure class="pl-fig pl-fig-t">${planTowerSvg(I.p.floor)}<figcaption>Tòa ${I.T.name} · tầng ${I.p.floor}</figcaption></figure></div>`+
    `<figure class="pl-fig"><button type="button" class="pl-zoom" data-plan-open="${I.p.code}" aria-label="Phóng to mặt bằng tầng">${planFloorSvg(I)}</button>`+
      `<figcaption>Vị trí căn số ${I.p.unit} trên ${I.sheet} tòa ${I.T.name}${o.noTap ? "" : `<span class="pl-tap"> · chạm để phóng to</span>`}</figcaption></figure>`+
    `<p class="pl-note">Bản vẽ ${I.sheet} của Chủ đầu tư, dùng để minh họa vị trí căn theo số căn; nội thất trên bản vẽ chỉ để tham khảo. Hướng, view và diện tích chính thức theo hồ sơ của Chủ đầu tư và HĐMB.</p></div>`;
}
/* Shophouse tầng 1 tháp Orchid (A1-01 đến A1-21), theo bản vẽ 261204_BPTH_ARC_MB-SHOPHOUSE của Chủ đầu tư, trang mặt bằng tầng 1 tháp A.
   b: khung căn, p: viền thật của căn (gồm WC và cột của căn, không gồm WC căn bên), tọa độ quy về khung 1600 x 649. Ảnh /baogia-bpth/plan/sh-a1-{số căn}.webp: vùng căn, khung như planUnitSvg. */
/* Phiên bản ảnh cắt sh-a1-NN.webp: tăng số này mỗi khi làm lại ảnh, để máy khách không dùng ảnh cũ đã lưu (ảnh cũ lệch với viền mới) */
const SH_IMG_V = "2";
const SH_PLAN = {"W":1600,"H":649,"u":{"A1-01":{"b":[619.5,146.2,742.8,302.8],"p":[[632.5,146.2],[632.5,265.4],[619.5,265.4],[619.5,302.8],[742.8,302.8],[742.8,146.2]]},"A1-02":{"b":[747.7,142.8,862,302.8],"p":[[862,142.8],[849.8,142.8],[849.8,146.2],[747.7,146.2],[747.7,302.8],[862,302.8]]},"A1-03":{"b":[864,142.8,954.1,303.1],"p":[[864,142.8],[864,303.1],[954.1,303.1],[954.1,268.9],[938.8,268.9],[938.8,146.3],[876.2,146.3],[876.2,142.8]]},"A1-04":{"b":[1132.2,142.8,1258,303.1],"p":[[1258,142.8],[1246.1,142.8],[1246.1,146.2],[1132.2,146.2],[1132.2,303.1],[1258,303.1]]},"A1-05":{"b":[1260.7,142.8,1374.5,302.9],"p":[[1260.7,142.8],[1260.7,302.9],[1374.5,302.9],[1374.5,146.2],[1272.7,146.2],[1272.7,142.8]]},"A1-06":{"b":[1379.5,142.8,1520,302.8],"p":[[1520,142.8],[1503.3,142.8],[1503.3,146.2],[1379.5,146.2],[1379.5,302.8],[1516.8,302.8],[1516.8,169.7],[1520,169.7]]},"A1-07":{"b":[1401.8,306.2,1520.1,476.2],"p":[[1520.1,306.2],[1401.8,306.2],[1401.8,473],[1503.3,473],[1503.3,476.2],[1520.1,476.2],[1520.1,449.6],[1516.8,449.6],[1516.8,332.9],[1520.1,332.9]]},"A1-08":{"b":[1303.3,306.4,1397.2,473],"p":[[1303.3,306.4],[1303.3,369.9],[1327,369.9],[1327,443.5],[1329.8,443.5],[1329.8,473],[1397.2,473],[1397.2,306.4]]},"A1-09":{"b":[1192.2,306.2,1299.5,473],"p":[[1192.2,306.2],[1192.2,473],[1266.9,473],[1266.9,369.9],[1290,369.9],[1290,332.1],[1299.5,332.1],[1299.5,306.2]]},"A1-10":{"b":[1087.8,306.7,1187.8,473],"p":[[1087.8,306.7],[1087.8,473],[1187.8,473],[1187.8,353.6],[1181,353.6],[1181,336.4],[1187.8,336.4],[1187.8,306.7]]},"A1-11":{"b":[982.7,308.5,1088.8,476.2],"p":[[982.7,308.5],[982.7,473],[1062.1,473],[1062.1,476.2],[1088.8,476.2],[1088.8,459.6],[1083.6,459.6],[1083.6,321.2],[1006.1,321.2],[1006.1,308.5]]},"A1-12":{"b":[872.5,307.4,978.7,476.2],"p":[[876.2,307.4],[876.2,459.6],[872.5,459.6],[872.5,476.2],[899.4,476.2],[899.4,473],[978.7,473],[978.7,307.4]]},"A1-13":{"b":[773.7,306.5,872.6,473],"p":[[773.7,306.5],[773.7,473],[872.6,473],[872.6,306.5]]},"A1-14":{"b":[644.2,306.2,769.3,473],"p":[[670,306.2],[670,341.1],[644.2,341.1],[644.2,373.1],[670,373.1],[670,473],[769.3,473],[769.3,306.2]]},"A1-15":{"b":[565,307.1,670.2,476.2],"p":[[592,307.1],[592,336.6],[565,336.6],[565,473],[643.4,473],[643.4,476.2],[670.2,476.2],[670.2,459.6],[666.8,459.6],[666.8,376.2],[638.6,376.2],[638.6,332.9],[653.4,332.9],[653.4,336.6],[666.8,336.6],[666.8,307.1]]},"A1-16":{"b":[454,336.1,560.1,476.2],"p":[[457.8,341.2],[457.8,459.6],[454,459.6],[454,476.2],[480.6,476.2],[480.6,473],[560.1,473],[560.1,336.1],[466.2,336.1],[466.2,341.2]]},"A1-17":{"b":[355,336.1,454.4,473],"p":[[361.8,336.1],[361.8,353.6],[355,353.6],[355,473],[454.4,473],[454.4,336.1]]},"A1-18":{"b":[244.5,336,350.2,476.2],"p":[[249.3,336],[249.3,459.6],[244.5,459.6],[244.5,476.2],[271.6,476.2],[271.6,473],[350.2,473],[350.2,336]]},"A1-19":{"b":[122,336,245.3,473],"p":[[122,336],[122,382.4],[145.7,382.4],[145.7,473],[245.3,473],[245.3,344],[141.1,344],[141.1,336]]},"A1-20":{"b":[22.8,306.2,141.5,472],"p":[[22.8,306.2],[22.8,332.8],[26,332.8],[26,472],[141.5,472],[141.5,385.6],[118.2,385.6],[118.2,332.8],[141.5,332.8],[141.5,314.7],[137.2,314.7],[137.2,306.2]]},"A1-21":{"b":[26.5,147.1,142.5,302.8],"p":[[26.5,147.1],[26.5,302.8],[134.5,302.8],[134.5,265.6],[142.5,265.6],[142.5,183.9],[134.5,183.9],[134.5,147.1]]}}};
/* Sơ đồ mã căn tầng 1 tháp Orchid (bản marketing của Chủ đầu tư, ghi TT tim tường và LL thông thủy từng căn, khớp bảng giá 21/21 căn).
   sh-a1-doc.webp 518 x 2002, đã xóa các dấu sao vẽ tay. u: khung căn theo tường trên sơ đồ, p: viền thật của căn */
const SH_DOC = {"W":518,"H":2002,"u":{"A1-01":[261,775,471,979],"A1-02":[261,980,477,1156],"A1-03":[261,1141,472,1302],"A1-04":[266,1460,472,1656],"A1-05":[261,1643,478,1812],"A1-06":[261,1805,478,2002],"A1-07":[36,1842,262,2002],"A1-08":[45,1713,260,1841],"A1-09":[36,1570,260,1712],"A1-10":[44,1435,260,1562],"A1-11":[36,1296,309,1436],"A1-12":[36,1151,260,1290],"A1-13":[36,1014,260,1150],"A1-14":[44,842,259,1014],"A1-15":[36,739,260,883],"A1-16":[36,603,224,738],"A1-17":[43,470,222,600],"A1-18":[36,324,228,472],"A1-19":[36,154,227,323],"A1-20":[36,31,262,188],"A1-21":[261,31,477,189]},"p":{"A1-01":[[261.2,775.2],[261.2,816.6],[266.9,816.6],[266.9,979.4],[471.1,979.4],[471.1,837.4],[316.2,837.4],[316.2,775.2]],"A1-02":[[260.9,980.2],[260.9,1016.6],[266.3,1016.6],[266.3,1135.9],[260.9,1135.9],[260.9,1142.1],[316.2,1142.1],[316.2,1135.9],[454.4,1135.9],[454.4,1156.3],[477.4,1156.3],[477.4,1120.2],[472.2,1120.2],[472.2,987.7],[477.4,987.7],[477.4,980.2],[421.6,980.2],[421.6,987.7],[316.2,987.7],[316.2,980.2]],"A1-03":[[471.5,1156],[454.3,1156],[454.3,1141.2],[266.3,1141.2],[266.3,1247.1],[261.2,1247.1],[261.2,1301.5],[311.2,1301.5],[311.2,1237.6],[471.5,1237.6]],"A1-04":[[266.4,1490.7],[266.4,1656],[455.4,1656],[455.4,1643.1],[472,1643.1],[472,1490.7],[359.2,1490.7],[359.2,1459.8],[319.3,1459.8],[319.3,1490.7]],"A1-05":[[477.5,1643],[454.2,1643],[454.2,1664.4],[316.3,1664.4],[316.3,1656.8],[260.9,1656.8],[260.9,1664.4],[265.8,1664.4],[265.8,1767.1],[260.9,1767.1],[260.9,1806.5],[310.2,1806.5],[310.2,1812.2],[471.9,1812.2],[471.9,1678.9],[477.5,1678.9]],"A1-06":[[261.2,1805.2],[261.2,1842.7],[309.5,1842.7],[309.5,1853.7],[267.3,1853.7],[267.3,2001.8],[477.6,2001.8],[477.6,1981.4],[472.4,1981.4],[472.4,1819.2],[477.6,1819.2],[477.6,1811.9],[422.3,1811.9],[422.3,1819.2],[316.1,1819.2],[316.1,1811.9],[309.5,1811.9],[309.5,1805.2]],"A1-07":[[36.5,1842],[36.5,1848.4],[42.2,1848.4],[42.2,1981.3],[36.5,1981.3],[36.5,2001.8],[261.8,2001.8],[261.8,1842],[178.8,1842],[178.8,1848.4],[86.1,1848.4],[86.1,1842]],"A1-08":[[260.5,1713.2],[202.1,1713.2],[202.1,1719.2],[178.4,1719.2],[178.4,1752.2],[45,1752.2],[45,1841.4],[260.5,1841.4]],"A1-09":[[259.7,1569.7],[42.4,1569.7],[42.4,1671.3],[36.5,1671.3],[36.5,1677.2],[85.8,1677.2],[85.8,1671.3],[178,1671.3],[178,1712.2],[259.7,1712.2]],"A1-10":[[43.8,1435.3],[43.8,1562],[260.2,1562],[260.2,1435.3]],"A1-11":[[36.5,1436.3],[59.9,1436.3],[59.9,1430],[241.8,1430],[241.8,1325.8],[309,1325.8],[309,1295.5],[42.5,1295.5],[42.5,1400.1],[36.5,1400.1]],"A1-12":[[36.5,1151],[36.5,1186.2],[43.4,1186.2],[43.4,1289.8],[260.1,1289.8],[260.1,1156.5],[226.7,1156.5],[226.7,1151],[178.1,1151],[178.1,1156.5],[60,1156.5],[60,1151]],"A1-13":[[36.5,1013.8],[36.5,1021.1],[43.2,1021.1],[43.2,1149.9],[259.7,1149.9],[259.7,1021.1],[227.3,1021.1],[227.3,1013.8],[179.1,1013.8],[179.1,1021.1],[85.6,1021.1],[85.6,1013.8]],"A1-14":[[259.3,886.4],[216.7,886.4],[216.7,851.4],[227.3,851.4],[227.3,841.7],[168.1,841.7],[168.1,886.4],[44,886.4],[44,1013.5],[259.3,1013.5]],"A1-15":[[36.5,738.6],[36.5,746.2],[42.4,746.2],[42.4,849.5],[36.5,849.5],[36.5,883.1],[169.7,883.1],[169.7,844.2],[217.1,844.2],[217.1,883.1],[260.4,883.1],[260.4,782.1],[222.2,782.1],[222.2,746.2],[227.3,746.2],[227.3,738.6],[179,738.6],[179,746.2],[86.1,746.2],[86.1,738.6]],"A1-16":[[36.5,603.2],[36.5,634.6],[43.9,634.6],[43.9,738.2],[223.5,738.2],[223.5,603.2]],"A1-17":[[43,470],[43,600.4],[222.2,600.4],[222.2,478.9],[198.5,478.9],[198.5,470]],"A1-18":[[36.5,324.1],[36.5,359.4],[42.5,359.4],[42.5,463.7],[36.5,463.7],[36.5,471.7],[85.8,471.7],[85.8,463.7],[187.4,463.7],[187.4,471.7],[227.5,471.7],[227.5,463.7],[222.5,463.7],[222.5,366.5],[227.5,366.5],[227.5,359.4],[222.5,359.4],[222.5,330.4],[174.5,330.4],[174.5,324.1],[156.1,324.1],[156.1,330.4],[124.6,330.4],[124.6,324.1],[109.8,324.1],[109.8,330.4],[59.9,330.4],[59.9,324.1]],"A1-19":[[226.8,154.2],[156.1,154.2],[156.1,193.8],[86.2,193.8],[86.2,187],[36.5,187],[36.5,193.8],[42.7,193.8],[42.7,322.6],[211.9,322.6],[211.9,193.8],[226.8,193.8]],"A1-20":[[36.5,30.9],[36.5,71.3],[44,71.3],[44,188],[154.3,188],[154.3,157.1],[225.5,157.1],[225.5,188],[261.8,188],[261.8,30.9],[225.5,30.9],[225.5,36],[44,36],[44,30.9]],"A1-21":[[477.4,31.4],[470.7,31.4],[470.7,37.7],[266.8,37.7],[266.8,144.1],[261.2,144.1],[261.2,189],[477.4,189],[477.4,177.9],[470.7,177.9],[470.7,71.5],[477.4,71.5]]}};
/* Tháp Orchid trên mặt bằng tổng thể tầng 1: sh-tongthe.webp (1600 x 1130, trong trang), sh-tongthe-x.jpg (đúng file gốc 2483 x 1754 của CĐT, không nén lại; mở khi chạm) */
const SH_SITE = { W:2483, H:1754, b:[1650, 545, 1814, 1240],
  /* khung tòa trên sơ đồ mã căn [40,37,473,1999] ứng với [1658,553,1806,1231] trên mặt bằng tổng thể (cùng chiều, đã đối chiếu nhãn A1-17, A1-01, sảnh A2) */
  m:{ d:[40, 37, 473, 1999], s:[1658, 553, 1806, 1231] } };
const SH_TAG_BIG = { gap:20, w:140 };
function shSiteBox(J){
  const { d, s } = SH_SITE.m, kx = (s[2] - s[0]) / (d[2] - d[0]), ky = (s[3] - s[1]) / (d[3] - d[1]), [x0, y0, x1, y1] = J.d;
  return [s[0] + (x0 - d[0]) * kx, s[1] + (y0 - d[1]) * ky, s[0] + (x1 - d[0]) * kx, s[1] + (y1 - d[1]) * ky].map(v=>Math.round(v));
}
/* Hình ảnh minh họa của Chủ đầu tư: [tên ảnh, chú thích]; ảnh nhỏ {tên}-t.webp */
const SH_GALLERY = [["sh-g1","Phố thương mại khối đế"],["sh-g2","Quảng trường và mặt tiền thương mại"],["sh-g3","Sân bóng rổ và dãy quán nội khu"],
  ["sh-g4","Không gian cà phê"],["sh-g5","Spa nhìn ra hồ bơi"],["sh-g6","Phối cảnh dự án"],["sh-g7","Vị trí dự án và Vincom Plaza"],["sh-g8","Mặt bằng 60 tiện ích nội khu"]];
function shPlanInfo(code){
  const m = /^A0?1-(\d{1,2})$/.exec(String(code || "").trim().toUpperCase()); if (!m) return null;
  const k = "A1-" + m[1].padStart(2, "0"), u = SH_PLAN.u[k];
  return u && SH_DOC.u[k] ? { code:k, unit:k.slice(3), u, d:SH_DOC.u[k], dp:SH_DOC.p[k] } : null;
}
/* Vùng căn trên bản vẽ CAD (tháp nằm ngang), xoay 90° theo chiều kim đồng hồ cho cùng chiều với sơ đồ mã căn và mặt bằng tổng thể */
function shUnitSvg(I, cls){
  const [x0, y0, x1, y1] = I.u.b, w = x1 - x0, h = y1 - y0, pad = Math.round(Math.max(w, h) * 0.16);
  const vb = [Math.round(x0 - pad), Math.round(y0 - pad), Math.round(w + 2*pad), Math.round(h + 2*pad)];
  return `<svg class="${cls || "pl-unit"}" viewBox="0 0 ${vb[3]} ${vb[2]}" role="img" aria-label="Mặt bằng shophouse ${I.code}">`+
    `<g transform="translate(${vb[3]} 0) rotate(90) translate(${-vb[0]} ${-vb[1]})">`+
    `<image href="/baogia-bpth/plan/sh-a1-${I.unit}.webp?v=${SH_IMG_V}" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" preserveAspectRatio="none"/>`+
    planDim(vb, I.u.p || I.u.b, .62, SH_PLAN.W, SH_PLAN.H)+
    (I.u.p ? `<path d="${polyD(I.u.p)}" fill="none" stroke="#d1462f" stroke-width="${Math.max(1.5, w/60)}" stroke-linejoin="round"/>`
           : `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="#d1462f" stroke-width="${Math.max(1.5, w/60)}" rx="2"/>`)+`</g></svg>`;
}
/* Vị trí căn trên sơ đồ mã căn: trong trang là một khung cao 640 quanh căn, phóng to là cả sơ đồ */
function shDocSvg(I, full){
  const D = SH_DOC, [x0, y0, x1, y1] = I.d, wh = 640;
  const top = full ? 0 : Math.max(0, Math.min(D.H - wh, Math.round((y0 + y1) / 2 - wh / 2))), vb = [0, top, D.W, full ? D.H : wh];
  return `<svg class="pl-floor" viewBox="${vb.join(" ")}" role="img" aria-label="Vị trí shophouse ${I.code} trên sơ đồ mã căn tầng 1 tháp Orchid">`+
    `<image href="/baogia-bpth/plan/sh-a1-doc.webp" width="${D.W}" height="${D.H}"/>`+
    planDim(vb, I.dp || I.d, .5, D.W, D.H)+
    (I.dp ? `<path d="${polyD(I.dp)}" fill="#d1462f" fill-opacity=".1" stroke="#d1462f" stroke-width="4" stroke-linejoin="round"/>`
          : `<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="#d1462f" fill-opacity=".1" stroke="#d1462f" stroke-width="4" rx="3"/>`)+`</svg>`;
}
function shSiteSvg(J){
  const S = SH_SITE, [x0, y0, x1, y1] = S.b, vb = [0, 0, S.W, S.H];
  let unit = "";
  if (J) {
    /* phóng to là xem đúng cỡ file gốc, nhãn mã căn nhỏ lại cho vừa khung nhìn điện thoại */
    const [u0, v0, u1, v1] = shSiteBox(J), cy = Math.round((v0 + v1) / 2), cx = Math.round((u0 + u1) / 2), big = !!J.big;
    const px = x1 + (big ? SH_TAG_BIG.gap : 34), pw = big ? SH_TAG_BIG.w : 236, ph = big ? 46 : 78, fs = big ? 26 : 44, rr = big ? "26;44;26" : "50;90;50";
    /* trong trang tô đặc cho dễ thấy; phóng to thì tô nhạt để vẫn thấy nhãn căn trên ảnh */
    unit = (J.big ? `<rect x="${u0}" y="${v0}" width="${u1-u0}" height="${v1-v0}" fill="#d1462f" fill-opacity=".22" stroke="#d1462f" stroke-width="5"/>`
                  : `<rect x="${u0}" y="${v0}" width="${u1-u0}" height="${v1-v0}" fill="#d1462f" fill-opacity=".85" stroke="#fff" stroke-width="4"/>`)+
      `<circle cx="${cx}" cy="${cy}" r="40" fill="none" stroke="#d1462f" stroke-width="${big ? 5 : 8}"><animate attributeName="r" values="${rr}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values="1;.2;1" dur="1.8s" repeatCount="indefinite"/></circle>`+
      `<path d="M${u1} ${cy}H${px}" stroke="#d1462f" stroke-width="${big ? 4 : 6}"/>`+
      `<rect x="${px}" y="${cy - ph/2}" width="${pw}" height="${ph}" rx="${ph/2}" fill="#d1462f" stroke="#fff" stroke-width="${big ? 3 : 4}"/><text x="${px + pw/2}" y="${cy + fs*.34}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#fff">${J.code}</text>`;
  }
  return `<svg class="pl-floor" viewBox="${vb.join(" ")}" role="img" aria-label="${J ? `Shophouse ${J.code} trong ` : ""}tháp Orchid trên mặt bằng tổng thể tầng 1">`+
    `<image href="/baogia-bpth/plan/${J && J.big ? "sh-tongthe-x.jpg" : "sh-tongthe.webp"}" width="${S.W}" height="${S.H}"/>`+
    planDim(vb, S.b, .42, S.W, S.H)+
    `<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#d1462f" stroke-width="9" rx="10"/>`+
    `<rect x="${x0 - 300}" y="${y0 + 16}" width="282" height="78" rx="39" fill="#d1462f"/><text x="${x0 - 159}" y="${y0 + 68}" text-anchor="middle" font-size="42" font-weight="700" fill="#fff">Tháp Orchid</text>`+
    unit + `</svg>`;
}
/* Khối mặt bằng, sa bàn và hình ảnh cho phiếu báo giá shophouse và ô chi tiết căn */
function shPlanBlockHtml(code, opt){
  const I = shPlanInfo(code); if (!I) return "";
  const o = opt || {};
  const gal = SH_GALLERY.map(([f, t])=>`<a class="sh-g" href="/baogia-bpth/plan/${f}.webp" data-img-open data-title="${t}"><img src="/baogia-bpth/plan/${f}-t.webp" alt="${t}" loading="lazy"><span>${t}</span></a>`).join("");
  return `<div class="pl-block">`+
    `<div class="pl-row"><figure class="pl-fig"><button type="button" class="pl-zoom" data-plan-open="${I.code}" aria-label="Phóng to mặt bằng shophouse">${shUnitSvg(I)}</button>`+
      `<figcaption>Shophouse ${I.code} trên bản vẽ tầng 1, cùng chiều với sơ đồ bên dưới</figcaption></figure>`+
      `<figure class="pl-fig pl-fig-t">${planTowerSvg(1)}<figcaption>Tòa Orchid · tầng 1</figcaption></figure></div>`+
    `<figure class="pl-fig"><button type="button" class="pl-zoom" data-plan-open="${I.code}" aria-label="Phóng to sơ đồ mã căn tầng 1">${shDocSvg(I)}</button>`+
      `<figcaption>Vị trí ${I.code} trên sơ đồ tầng 1 tháp Orchid · TT: diện tích tim tường, LL: thông thủy (m²)${o.noTap ? "" : `<span class="pl-tap"> · chạm để xem cả tầng</span>`}</figcaption></figure>`+
    `<figure class="pl-fig"><button type="button" class="pl-zoom" data-site-open="${I.code}" aria-label="Phóng to mặt bằng tổng thể tầng 1">${shSiteSvg(I)}</button><figcaption>Vị trí ${I.code} trong tháp Orchid trên mặt bằng tổng thể tầng 1${o.noTap ? "" : `<span class="pl-tap"> · chạm để phóng to</span>`}</figcaption></figure>`+
    `<p class="pl-note">Bản vẽ mặt bằng tầng 1 tháp A và sơ đồ mã căn của Chủ đầu tư, dùng để minh họa vị trí theo mã căn. Diện tích, ranh giới và công năng chính thức theo hồ sơ của Chủ đầu tư và HĐMB.</p>`+
    (o.noMedia ? "" : `<div class="sh-media" data-no-pdf><div class="pl-mh">Sa bàn và hình ảnh minh họa</div>`+
      `<figure class="pl-fig"><video class="sh-vid" controls playsinline muted preload="none" poster="/baogia-bpth/plan/sh-saban.jpg" src="/baogia-bpth/plan/sh-saban.mp4"></video><figcaption>Sa bàn dự án</figcaption></figure>`+
      `<div class="sh-gal">${gal}</div>`+
      `<p class="pl-note">Hình ảnh minh họa của Chủ đầu tư. Thương hiệu, nội thất và công năng trong ảnh chỉ để tham khảo, không thuộc phạm vi bàn giao.</p></div>`)+
    `</div>`;
}
/* Khung xem lớn dùng chung, mở ngay trong trang (không chuyển sang trang ảnh): trên ứng dụng thêm vào màn hình chính
   không có nút quay lại, mở ảnh kiểu chuyển trang sẽ kẹt. focus: { W: chiều rộng hệ tọa độ, b: khung cần cuộn tới } */
function plShow(title, inner, cls, foot, focus){
  let ov = document.getElementById("plOv");
  if (!ov) {
    ov = document.createElement("div"); ov.id = "plOv"; ov.className = "pl-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    document.body.appendChild(ov);
    ov.addEventListener("click", e=>{
      if (e.target.closest("[data-plan-close]")) { ov.hidden = true; ov.innerHTML = ""; return; }
      const im = e.target.closest(".pl-ov-img"); if (im) im.parentNode.classList.toggle("pl-ov-z");   /* chạm ảnh: phóng to, chạm lần nữa: vừa màn hình */
    });
    document.addEventListener("keydown", e=>{ if (e.key === "Escape" && !ov.hidden) { ov.hidden = true; ov.innerHTML = ""; } });
  }
  ov.innerHTML = `<div class="pl-ov-bar"><b>${title}</b><button type="button" data-plan-close aria-label="Đóng">✕</button></div>`+
    `<div class="pl-ov-scroll"><div class="pl-ov-in ${cls || ""}">${inner}</div></div>` + (foot ? `<div class="pl-ov-unit">${foot}</div>` : "");
  ov.classList.toggle("pl-ov-dark", cls === "pl-ov-fit");   /* ảnh: nền tối, canh giữa */
  ov.hidden = false;
  if (focus) { const sc = ov.querySelector(".pl-ov-scroll"), el = ov.querySelector(".pl-ov-in");
    requestAnimationFrame(()=>{ const k = el.clientWidth / focus.W, [x0, y0, x1, y1] = focus.b;
      sc.scrollLeft = (x0 + x1) / 2 * k - sc.clientWidth / 2; sc.scrollTop = (y0 + y1) / 2 * k - sc.clientHeight / 2; }); }
}
/* Xem mặt bằng cỡ lớn: kéo để xem, tự cuộn tới căn */
function planOpen(code){
  const I = planInfo(code), J = I ? null : shPlanInfo(code);
  if (I) plShow(`Căn ${I.p.code} · tòa ${I.T.name} · mẫu ${I.u.m}`, planFloorSvg(I, true), "", planUnitSvg(I, "pl-unit pl-unit-big"), { W:PLAN_W, b:I.u.b });
  else if (J) plShow(`Shophouse ${J.code} · tầng 1 tòa Orchid`, shDocSvg(J, true), "pl-ov-v", shUnitSvg(J, "pl-unit pl-unit-big"), { W:SH_DOC.W, b:J.d });
}
function shSiteOpen(code){
  const J = shPlanInfo(code);
  plShow(`${J ? `Shophouse ${J.code} · ` : ""}mặt bằng tổng thể tầng 1`, shSiteSvg(J ? { ...J, big:true } : null), "pl-ov-site", "",
    { W:SH_SITE.W, b: J ? ((u)=>[SH_SITE.b[0], u[1], SH_SITE.b[2] + SH_TAG_BIG.gap + SH_TAG_BIG.w, u[3]])(shSiteBox(J)) : SH_SITE.b });   /* cả bề ngang tháp và nhãn mã căn nằm trong khung nhìn */
}
document.addEventListener("click", e=>{
  const b = e.target.closest("[data-plan-open], [data-site-open], [data-img-open]"); if (!b) return;
  e.preventDefault();
  if (b.dataset.planOpen) planOpen(b.dataset.planOpen);
  else if (b.dataset.siteOpen !== undefined) shSiteOpen(b.dataset.siteOpen);
  else plShow(b.dataset.title || "Hình ảnh", `<img class="pl-ov-img" src="${b.getAttribute("href")}" alt="${b.dataset.title || ""}">`, "pl-ov-fit", "");
});

const PLAN_CSS = `
.pl-block{display:grid;gap:10px}
.pl-row{display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:10px;align-items:end}
.pl-fig{margin:0;display:grid;gap:4px}
.pl-fig figcaption{font-size:.74rem;color:#66756f;text-align:center}
.pl-zoom{display:block;width:100%;padding:0;border:1px solid #d6e0db;border-radius:10px;background:#fff;overflow:hidden;cursor:zoom-in}
.pl-unit,.pl-floor,.pl-tower,.pl-lay{display:block;width:100%;height:auto}
.pl-unit{max-height:300px}
.pl-fig-t .pl-tower{max-width:92px;margin:0 auto}
.pl-note{font-size:.72rem;color:#7a8a84;margin:0;line-height:1.45}
.pl-still{cursor:default}
.pl-mh{font-weight:700;font-size:.86rem;color:#33433e;margin-top:6px}
.sh-media{display:grid;gap:10px}
.sh-vid{display:block;width:100%;max-height:70vh;background:#0f1d1a;border-radius:10px;object-fit:contain}
.sh-gal{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(150px,42%);gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scroll-snap-type:x mandatory;padding-bottom:4px}
.sh-g{display:grid;gap:4px;text-decoration:none;color:#66756f;font-size:.74rem;scroll-snap-align:start}
.sh-g img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;border:1px solid #d6e0db}
.pl-ov{position:fixed;inset:0;z-index:90;background:#0f1d1a;display:flex;flex-direction:column}
.pl-ov[hidden]{display:none}
.pl-ov-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top));color:#fff;font-size:.9rem}
.pl-ov-bar button{background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:999px;width:36px;height:36px;font-size:1rem}
.pl-ov-scroll{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff}
.pl-ov-in{width:max(2200px,240vw)}
.pl-ov-in.pl-ov-v{width:clamp(780px,200vw,1100px)}
.pl-ov-in.pl-ov-site{width:2483px}   /* đúng 1 điểm ảnh của file gốc trên 1 điểm màn hình, như phóng to ảnh trên điện thoại */
.pl-ov-in.pl-ov-fit{width:100%}
.pl-ov-in.pl-ov-fit.pl-ov-z{width:max(1400px,260vw)}
.pl-ov-img{display:block;width:100%;height:auto;cursor:zoom-in}
.pl-ov-dark .pl-ov-scroll{background:#0f1d1a;display:flex}
.pl-ov-dark .pl-ov-in{margin:auto 0;flex:none}
.pl-ov-z .pl-ov-img{cursor:zoom-out}
.pl-ov-unit{background:#fff;border-top:1px solid #d6e0db;padding:8px;padding-bottom:calc(8px + env(safe-area-inset-bottom));display:flex;justify-content:center}
.pl-unit-big{max-height:30vh;width:auto;max-width:100%}
@media print{.sh-media{display:none}#shPlan{order:99}.pl-lay{max-height:330px;width:auto;max-width:100%;margin:0 auto}.pl-row{grid-template-columns:1fr 80px}.pl-unit{max-height:200px}.pl-floor{max-height:260px;width:auto;max-width:100%;margin:0 auto}.pl-zoom{border:0}.pl-tap{display:none}.pl-block{break-inside:avoid}}
`;
(function(){ const st = document.createElement("style"); st.textContent = PLAN_CSS; document.head.appendChild(st); })();
if (typeof module !== "undefined") module.exports = { PLAN_DATA, planInfo, SH_PLAN, shPlanInfo, unitView };
