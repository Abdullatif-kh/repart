"use strict";
const STORE = "repart-state-v1";
const readState = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
};
let state = {
  favorites: [],
  compare: [],
  orders: [],
  requests: [],
  bids: [],
  visits: [],
  updates: {},
  listings: [],
  plans: [],
  support: [],
  yardReviews: [],
  vehicle: null,
  profile: { name: "", city: "Jeddah" },
  ...readState(),
};
let lang =
  new URLSearchParams(location.search).get("lang") || localStorage.getItem("repart-language") || "ar";
if (!["ar", "en"].includes(lang)) lang = "ar";
let accountTab = "orders",
  staffTab = "visits",
  ownerYard = "y1",
  ownerTab = "overview",
  toastTimer,
  activeUploads = [];
const T = (en, ar) => (lang === "ar" ? ar : en);
const E = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const N = (n) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Number(n) || 0);
// The official Saudi riyal sign. It always sits to the left of the number, in Arabic too.
const RIYAL =
  '<svg class="riyal" viewBox="0 0 1124.14 1256.39" aria-hidden="true"><path d="M699.62 1113.02c-20.06 44.48-33.32 92.75-38.4 143.37l424.51-90.24c20.06-44.47 33.31-92.75 38.4-143.37l-424.51 90.24Z"/><path d="M1085.73 895.8c20.06-44.47 33.32-92.75 38.4-143.37l-330.68 70.33v-135.2l292.27-62.11c20.06-44.47 33.32-92.75 38.4-143.37l-330.68 70.27V66.13c-50.67 28.45-95.67 66.32-132.25 110.99v403.35l-132.25 28.11V0c-50.67 28.44-95.67 66.32-132.25 110.99v525.69l-295.91 62.88c-20.06 44.47-33.33 92.75-38.42 143.37l334.33-71.05v170.26l-358.3 76.14c-20.06 44.47-33.32 92.75-38.4 143.37l375.04-79.7c30.53-6.35 56.77-24.4 73.83-49.24l68.78-101.97v-.02c7.14-10.55 11.3-23.27 11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z"/></svg>';
const SAR = (n) => `<span class="sar" dir="ltr">${RIYAL}<span class="sr-only">${T("SAR", "ريال")} </span>${N(n)}</span>`;
// Car names, year ranges, engine sizes and dates in the language of the page.
const CAR_AR = {
  Toyota: "تويوتا", Hyundai: "هيونداي", Kia: "كيا", Nissan: "نيسان", Honda: "هوندا", Ford: "فورد",
  Accent: "أكسنت", Accord: "أكورد", Altima: "ألتيما", Camry: "كامري", Cerato: "سيراتو", Corolla: "كورولا",
  Elantra: "النترا", Hilux: "هايلكس", Jazz: "جاز", Optima: "أوبتيما", Sonata: "سوناتا", Stinger: "ستينجر",
  Sunny: "صني", Tucson: "توسان", Yaris: "يارس",
};
const carWord = (w) => E(lang === "ar" ? CAR_AR[w] || w : w);
const carName = (p) => carWord(p.make) + " " + carWord(p.model);
const span = (from, to) => `<bdi>${from}</bdi> ${T("to", "إلى")} <bdi>${to}</bdi>`;
const years = (p) => span(p.years[0], p.years[1]);
const engineSize = (v) => {
  const m = /^([\d.]+)\s*L$/i.exec(v || "");
  return m && lang === "ar" ? `${m[1]} لتر` : E(v);
};
const dateText = (iso) =>
  new Date(iso + "T12:00:00").toLocaleDateString(lang === "ar" ? "ar-SA" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    calendar: "gregory",
    numberingSystem: "latn",
  });
const today = () =>
  new Date().toLocaleDateString(lang === "ar" ? "ar-SA" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    calendar: "gregory",
  });
const city = (c) =>
  ({ Jeddah: T("Jeddah", "جدة"), Riyadh: T("Riyadh", "الرياض"), Madinah: T("Madinah", "المدينة المنورة") })[
    c
  ] || c;
const category = (c) =>
  ({
    electrical: T("Electrical", "كهرباء"),
    lighting: T("Lighting", "إنارة"),
    engine: T("Engines", "مكائن"),
    suspension: T("Suspension", "تعليق"),
    brakes: T("Brakes", "فرامل"),
    cooling: T("Cooling & AC", "تبريد وتكييف"),
    transmission: T("Transmission", "ناقل الحركة"),
    body: T("Body parts", "هيكل خارجي"),
    interior: T("Interior", "داخلية"),
    wheels: T("Wheels & hubs", "جنوط وفلنجات"),
  })[c] || c;
const routeLabel = (r) =>
  ({
    yard: T("Yard listing", "قطعة لدى تشليح"),
    kept: T("Kept by owner", "لدى صاحب القطعة"),
    stored: T("Stored by RePart", "في مستودع RePart"),
    owned: T("Sold by RePart", "تباع من RePart"),
  })[r] || r;
const gradeLabel = (g) =>
  ({
    excellent: T("Excellent", "ممتازة"),
    good: T("Good", "جيدة"),
    average: T("Average", "متوسطة"),
    repair: T("Needs repair", "تحتاج إصلاح"),
  })[g] || g;
const statusLabel = (s) =>
  ({
    requested: T("Requested", "طلب جديد"),
    confirmed: T("Stock confirmed", "تأكد توفرها"),
    ready: T("Ready for collection", "جاهزة للاستلام"),
    completed: T("Completed", "مكتمل"),
    cancelled: T("Cancelled", "ملغي"),
    pending: T("Pending review", "بانتظار المراجعة"),
    offer: T("Offer awaiting your reply", "عرض بانتظار ردك"),
    accepted: T("Accepted in demo", "مقبول بالنموذج"),
    reviewed: T("Review recorded", "سجلت المراجعة"),
  })[s] || s;
const icons = {
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  rows: '<path d="M4 5h5v5H4zM4 14h5v5H4zM13 7h7M13 16h7"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.400 5.600 12 3Z"/>',
  chat: '<path d="M4 4h16v12H10l-5 5v-5H4V4Z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>',
  heart:
    '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  car: '<path d="m5 8 2-5h10l2 5M3 8h18v10H3zM6 18v3m12-3v3M7 12h.01M17 12h.01"/>',
  box: '<path d="m3 7 9-4 9 4v11l-9 4-9-4V7Zm0 0 9 4 9-4M12 11v11M7 5l10 4"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  check: '<path d="m5 12 4 4L20 5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  filter: '<path d="M4 5h16l-6 7v7l-4 2v-9L4 5Z"/>',
  compare: '<path d="M8 3 4 7l4 4M4 7h14M16 21l4-4-4-4M20 17H6"/>',
  auction: '<path d="m14 3 7 7-4 4-7-7 4-4Zm-3 8-8 8m-1 3h12m-5-4 5 5"/>',
  warehouse: '<path d="m3 9 9-6 9 6v12H3V9Zm4 12V11h10v10M7 15h10M7 19h10"/>',
  clipboard: '<path d="M8 4H5v17h14V4h-3M9 3h6v4H9zM8 11h8M8 15h6"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
  tool: '<path d="M14 5a6 6 0 0 0-7 7L2 17a3.5 3.5 0 0 0 5 5l5-5a6 6 0 0 0 7-7l-4 4-5-5 4-4Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5M6 6a8 8 0 0 1 13 3M18 18a8 8 0 0 1-13-3"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  shield: '<path d="m12 2 8 4v6c0 6-8 10-8 10S4 18 4 12V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  engine: '<path d="M3 9h4l3-4h7v4h4v10H7v-4H3V9ZM11 2h6M1 8v8"/>',
};
const I = (name) => `<svg class="i-${name}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.box}</svg>`;
const image = (file, alt, cls = "", eager = false) =>
  `<img src="${file.startsWith("data:image/") ? file : "assets/parts/" + file + ".webp"}" alt="${E(alt)}" width="1200" height="900" class="${cls}" ${eager ? 'fetchpriority="high"' : 'loading="eager"'} decoding="async">`;
const badge = (g, extra = "") =>
  `<span class="badge ${g}">${gradeLabel(g)}${extra ? " " + extra : ""}</span>`;
const B = (text, action, cls = "primary", data = "") =>
  `<button type="button" class="btn ${cls}" data-action="${action}" ${data}>${text}</button>`;
const a = (route, text, cls = "") => `<a href="#${route}" class="${cls}">${text}</a>`;
const F = (id, label, type = "text", value = "", placeholder = "", required = false) =>
  `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" name="${id}" type="${type}" ${/oem|vin|fit-year|add-from|add-to/.test(id) ? 'dir="ltr"' : ""} value="${E(value)}" placeholder="${E(placeholder)}" ${required ? "required" : ""}></div>`;
const S = (id, label, options, value = "", required = false) =>
  `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}" ${required ? "required" : ""}>${options.map(([v, l]) => `<option value="${E(v)}" ${String(value) === String(v) ? "selected" : ""}>${l}</option>`).join("")}</select></div>`;
const cities = () => [
  ["Jeddah", city("Jeddah")],
  ["Riyadh", city("Riyadh")],
  ["Madinah", city("Madinah")],
];
const brands = () => [
  ["Toyota", T("Toyota", "تويوتا")],
  ["Hyundai", T("Hyundai", "هيونداي")],
  ["Kia", T("Kia", "كيا")],
  ["Nissan", T("Nissan", "نيسان")],
  ["Honda", T("Honda", "هوندا")],
  ["Ford", T("Ford", "فورد")],
];
const categories = () =>
  [
    "electrical",
    "lighting",
    "engine",
    "transmission",
    "cooling",
    "suspension",
    "brakes",
    "wheels",
    "interior",
    "body",
  ].map((c) => [c, category(c)]);
const seedParts = window.REPART_CATALOGUE;
const yards = window.REPART_YARDS;

function parts() {
  return [...seedParts, ...state.listings].map((p) => ({ ...p, ...(state.updates[p.id] || {}) }));
}
const part = (id) => parts().find((p) => p.id === id),
  title = (p) => (lang === "ar" ? p.ar : p.en);
function fee(price, route = "yard") {
  const buyer = route === "yard" ? Math.min(75, Math.max(5, price * 0.03)) : 0,
    seller = route === "kept" ? price * 0.05 : route === "stored" ? price * 0.1 : 0;
  return { buyer, seller, total: price + buyer, net: price - seller };
}
const auctionFee = (n) => Math.min(2500, Math.max(500, n * 0.05));
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
    return true;
  } catch {
    toast(
      T(
        "Browser storage is full. Download or reset demo data.",
        "مساحة المتصفح ممتلئة. نزّل بيانات التجربة أو أعد ضبطها.",
      ),
    );
    return false;
  }
}
function toast(msg) {
  const el = document.querySelector("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 4200);
}
function current() {
  const [raw, query = ""] = location.hash.slice(1).split("?");
  return { path: !raw || raw === "main" ? "home" : raw, q: new URLSearchParams(query) };
}
function goto(route) {
  if (location.hash === "#" + route) render();
  else location.hash = route;
}
function openModal(heading, content, handler) {
  const d = document.querySelector("#modal");
  document.querySelector("#modal-content").innerHTML = `<h2 id="modal-title">${heading}</h2>${content}`;
  document.querySelector("#modal-close").innerHTML = I("close");
  document.querySelector("#modal-close").setAttribute("aria-label", T("Close", "إغلاق"));
  if (!d.open) d.showModal();
  const f = d.querySelector("form");
  if (f && handler)
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (f.reportValidity()) handler(new FormData(f), f);
    });
  return d;
}
function closeModal() {
  document.querySelector("#modal").close();
}
const pageHead = (heading, desc = "", actions = "") =>
  `<div class="page-head"><div><h1>${heading}</h1>${desc ? `<p>${desc}</p>` : ""}</div>${actions ? `<div class="head-actions">${actions}</div>` : ""}</div>`;
const empty = (heading, desc = "", link = "parts") =>
  `<div class="empty">${I("search")}<h3>${heading}</h3><p>${desc}</p>${a(link, T("Browse parts", "تصفح القطع"), "btn secondary")}</div>`;
function nav() {
  const { path: full, q } = current(),
    path = full.split("/")[0],
    here = (r) => (path === r || (r === "yards" && path === "yard") || (r === "auctions" && path === "auction") || (r === "parts" && path === "part") ? 'aria-current="page"' : ""),
    links = [
      ["parts", T("Parts", "القطع")],
      ["yards", T("Yards", "التشاليح")],
      ["auctions", T("Auctions", "المزادات")],
    ],
    v = state.vehicle,
    logo = (w, h) => a("home", `<img src="assets/brand/logo.png" alt="RePart" width="${w}" height="${h}">`, "brand"),
    carButton = (cls) =>
      `<button type="button" class="${cls} ${v ? "set" : ""}" data-action="manual-car">${I("car")}<span>${v ? `${carName(v)} <bdi>${E(v.year)}</bdi>` : T("Choose your car", "حدد سيارتك")}</span></button>`;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelector(".skip").textContent = T("Skip to content", "تجاوز إلى المحتوى");
  document.querySelector("#header").innerHTML =
    `<div class="site-header"><div class="container header-row">${logo(142, 36)}<nav class="desktop-nav" aria-label="${T("Main navigation", "التنقل الرئيسي")}">${links.map(([r, l]) => `<a href="#${r}" ${here(r)}>${l}</a>`).join("")}</nav><div class="header-actions">${carButton("car-button")}<button type="button" class="icon-button lang-button" data-action="language" lang="${T("ar", "en")}" aria-label="${T("العربية", "English")}" title="${T("العربية", "English")}">${I("globe")}</button><a href="#account" class="icon-button account-link" aria-label="${T("My account", "حسابي")}" title="${T("My account", "حسابي")}">${I("user")}</a>${a("sell", I("plus") + T("Add a part", "أضف قطعة"), "btn primary add-button")}<button class="icon-button menu-toggle" data-action="menu" aria-expanded="false" aria-controls="mobile-drawer" aria-label="${T("Menu", "القائمة")}">${I("menu")}</button></div></div>${!["parts", "part", "yard"].includes(path) ? "" : `<div class="car-strip">${carButton("car-strip-button")}</div>`}<nav id="mobile-drawer" class="mobile-drawer" hidden aria-label="${T("Menu", "القائمة")}">${[
      ["auctions", "auction", T("Damaged-car auctions", "مزادات السيارات")],
      ["sell?mode=car", "car", T("Offer a damaged car", "اعرض سيارة مصدومة")],
      ["account?tab=favorites", "heart", T("Saved parts", "القطع المحفوظة")],
      ["warehouse", "box", T("Storage", "المستودع")],
      ["plans", "clipboard", T("Yard packages", "باقات التشاليح")],
      ["owner", "warehouse", T("Yard owners", "أصحاب التشاليح")],
      ["help", "info", T("Help", "المساعدة")],
    ]
      .map(([r, i, l]) => a(r, I(i) + l))
      .join("")}</nav></div>`;
  const columns = [
    [T("Buy", "اشترِ"), [["parts", T("Parts", "القطع")], ["yards", T("Yards", "التشاليح")], ["auctions", T("Auctions", "المزادات")]]],
    [T("Sell", "بِع"), [["sell", T("Add a part", "أضف قطعة")], ["sell?mode=car", T("Offer a car", "اعرض سيارة")], ["warehouse", T("Storage", "المستودع")]]],
    [T("Yards", "للتشاليح"), [["plans", T("Packages", "الباقات")], ["owner", T("Yard owner desk", "مساحة صاحب التشليح")], ["staff", T("Staff desk", "مساحة الموظف")]]],
    ["RePart", [["about", T("About", "عن RePart")], ["help", T("Help", "المساعدة")], ["terms", T("Terms and fees", "الشروط والرسوم")]]],
  ];
  document.querySelector("#footer").innerHTML =
    `<div class="site-footer"><div class="container"><div class="footer-top"><div class="footer-brand">${logo(142, 36)}<p>${T("A design prototype. Listings and prices are examples.", "نموذج تصميم. الإعلانات والأسعار أمثلة.")}</p><a href="image-sources.html">${T("Photo sources", "مصادر الصور")}</a></div>${columns.map(([h, l]) => `<nav aria-label="${h}"><h2>${h}</h2>${l.map(([r, t]) => a(r, t)).join("")}</nav>`).join("")}</div></div></div>`;
  document.querySelector("#mobile-nav").setAttribute("aria-label", T("Mobile navigation", "تنقل الجوال"));
  document.querySelector("#mobile-nav").innerHTML = [
    ["home", "home", T("Home", "الرئيسية")],
    ["parts", "search", T("Parts", "القطع")],
    ["sell", "plus", T("Add", "أضف")],
    ["yards", "warehouse", T("Yards", "التشاليح")],
    ["account", "user", T("Account", "حسابي")],
  ]
    .map(([r, i, l]) => `<a href="#${r}" class="${r === "sell" ? "add" : ""}" ${here(r)}><i>${I(i)}</i><span>${l}</span></a>`)
    .join("");
  tray();
}
function tray() {
  document.querySelector("#compare-tray").innerHTML = state.compare.length
    ? `<div class="compare-tray"><span>${T("Compare", "مقارنة")}: ${state.compare.length}/3</span>${a("compare", T("Compare parts", "قارن القطع"), "btn dark small")}${B(I("close"), "clear-compare", "icon-button", `aria-label="${T("Clear comparison", "مسح المقارنة")}"`)}</div>`
    : "";
}
const matchesCar = (p, v = state.vehicle) =>
  Boolean(v) && v.make === p.make && String(v.model).toLowerCase() === p.model.toLowerCase() && v.year >= p.years[0] && v.year <= p.years[1];
const sellerName = (p) => (p.route === "yard" ? yardName(yards.find((y) => y.id === p.yard) || yards[0]) : routeLabel(p.route));
function productCard(p) {
  return `<article class="product-card"><div class="card-photo"><a href="#part/${p.id}" class="photo" tabindex="-1" aria-hidden="true">${image(p.image, "")}</a><button class="icon-button card-save" data-action="favorite" data-id="${p.id}" aria-pressed="${state.favorites.includes(p.id)}" aria-label="${T("Save ", "حفظ ") + E(title(p))}">${I("heart")}</button></div><div class="card-body"><h3>${a("part/" + p.id, E(title(p)))}</h3><p class="card-fit">${carName(p)}<span>${years(p)}</span></p><p class="card-tags">${badge(p.grade)}${matchesCar(p) ? `<span class="fits">${I("check")}${T("For your car", "لسيارتك")}</span>` : ""}</p><strong class="price">${SAR(p.price)}</strong><p class="card-seller"><span class="seller-name">${sellerName(p)}</span><span class="card-place">${I("pin")}${city(p.city)}</span></p></div></article>`;
}
const tally = (key, value) => parts().filter((p) => p.available !== false && p[key] === value).length;
const partCount = (n) => (lang === "ar" ? (n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتين" : n <= 10 ? `${N(n)} قطع` : `${N(n)} قطعة`) : `${N(n)} ${n === 1 ? "part" : "parts"}`);
const VIEW = () => `products view-${["list", "grid"].includes(state.view) ? state.view : "auto"}`;
// The car finder: three choices in order, or a part name, or a VIN. Used on the home page and in the dialog.
const carParts = (make, model, year) =>
  parts().filter((p) => p.available !== false && (!make || p.make === make) && (!model || p.model === model) && (!year || (year >= p.years[0] && year <= p.years[1])));
function finder(id, modes = ["car", "name", "vin"]) {
  const tabs = { car: T("By car", "بالسيارة"), name: T("By name", "باسم القطعة"), vin: T("By VIN", "برقم الهيكل") };
  return `<div class="finder" id="${id}"><div class="finder-tabs" role="tablist">${modes.map((m, i) => `<button type="button" role="tab" data-mode="${m}" aria-selected="${i === 0}">${tabs[m]}</button>`).join("")}</div><form data-panel="car" class="finder-car">${[
    ["make", T("Make", "الشركة")],
    ["model", T("Model", "الموديل")],
    ["year", T("Year", "السنة")],
  ]
    .map(([k, l], i) => `<div class="finder-step"><label for="${id}-${k}"><b>${i + 1}</b>${l}</label><select id="${id}-${k}" name="${k}"></select></div>`)
    .join("")}<button type="submit" class="btn primary big wide"></button></form>${modes.includes("name") ? `<div data-panel="name" hidden>${searchForm()}<div class="quick-words">${[T("Alternator", "دينمو"), T("Radiator", "رديتر"), T("Compressor", "كمبروسر"), T("Starter", "سلف")].filter((w) => filterParts(new URLSearchParams({ q: w })).length).map((w) => a("parts?q=" + encodeURIComponent(w), w, "chip")).join("")}</div></div>` : ""}${modes.includes("vin") ? `<form data-panel="vin" class="finder-vin" hidden><label for="${id}-vin">${T("17 letters and numbers, on the registration card", "17 حرف ورقم، تلقاه في الاستمارة")}</label><input class="input" id="${id}-vin" name="vin" dir="ltr" maxlength="17" autocomplete="off" autocapitalize="characters" required><button type="submit" class="btn primary big wide">${T("Find my car", "اعرف سيارتي")}</button></form>` : ""}</div>`;
}
function bindFinder(id) {
  const box = document.getElementById(id);
  if (!box) return;
  const form = box.querySelector('[data-panel="car"]'),
    [make, model, year] = ["make", "model", "year"].map((k) => form.elements[k]),
    button = form.querySelector("button"),
    v = state.vehicle || {},
    fill = (el, first, options, value) => {
      el.innerHTML = `<option value="">${first}</option>` + options.map(([x, l]) => `<option value="${E(x)}" ${String(value) === String(x) ? "selected" : ""}>${l}</option>`).join("");
      el.disabled = !options.length;
    },
    count = () => {
      const n = carParts(make.value, model.value, Number(year.value)).length;
      button.textContent = make.value ? T(`Show ${partCount(n)}`, `اعرض ${partCount(n)}`) : T("Show all parts", "اعرض كل القطع");
    },
    setYears = (value) => {
      const all = model.value ? carParts(make.value, model.value) : [],
        ys = new Set();
      all.forEach((p) => {
        for (let y = p.years[0]; y <= p.years[1]; y++) ys.add(y);
      });
      fill(year, T("Year", "السنة"), [...ys].sort((x, y) => y - x).map((y) => [y, y]), value);
      count();
    },
    setModels = (value) => {
      const list = make.value ? [...new Set(carParts(make.value).map((p) => p.model))] : [];
      fill(model, T("Model", "الموديل"), list.map((m) => [m, carWord(m)]), value);
      setYears(v.year);
    };
  fill(make, T("Make", "الشركة"), brands().filter(([m]) => tally("make", m)), v.make);
  setModels(v.model);
  make.addEventListener("change", () => setModels());
  model.addEventListener("change", () => setYears());
  year.addEventListener("change", count);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (make.value && model.value && year.value) {
      state.vehicle = { make: make.value, model: model.value, year: Number(year.value), engine: "", source: "manual" };
      save();
      return applyVehicle();
    }
    const q = new URLSearchParams();
    for (const el of [make, model, year]) if (el.value) q.set(el.name, el.value);
    closeModal();
    goto("parts?" + q);
  });
  box.querySelectorAll("[data-mode]").forEach((tab) =>
    tab.addEventListener("click", () => {
      box.querySelectorAll("[data-mode]").forEach((t) => t.setAttribute("aria-selected", t === tab));
      box.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.mode));
    }),
  );
  box.querySelector('[data-panel="vin"]')?.addEventListener("submit", (e) => {
    e.preventDefault();
    openVin(e.target.elements.vin.value.trim());
  });
}
// The car on the home page: every pin opens the parts from that place. x and y are percentages of the photo.
const CAR_PINS = [
  ["engine", 25, 20, "up", () => T("Engine", "المكينة")],
  ["interior", 47, 16, "up", () => T("Interior", "الداخلية")],
  ["electrical", 74, 24, "up", () => T("Electrical", "الكهرباء")],
  ["cooling", 14, 77, "down", () => T("Cooling", "التبريد")],
  ["lighting", 36, 43, "down", () => T("Lights", "الشمعات")],
  ["wheels", 58, 66, "down", () => T("Wheels", "الجنوط")],
  ["brakes", 91, 70, "down", () => T("Brakes", "الفرامل")],
];
function carMap() {
  return `<div class="car-map"><div class="car-stage"><img src="assets/parts/hero-car.webp" srcset="assets/parts/hero-car-small.webp 900w, assets/parts/hero-car.webp 1500w" sizes="(max-width: 900px) 94vw, 760px" width="1500" height="607" alt="${T("A clean silver sedan", "سيارة فضية نظيفة")}" fetchpriority="high">${CAR_PINS.filter(([c]) => tally("category", c))
    .map(([c, x, y, way, label]) => `<a href="#parts?category=${c}" class="pin ${way}" style="--x:${x}%;--y:${y}%"><span>${label()}</span></a>`)
    .join("")}</div></div>`;
}
function home() {
  const live = parts().filter((p) => p.available !== false),
    head = (h, route, l) => `<div class="section-head"><h2>${h}</h2>${route ? a(route, l + I("arrow"), "link") : ""}</div>`,
    all = T("View all", "عرض الكل");
  return `<section class="hero"><div class="container hero-grid"><div class="hero-words"><h1>${T("Your part,\nbefore the trip", "قطعتك\nقبل المشوار")}</h1><p>${T("Search the yards from where you are.", "دوّر في التشاليح وأنت في مكانك.")}</p></div>${finder("home-finder")}${carMap()}</div></section>
<section class="container section">${head(T("Choose the part", "اختار القطعة"))}<div class="category-tiles">${[
    ["electrical", "alternator"],
    ["engine", "spark-plugs"],
    ["cooling", "radiator"],
    ["suspension", "suspension"],
    ["brakes", "caliper"],
    ["transmission", "clutch"],
    ["wheels", "wheel"],
    ["interior", "mirror"],
  ]
    .map(([c, photo]) => a("parts?category=" + c, `${image(photo, "")}<strong>${category(c)}</strong><span>${partCount(tally("category", c))}</span>`, "category-tile"))
    .join("")}</div></section>
<section class="container section">${head(T("Latest parts", "أحدث القطع"), "parts", all)}<div class="products view-grid">${live.slice(0, 8).map(productCard).join("")}</div></section>
<section class="band"><div class="container section">${head(T("How it works", "كيف تشتري؟"))}<ol class="how">${[
    ["car", T("Choose your car", "حدد سيارتك"), T("Make, model and year. You see only what is listed for it.", "الشركة والموديل والسنة. يطلع لك المدرج لها بس.")],
    ["chat", T("Ask the seller", "كلم البائع"), T("Ask if it is there, or offer your own price.", "اسأله إذا متوفرة، أو اعرض سعرك.")],
    ["pin", T("Go once", "رح مرة وحدة"), T("You already know the price, the condition and the place.", "وأنت عارف السعر والحالة والمكان.")],
  ]
    .map(([i, h, d]) => `<li>${I(i)}<h3>${h}</h3><p>${d}</p></li>`)
    .join("")}</ol></div></section>
<section class="container section">${head(T("Browse by yard", "تصفح التشاليح"), "yards", all)}<div class="yards-grid">${yards.slice(0, 3).map(yardCard).join("")}</div></section>
<section class="auction-band"><div class="container section">${head(T("Open auctions now", "مزادات مفتوحة الحين"), "auctions", all)}<div class="auction-rows">${AUCTIONS.map(
    (x) =>
      `<a href="#auction/${x.id}" class="auction-row"><span class="row-name"><strong>${x.name()}</strong><span>${city(x.city)}</span></span><span><small>${T("Time left", "باقي")}</small><strong data-countdown="${auctionEnds(x)}"></strong></span><span><small>${T("Current bid", "وصل السوم")}</small><strong>${SAR(auctionValue(x))}</strong></span>${I("arrow")}</a>`,
  ).join("")}</div></div></section>
<section class="container section">${head(T("Have something to sell?", "عندك شي تبيعه؟"))}<div class="paths">${[
    ["sell", "box", T("A part", "قطعة"), T("Keep it with you or store it with us.", "تبقى عندك، أو نخزنها لك.")],
    ["sell?mode=car", "car", T("A damaged car", "سيارة مصدومة"), T("It is inspected, then opens for bids.", "تنفحص، وبعدها تدخل المزاد.")],
    ["plans", "warehouse", T("A whole yard", "تشليح كامل"), T("Packages by the size of your stock.", "باقات على قد مخزونك.")],
  ]
    .map(([r, i, h, d]) => a(r, `${I(i)}<strong>${h}</strong><span>${d}</span>${I("arrow")}`, "path"))
    .join("")}</div></section>
<section class="container section home-faq">${head(T("Common questions", "أسئلة تتكرر"), "help", T("Help", "المساعدة"))}<div>${faqItems().slice(0, 3).map(faqRow).join("")}</div></section>`;
}
function filterParts(q) {
  let result = parts().filter((p) => p.available !== false);
  const norm = (s) =>
    String(s)
      .toLowerCase()
      .replace(/[\s\-_]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه");
  const term = norm(q.get("q") || "");
  if (term)
    result = result.filter((p) =>
      norm([p.en, p.ar, p.oem, p.make, p.model, p.years.join(" ")].join(" ")).includes(term),
    );
  for (const key of ["make", "city", "category", "grade", "route", "yard"])
    if (q.get(key)) result = result.filter((p) => p[key] === q.get(key));
  if (q.get("model")) result = result.filter((p) => norm(p.model) === norm(q.get("model")));
  if (q.get("year")) {
    const year = Number(q.get("year"));
    result = result.filter((p) => year >= p.years[0] && year <= p.years[1]);
  }
  if (q.get("min")) result = result.filter((p) => p.price >= Number(q.get("min")));
  if (q.get("max")) result = result.filter((p) => p.price <= Number(q.get("max")));
  if (q.get("sort") === "low") result.sort((a, b) => a.price - b.price);
  if (q.get("sort") === "high") result.sort((a, b) => b.price - a.price);
  return result;
}
// Choices work in one tap: every chip is a link to the same page with one thing changed.
function withParam(key, value) {
  const q = new URLSearchParams(current().q);
  if (value) q.set(key, value);
  else q.delete(key);
  if (key === "make") ["model", "year"].forEach((k) => q.delete(k));
  const text = q.toString();
  return "parts" + (text ? "?" + text : "");
}
const quickSelect = (key, label, options, value) =>
  `<label class="sr-only" for="quick-${key}">${label}</label><select id="quick-${key}" data-param="${key}">${options.map(([v, l]) => `<option value="${v}" ${(value || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
const faqRow = ([q, x]) => `<details class="faq"><summary>${q}</summary><p>${x}</p></details>`;
// Only choices that lead to at least one part are offered.
function filterGroup(key, label, all, options, value) {
  options = options.filter(([v]) => v === value || filterParts(new URLSearchParams(withParam(key, v).split("?")[1])).length);
  if (!options.length) return "";
  return `<div class="filter-group"><h3>${label}</h3><nav class="chips" aria-label="${label}">${[["", all], ...options]
    .map(([v, l]) => `<a href="#${withParam(key, v)}" class="chip" ${(value || "") === v ? 'aria-current="true"' : ""}>${l}</a>`)
    .join("")}</nav></div>`;
}
let filtersOpen = false;
function browse(q) {
  const results = filterParts(q),
    make = q.get("make"),
    all = parts().filter((p) => p.available !== false),
    models = make ? [...new Set(all.filter((p) => p.make === make).map((p) => p.model))] : [],
    any = T("All", "الكل"),
    names = {
      q: (v) => `«${E(v)}»`,
      make: carWord,
      model: carWord,
      year: (v) => `<bdi>${E(v)}</bdi>`,
      category: (v) => category(v),
      city: (v) => city(v),
      grade: (v) => gradeLabel(v),
      yard: (v) => (yards.find((y) => y.id === v) ? yardName(yards.find((y) => y.id === v)) : E(v)),
      min: (v) => T("From ", "من ") + SAR(Number(v)),
      max: (v) => T("Up to ", "إلى ") + SAR(Number(v)),
    },
    active = Object.keys(names).filter((k) => q.get(k)),
    kept = ["q", "make", "model", "city", "category", "grade", "yard"].filter((k) => q.get(k)),
    view = ["list", "grid"].includes(state.view) ? state.view : innerWidth <= 700 ? "list" : "grid";
  return `<section class="container browse"><h1 class="sr-only">${T("Used parts", "قطع غيار مستعملة")}</h1><aside id="filters" class="filters ${filtersOpen ? "open" : ""}" aria-label="${T("Filters", "التصفية")}"><div class="filters-head"><h2>${T("Filters", "التصفية")}</h2><button type="button" class="icon-button" data-action="filters" aria-label="${T("Close", "إغلاق")}">${I("close")}</button></div><div class="filters-body">${filterGroup("make", T("Make", "الشركة"), any, brands().filter(([m]) => tally("make", m)), make)}${models.length > 1 ? filterGroup("model", T("Model", "الموديل"), any, models.map((m) => [m, carWord(m)]), q.get("model")) : ""}${filterGroup("category", T("Category", "القسم"), any, categories().filter(([c]) => tally("category", c)), q.get("category"))}${filterGroup("city", T("City", "المدينة"), any, cities(), q.get("city"))}${filterGroup("grade", T("Condition", "الحالة"), any, ["excellent", "good", "average", "repair"].filter((g) => tally("grade", g)).map((g) => [g, gradeLabel(g)]), q.get("grade"))}<form id="filter-form" class="filter-group">${kept.map((k) => `<input type="hidden" name="${k}" value="${E(q.get(k))}">`).join("")}<h3>${T("Price and year", "السعر والسنة")}</h3><div class="two-fields">${F("min", T("From", "من"), "number", q.get("min") || "")}${F("max", T("To", "إلى"), "number", q.get("max") || "")}</div>${F("year", T("Model year", "سنة الموديل"), "number", q.get("year") || "")}<button class="btn secondary wide" type="submit">${T("Apply", "طبّق")}</button></form></div><div class="filters-foot">${B(T(`Show ${partCount(results.length)}`, `اعرض ${partCount(results.length)}`), "filters", "primary wide")}</div></aside><div class="results">${searchForm(q.get("q") || "", "results-search")}<div class="browse-bar"><button type="button" class="btn secondary filter-button" data-action="filters">${I("filter")}${T("Filters", "تصفية")}${active.length ? `<b>${active.length}</b>` : ""}</button><strong class="count">${partCount(results.length)}</strong>${quickSelect("sort", T("Sort", "الترتيب"), [["", T("Recommended", "المقترحة")], ["low", T("Cheapest first", "الأرخص أول")], ["high", T("Most expensive first", "الأغلى أول")]], q.get("sort"))}<div class="view-switch" role="group" aria-label="${T("Layout", "طريقة العرض")}">${[["list", "rows", T("List", "قائمة")], ["grid", "grid", T("Grid", "شبكة")]].map(([v, i, l]) => `<button type="button" data-action="view" data-view="${v}" aria-pressed="${view === v}" aria-label="${l}" title="${l}">${I(i)}</button>`).join("")}</div></div>${active.length ? `<div class="active-filters">${active.map((k) => a(withParam(k, ""), names[k](q.get(k)) + I("close"), "chip on")).join("")}${a("parts", T("Clear all", "امسح الكل"), "link clear-all")}</div>` : ""}<div class="${VIEW()}">${results.length ? results.map(productCard).join("") : empty(T("No matching parts", "ما لقينا قطعة مطابقة"), T("Try another part or remove a choice.", "جرب قطعة ثانية أو شيل واحد من الاختيارات."))}</div></div></section>`;
}
// The same kind of part first. If there are not enough of them, other parts for the same car.
function similarParts(p) {
  const others = parts().filter((x) => x.id !== p.id && x.available !== false),
    kind = others.filter((x) => x.image === p.image),
    group = others.filter((x) => x.category === p.category && x.image !== p.image),
    same = [...kind, ...group].slice(0, 4),
    car = others.filter((x) => x.make === p.make && x.model === p.model).slice(0, 4),
    byKind = same.length > 1,
    list = (byKind ? same : car).sort((x, y) => x.price - y.price),
    q = byKind ? "category=" + p.category : `make=${p.make}&model=${encodeURIComponent(p.model)}`;
  if (!list.length) return "";
  return `<section class="section"><div class="section-head"><h2>${byKind ? T("Similar parts, cheapest first", "قطع مشابهة، الأرخص أول") : T("More for this car", "قطع ثانية لنفس السيارة")}</h2>${a("parts?" + q, T("View all", "عرض الكل") + I("arrow"), "link")}</div><div class="products view-grid">${list.map(productCard).join("")}</div></section>`;
}
function partPage(p) {
  if (!p)
    return `<section class="container section">${empty(T("Part not found", "القطعة غير موجودة"))}</section>`;
  const f = fee(p.price, p.route),
    y = p.route === "yard" ? yards.find((y) => y.id === p.yard) : null,
    v = state.vehicle,
    fits = matchesCar(p),
    gone = p.available === false,
    saved = state.favorites.includes(p.id),
    compared = state.compare.includes(p.id),
    contact = (cls) => B(I("chat") + T("Contact the seller", "تواصل مع البائع"), "reserve", "primary big " + cls, `data-id="${p.id}" ${gone ? "disabled" : ""}`);
  return `<section class="container part-page"><nav class="breadcrumbs" aria-label="${T("You are here", "مكانك")}">${a("parts", T("Parts", "القطع"))}${I("chevron")}${a("parts?category=" + p.category, category(p.category))}</nav><div class="part-layout"><figure class="part-image"><button type="button" class="zoom-photo" data-action="zoom-photo" data-id="${p.id}" aria-label="${T("Enlarge photo", "تكبير الصورة")}">${image(p.image, title(p), "", true)}<span class="zoom-hint">${I("search")}</span></button></figure><div class="part-title"><h1>${E(title(p))}</h1><p class="car-line">${carName(p)}${T(", ", "، ")}${years(p)}</p><p class="price">${SAR(p.price)}</p><p class="price-lines">${f.buyer ? `${T("With the RePart fee you pay", "مع رسوم RePart تدفع")} <strong>${SAR(f.total)}</strong>` : T("No fee on the buyer", "بدون رسوم على المشتري")}</p><div class="fit-box ${v ? (fits ? "yes" : "no") : ""}">${I(v ? (fits ? "check" : "info") : "car")}<div><strong>${v ? (fits ? T("Listed for your car", "مدرجة لسيارتك") : T("Not listed for your car", "مو مدرجة لسيارتك")) : T("Does it fit your car?", "تركب على سيارتك؟")}</strong><p>${v ? `${carName(v)} <bdi>${E(v.year)}</bdi>` : T("Compare the car and the part number.", "طابق السيارة ورقم القطعة.")}</p></div>${B(T("Check", "تأكد"), "fitment", "secondary small", `data-id="${p.id}"`)}</div>${contact("wide contact")}<div class="side-actions">${B(I("heart") + (saved ? T("Saved", "محفوظة") : T("Save", "احفظها")), "favorite", "quiet", `data-id="${p.id}" aria-pressed="${saved}"`)}${B(I("compare") + (compared ? T("In comparison", "في المقارنة") : T("Compare", "قارنها")), "compare", "quiet", `data-id="${p.id}" aria-pressed="${compared}"`)}</div>${
    y
      ? `<a href="#yard/${y.id}" class="seller-card"><span class="yard-mark">${I("warehouse")}</span><span><strong>${yardName(y)}</strong><span>${city(y.city)}${T(", ", "، ")}${E(lang === "ar" ? y.areaAr : y.areaEn)}</span></span><span class="seller-score">${star(yardScore(y))}</span>${I("chevron")}</a>`
      : `<div class="seller-card"><span class="yard-mark">${I("box")}</span><span><strong>${sellerName(p)}</strong><span>${city(p.city)}</span></span></div>`
  }</div><section class="part-facts"><h2>${T("Details", "التفاصيل")}</h2><p class="part-note">${E(lang === "ar" ? p.noteAr : p.noteEn)}</p><dl class="spec-list">${[
    [T("Condition", "الحالة"), `${badge(p.grade)}<button type="button" class="link" data-action="grade-info">${T("What does it mean?", "وش معناها؟")}</button>`],
    [T("Stock", "التوفر"), `<span class="stock ${gone ? "out" : ""}">${gone ? T("Unavailable", "غير متوفرة") : T("Available", "متوفرة")}</span>`],
    [T("Fits", "تركب على"), carName(p)],
    [T("Years", "السنوات"), `<span>${years(p)}</span>`],
    [T("Engine", "المكينة"), engineSize(p.engine)],
    [T("Part number", "رقم القطعة"), `<bdi>${E(p.oem)}</bdi>`],
    [T("Stock checked", "آخر تحديث"), /^\d{4}-\d\d-\d\d$/.test(p.checkedAt || "") ? dateText(p.checkedAt) : E(p.checkedAt || "")],
  ]
    .map(([k, x]) => `<div class="spec-row"><dt>${k}</dt><dd>${x}</dd></div>`)
    .join("")}</dl></section></div>${similarParts(p)}<div class="buy-bar"><span class="price">${SAR(p.price)}</span>${contact("")}</div></section>`;
}
function comparison() {
  const ps = state.compare.map(part).filter(Boolean);
  return `<section class="container section-sm">${pageHead(T("Compare parts", "قارن القطع"), T("Put details next to each other before you choose.", "شوف التفاصيل جنب بعض قبل ما تختار."), ps.length ? B(T("Clear comparison", "امسح المقارنة"), "clear-compare", "secondary") : "")}${
    ps.length
      ? `<div class="table-wrap" role="region" aria-label="${T("Part comparison", "مقارنة القطع")}" tabindex="0"><table class="compare-table"><thead><tr><th>${T("Details", "التفاصيل")}</th>${ps.map((p) => `<th>${image(p.image, title(p))}${a("part/" + p.id, E(title(p)))}</th>`).join("")}</tr></thead><tbody>${[
          [T("Price", "السعر"), (p) => SAR(p.price)],
          [T("Part number", "رقم القطعة"), (p) => `<bdi>${E(p.oem)}</bdi>`],
          [T("Car", "السيارة"), (p) => carName(p)],
          [T("Years", "السنوات"), (p) => years(p)],
          [T("Grade", "الحالة"), (p) => badge(p.grade)],
          [T("City", "المدينة"), (p) => city(p.city)],
          [T("Seller route", "طريقة البيع"), (p) => routeLabel(p.route)],
          [T("Buyer fee", "رسوم المشتري"), (p) => SAR(fee(p.price, p.route).buyer)],
          [T("Inspection scope", "نطاق الفحص"), (p) => E(lang === "ar" ? p.noteAr : p.noteEn)],
        ]
          .map(
            ([label, value]) => `<tr><td>${label}</td>${ps.map((p) => `<td>${value(p)}</td>`).join("")}</tr>`,
          )
          .join(
            "",
          )}<tr><td></td>${ps.map((p) => `<td>${a("part/" + p.id, T("View part", "تفاصيل القطعة"), "btn secondary small")}</td>`).join("")}</tr></tbody></table></div>`
      : empty(
          T("Choose parts to compare", "اختار قطع للمقارنة"),
          T(
            "Use the compare button on any part. You can compare up to three.",
            "اضغط زر المقارنة في أي قطعة. تقدر تقارن حتى ثلاث قطع.",
          ),
        )
  }</section>`;
}
function uploadField(hint = T("Show the whole part, its label and any damage.", "صوّر القطعة كاملة، وملصقها وأي عيب فيها."), id = "photos") {
  return `<div class="field"><span class="field-name">${T("Photos", "الصور")}</span><div class="upload">${I("upload")}<p>${hint}</p><label class="btn secondary upload-button" for="${id}">${T("Choose photos", "اختار الصور")}</label><input class="native-file sr-only" type="file" accept="image/jpeg,image/png,image/webp" id="${id}" name="${id}" multiple><p class="form-note">${T("Up to 3 images, 1 MB each.", "حتى 3 صور، كل صورة 1 ميجابايت.")}</p></div><div class="upload-preview" id="upload-preview"></div></div>`;
}
// Long forms are asked one step at a time. Every step is checked before the next one opens.
const steps = (names) => `<ol class="step-bar">${names.map((n, i) => `<li ${i ? "" : 'aria-current="step"'}><b>${i + 1}</b><span>${n}</span></li>`).join("")}</ol>`;
const stepButtons = (last) =>
  `<div class="step-actions"><button type="button" class="btn quiet" data-step-back hidden>${T("Back", "رجوع")}</button><button type="submit" class="btn primary big" data-next="${T("Next", "التالي")}" data-last="${last}">${T("Next", "التالي")}</button></div>`;
function bindSteps(id) {
  const form = document.getElementById(id);
  if (!form) return;
  const panels = [...form.querySelectorAll("[data-step]")],
    marks = [...document.querySelectorAll(".step-bar li")],
    back = form.querySelector("[data-step-back]"),
    next = form.querySelector("[data-next]");
  let at = 0;
  const show = (n, focus = true) => {
    at = n;
    panels.forEach((p, i) => (p.hidden = i !== n));
    marks.forEach((m, i) => {
      m.classList.toggle("done", i < n);
      if (i === n) m.setAttribute("aria-current", "step");
      else m.removeAttribute("aria-current");
    });
    back.hidden = !n;
    next.textContent = n === panels.length - 1 ? next.dataset.last : next.dataset.next;
    if (focus) document.querySelector(".step-bar").scrollIntoView({ block: "center", behavior: "instant" });
  };
  form.noValidate = true;
  form.addEventListener(
    "submit",
    (e) => {
      const bad = [...panels[at].querySelectorAll("input,select,textarea")].find((el) => !el.checkValidity());
      if (!bad && at === panels.length - 1) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (bad) bad.reportValidity();
      else show(at + 1);
    },
    true,
  );
  back.addEventListener("click", () => show(at - 1));
  show(0, false);
}
function sellPage(q) {
  const car = q.get("mode") === "car";
  return `<section class="container section-sm narrow">${pageHead(car ? T("Offer a damaged car", "اعرض سيارة مصدومة") : T("Add a part", "أضف قطعة"))}<nav class="switch" aria-label="${T("What are you selling?", "وش تبي تبيع؟")}">${a("sell", I("box") + T("A part", "قطعة"), car ? "" : "active")}${a("sell?mode=car", I("car") + T("A damaged car", "سيارة مصدومة"), car ? "active" : "")}</nav>${car ? carSellForm() : partSellForm()}</section>`;
}
function partSellForm() {
  const routes = [
    ["kept", T("Keep it with me", "تبقى عندي"), T("5% after the sale", "5% بعد البيع")],
    ["stored", T("Store it with RePart", "أخزنها عند RePart"), T("10% after the sale", "10% بعد البيع")],
    ["direct", T("Sell it to RePart", "أبيعها على RePart"), T("An offer after inspection", "عرض بعد الفحص")],
  ];
  return `${steps([T("The part", "القطعة"), T("The price", "السعر"), T("You", "بياناتك")])}<form id="sell-form" class="form-panel"><div data-step>${uploadField()}${F("part-name", T("Part name", "اسم القطعة"), "text", "", T("e.g. Camry alternator", "مثال: دينمو كامري"), true)}<div class="two-fields">${F("car-info", T("Car and year", "السيارة والسنة"), "text", state.vehicle ? `${carName(state.vehicle)} ${state.vehicle.year}` : "", T("Camry 2008", "كامري 2008"), true)}${S("sell-category", T("Category", "القسم"), categories())}</div><div class="field"><label for="part-condition">${T("Condition and faults", "الحالة والعيوب")}</label><textarea id="part-condition" name="part-condition" required placeholder="${T("What works, and what is broken?", "وش الشغال فيها، ووش الخربان؟")}"></textarea></div>${F("oem", T("Part number, if you know it", "رقم القطعة، إذا تعرفه"))}</div><div data-step hidden><fieldset class="choice-list"><legend>${T("How do you want to sell it?", "كيف تبي تبيعها؟")}</legend>${routes.map(([v, l, sub], i) => `<label class="choice"><input type="radio" name="sale-route" value="${v}" ${i ? "" : "checked"}><span><strong>${l}</strong><span>${sub}</span></span></label>`).join("")}</fieldset>${F("sale-price", T("Your price in riyals", "سعرك بالريال"), "number", "", "", true)}<div id="sell-summary" class="summary-box" aria-live="polite"></div></div><div data-step hidden><div class="two-fields">${F("seller-name", T("Your name", "اسمك"), "text", state.profile.name, "", true)}${S("seller-city", T("City", "المدينة"), cities(), state.profile.city, true)}</div><label class="check-field"><input type="checkbox" required><span>${T("The part is mine and I described it as it is.", "القطعة لي، ووصفتها مثل ما هي.")}</span></label><p id="sell-error" class="error-text" role="alert"></p><p class="form-note">${T("Demo: the request is saved on your device only.", "نموذج تجريبي: الطلب ينحفظ في جهازك فقط.")}</p></div>${stepButtons(T("Save request", "احفظ الطلب"))}</form>`;
}
function sellSummary() {
  const route = document.querySelector("[name=sale-route]:checked")?.value || "kept",
    p = Math.max(0, Number(document.querySelector("#sale-price")?.value) || 0),
    target = document.querySelector("#sell-summary");
  if (!target) return;
  const rate = { kept: 0.05, stored: 0.1, direct: 0.3 }[route],
    row = (l, v, cls = "") => `<div class="summary-row ${cls}"><span>${l}</span><strong>${v}</strong></div>`;
  target.hidden = !p;
  target.innerHTML =
    route === "direct"
      ? row(T("Estimated offer (70%)", "عرض تقديري (70%)"), SAR(p * 0.7), "total") + `<p class="form-note">${T("The final offer comes after inspection.", "العرض النهائي بعد الفحص.")}</p>`
      : row(`${T("Commission", "العمولة")} <bdi>${rate * 100}%</bdi>`, SAR(p * rate)) + row(T("You receive after the sale", "يوصلك بعد البيع"), SAR(p * (1 - rate)), "total");
}
function carSellForm() {
  const state3 = (yes) => [
    ["untested", T("Not tested", "ما انفحص")],
    ["runs", yes],
    ["damaged", T("Known damage", "فيه تلف معروف")],
  ];
  return `${steps([T("The car", "السيارة"), T("Its condition", "حالتها"), T("Inspection", "موعد الفحص")])}<form id="car-form" class="form-panel"><div data-step>${uploadField(T("All four sides, and a closer photo of the damage.", "صوّرها من الجهات الأربع، وصورة أقرب للضرر."))}<div class="two-fields">${S("car-make", T("Make", "الشركة"), brands())}${F("car-model", T("Model and year", "الموديل والسنة"), "text", "", T("Hilux 2015", "هايلكس 2015"), true)}</div>${F("car-vin", T("VIN, if you have it", "رقم الهيكل، إذا عندك"))}</div><div data-step hidden><div class="two-fields">${S("engine-state", T("Engine", "المكينة"), state3(T("It runs", "تشتغل")))}${S("gear-state", T("Gearbox", "القير"), state3(T("It works", "شغال")))}</div><div class="field"><label for="car-damage">${T("Where is the damage?", "وين الضرر؟")}</label><textarea id="car-damage" name="car-damage" required></textarea></div></div><div data-step hidden><div class="two-fields">${F("car-owner", T("Your name", "اسمك"), "text", state.profile.name, "", true)}${S("car-city", T("City", "المدينة"), cities(), state.profile.city)}</div>${F("inspection-date", T("A day that suits you", "اليوم اللي يناسبك"), "date", "", "", true)}<label class="check-field"><input type="checkbox" required><span>${T("I can show the ownership papers.", "أقدر أثبت إن السيارة لي.")}</span></label><p id="car-error" class="error-text" role="alert"></p><p class="form-note">${T("This asks for an inspection. The car enters the auction after it. Demo: saved on your device only.", "هذا طلب فحص، والسيارة تدخل المزاد بعده. نموذج تجريبي: ينحفظ في جهازك فقط.")}</p></div>${stepButtons(T("Request inspection", "اطلب الفحص"))}</form>`;
}
const planData = [
  { id: "small", price: 399, cap: 500, visits: 1 },
  { id: "medium", price: 699, cap: 3000, visits: 2 },
  { id: "large", price: 1199, cap: 10000, visits: 4 },
];
// "1 update visit per month", "2 update visits per month" and the Arabic dual and plural forms.
const visitsLabel = (n) =>
  T(
    `${n} update ${n === 1 ? "visit" : "visits"} per month`,
    n === 1 ? "زيارة تحديث واحدة في الشهر" : n === 2 ? "زيارتا تحديث في الشهر" : `${n} زيارات تحديث في الشهر`,
  );
const planName = (id) =>
  ({
    small: T("Small yard", "تشليح صغير"),
    medium: T("Medium yard", "تشليح متوسط"),
    large: T("Large yard", "تشليح كبير"),
  })[id];
function feeTable() {
  return `<div class="table-wrap" role="region" aria-label="${T("Fee schedule", "جدول الرسوم")}" tabindex="0"><table class="fee-table"><thead><tr><th>${T("Service", "الخدمة")}</th><th>${T("Who pays", "من يدفع؟")}</th><th>${T("Fee after completed sale", "الرسوم بعد إتمام البيع")}</th></tr></thead><tbody><tr><td>${T("Ordinary yard order", "طلب قطعة من تشليح")}</td><td>${T("Buyer", "المشتري")}</td><td><strong class="pct">3%</strong>${T("from 5 to 75 SAR", "من 5 إلى 75 ريال")}</td></tr><tr><td>${T("Part kept by its owner", "قطعة يحتفظ بها صاحبها")}</td><td>${T("Seller", "البائع")}</td><td><strong class="pct">5%</strong></td></tr><tr><td>${T("Part stored by RePart", "قطعة مخزنة لدى RePart")}</td><td>${T("Seller", "البائع")}</td><td><strong class="pct">10%</strong></td></tr><tr><td>${T("Damaged-car auction", "مزاد سيارة متضررة")}</td><td>${T("Winning buyer", "المشتري الفائز")}</td><td><strong class="pct">5%</strong>${T("from 500 to 2,500 SAR", "من 500 إلى 2,500 ريال")}</td></tr></tbody></table></div>`;
}
function plans() {
  return `<section class="container section-sm">${pageHead(T("A package that fits your yard", "باقة تناسب حجم تشليحك"), T("Listings and visits to match your stock.", "إعلانات وزيارات تناسب مخزونك."))}<div class="plans">${planData.map((p, i) => `<article class="plan ${i === 1 ? "featured" : ""}">${i === 1 ? `<span class="badge good">${T("More room to grow", "مساحة أكبر للنمو")}</span>` : ""}<h2>${planName(p.id)}</h2><p class="price">${SAR(p.price)} <small>${T("a month", "في الشهر")}</small></p><ul class="check-list"><li>${I("check")}<span><bdi>${N(p.cap)}</bdi> ${T("active part listings", "إعلان قطعة نشط")}</span></li><li>${I("check")}<span>${visitsLabel(p.visits)}</span></li><li>${I("check")}${T("Photos and organized part records", "صور وسجلات قطع منظمة")}</li><li>${I("check")}${T("Stock and price updates", "تحديث التوفر والأسعار")}</li></ul>${B(T("Request this package", "اطلب هذه الباقة"), "plan", (i === 1 ? "primary" : "secondary") + " wide", `data-plan="${p.id}"`)}</article>`).join("")}</div><div class="note spaced"><strong>${T("Introductory trial", "التجربة الأولى")}</strong><p>${T("Three months free for the first accepted group. Parts are added in batches.", "ثلاثة أشهر مجانية للمجموعة الأولى المقبولة. تضاف القطع على دفعات.")}</p></div><p class="spaced-sm">${T("Already listing with us?", "تعرض قطعك عندنا؟")} ${a("owner", T("Open the yard owner workspace", "افتح مساحة صاحب التشليح"), "link")}</p><section class="price-table"><div class="section-head"><h2>${T("Sale fees", "رسوم البيع")}</h2></div>${feeTable()}<p class="small muted spaced-sm">${T("One sale uses one route. The ordinary buyer fee does not stack with the 5% or 10% seller commissions.", "كل صفقة تتبع مسارًا واحدًا. لا تجمع رسوم المشتري العادية مع عمولة البائع 5% أو 10%.")}</p></section></section>`;
}
function warehouse() {
  const items = parts().filter((p) => p.route === "stored");
  return `<section class="container section-sm">${pageHead(T("Store it, then sell it", "خزنها واعرضها للبيع"), T("You pay 10% only after the sale.", "تدفع 10% بعد البيع فقط."), a("sell", T("Request storage", "اطلب التخزين"), "btn primary"))}<div class="warehouse-service"><div class="warehouse-photo">${image("engine-new", T("Car engine", "مكينة سيارة"))}</div><div><h2>${T("Space for your spare part", "مساحة لقطعتك")}</h2><div class="steps">${[T("Receive", "استلام"), T("Clean", "تنظيف"), T("Photograph", "تصوير"), T("List", "عرض")].map((v, i) => `<div class="step"><b>${i + 1}</b><h3>${v}</h3></div>`).join("")}</div><p class="muted spaced-sm">${T("Condition is recorded. Cleaning does not hide wear.", "الحالة توثق، والتنظيف لا يخفي العيوب.")}</p>${a("sell", T("See selling options", "خيارات البيع"), "link")}</div></div><div class="section-head spaced"><h2>${T("Stored parts", "قطع مخزنة")}</h2></div><div class="products">${items.map(productCard).join("")}</div></section>`;
}
// Three sample auctions. The photos and the reports describe the same damage.
const AUCTIONS = [
  {
    id: "a1", city: "Jeddah", start: 12000, hours: 0, name: () => T("Toyota Hilux 2010, front damage", "هايلكس 2010 صدمة أمامية"),
    photos: ["hilux", "hilux-front", "hilux-rear"],
    body: () => T("Hood bent, grille missing, bumper broken", "الكبوت منطعج، والشبك مفقود، والصدام مكسور"),
    lights: () => T("Left headlight in place, right side broken", "الشمعة اليسار موجودة، والجهة اليمين مكسورة"),
    useful: () => T("Doors, bed, tailgate, tail lights and wheels", "الأبواب والصندوق والباب الخلفي والاصطبات والجنوط"),
  },
  {
    id: "a2", city: "Riyadh", start: 9500, hours: 21, name: () => T("Toyota Camry 2013, rear damage", "كامري 2013 صدمة خلفية"),
    photos: ["camry", "camry-front"],
    body: () => T("Trunk folded, rear bumper pushed in", "الشنطة منطعجة، والصدام الخلفي داخل"),
    lights: () => T("Right tail light broken", "الاصطب اليمين مكسور"),
    useful: () => T("Hood, front bumper, headlights and front doors", "الكبوت والصدام الأمامي والشمعات والأبواب الأمامية"),
  },
  {
    id: "a3", city: "Madinah", start: 7000, hours: -19, name: () => T("Hyundai Elantra 2015, side damage", "النترا 2015 صدمة جانبية"),
    photos: ["elantra"],
    body: () => T("Both driver-side doors dented, window cracked, mirror broken", "البابين من جهة السائق منطعجين، والقزاز مشروخ، والمراية مكسورة"),
    lights: () => T("In place, need a check", "موجودة وتحتاج فحص"),
    useful: () => T("Hood, bumpers, lights and passenger doors", "الكبوت والصدامات والشمعات وأبواب الراكب"),
  },
];
const auctionBids = (id) => state.bids.filter((b) => (b.auction || "a1") === id);
const auctionValue = (x) => Math.max(x.start, ...auctionBids(x.id).map((b) => b.amount));
const auctionEnds = (x) => state.auctionEnd + x.hours * 3600000;
function gradeInfo() {
  openModal(
    T("Condition grades", "وش معنى الحالة؟"),
    `<dl class="grade-list">${[
      ["excellent", T("Light use. No visible damage.", "استخدام خفيف، وما فيها عيب ظاهر.")],
      ["good", T("Normal wear that does not change its shape.", "آثار استخدام عادية ما غيّرت شكلها.")],
      ["average", T("Clear wear. Read the note before you ask.", "آثار واضحة. اقرأ الملاحظة قبل ما تسأل.")],
      ["repair", T("Needs work before it goes on a car.", "تحتاج شغل قبل ما تركبها.")],
    ]
      .map(([g, d]) => `<div><dt>${badge(g)}</dt><dd>${d}</dd></div>`)
      .join("")}</dl><p class="form-note">${T("The seller sets the grade. It is not a function test.", "البائع يحدد الحالة، وهي ما تعني إن القطعة مجربة.")}</p>`,
  );
}
function auctionCard(x, level) {
  return `<article class="auction-card"><a href="#auction/${x.id}" class="auction-cover" tabindex="-1" aria-hidden="true">${image(x.photos[0], "")}</a><div class="auction-live"><span>${I("clock")}<strong data-countdown="${auctionEnds(x)}"></strong></span></div><div class="content"><${level}>${a("auction/" + x.id, x.name())}</${level}><p class="card-place">${I("pin")}${city(x.city)}</p><p class="auction-damage">${x.body()}</p><div class="auction-foot"><span><small>${T("Current bid", "وصل السوم")}</small><strong class="price">${SAR(auctionValue(x))}</strong></span>${a("auction/" + x.id, T("Bid", "زايد"), "btn dark")}</div></div></article>`;
}
function auctions(q) {
  const list = AUCTIONS.filter((x) => !q.get("city") || x.city === q.get("city"));
  return `<section class="container section-sm">${pageHead(T("Damaged-car auctions", "مزادات السيارات المصدومة"), T("Read the report, then bid.", "اقرأ التقرير، وبعدها زايد."), a("sell?mode=car", I("plus") + T("Offer a car", "اعرض سيارتك"), "btn secondary"))}<nav class="chips spaced-sm" aria-label="${T("City", "المدينة")}">${[["", T("All cities", "كل المدن")], ...cities()].map(([v, l]) => `<a class="chip" href="#auctions${v ? "?city=" + v : ""}" ${(q.get("city") || "") === v ? 'aria-current="true"' : ""}>${l}</a>`).join("")}</nav><div class="auction-grid">${list.map((x) => auctionCard(x, "h2")).join("")}</div><section class="section"><h2>${T("How bidding works", "كيف يمشي المزاد؟")}</h2><ol class="how">${[
    ["clipboard", T("Read the report", "اقرأ التقرير"), T("What is damaged, what is in place and what was not tested.", "وش المتضرر، ووش الموجود، ووش اللي ما انفحص.")],
    ["auction", T("Place your bid", "حط مزايدتك"), T("Everyone sees the same price and the same clock.", "الكل يشوف نفس السعر ونفس الوقت.")],
    ["check", T("The winner pays 5%", "الفائز يدفع 5%"), T("After the sale, from 500 to 2,500 SAR.", "بعد إتمام البيع، من 500 إلى 2,500 ريال.")],
  ]
    .map(([i, h, d]) => `<li>${I(i)}<h3>${h}</h3><p>${d}</p></li>`)
    .join("")}</ol></section></section>`;
}

function auctionDetail(x) {
  if (!x) return `<section class="container section">${empty(T("Auction not found", "المزاد غير موجود"), "", "auctions")}</section>`;
  const amount = auctionValue(x),
    bids = auctionBids(x.id);
  return `<section class="container part-page"><nav class="breadcrumbs" aria-label="${T("You are here", "مكانك")}">${a("auctions", T("Auctions", "المزادات"))}${I("chevron")}<span>${city(x.city)}</span></nav><div class="part-layout"><div class="auction-photos"><figure class="part-image auction-photo">${image(x.photos[0], x.name(), "", true)}</figure>${x.photos.length > 1 ? `<div class="photo-picks">${x.photos.map((file, i) => `<button type="button" data-action="auction-photo" data-file="${file}" aria-label="${x.name()} ${T("photo", "صورة")} ${i + 1}" aria-pressed="${i === 0}">${image(file, "")}</button>`).join("")}</div>` : ""}</div><aside class="part-title bid-panel" id="bid"><h1>${x.name()}</h1><div class="bid-status"><div><span>${T("Time left", "الوقت المتبقي")}</span><strong data-countdown="${auctionEnds(x)}"></strong></div><div><span>${T("Current bid", "المزايدة الحالية")}</span><strong class="big">${SAR(amount)}</strong></div></div><form id="bid-form" data-auction="${x.id}">${F("bid-amount", T("Your bid in riyals", "مزايدتك بالريال"), "number", amount + 250, "", true)}<div class="bid-steps">${[250, 500, 1000].map((n) => `<button type="button" class="chip" data-action="bid-step" data-amount="${amount + n}"><bdi dir="ltr">+${N(n)}</bdi></button>`).join("")}</div><div id="bid-summary"></div><label class="check-field"><input type="checkbox" required><span>${T("I read the report and accept the winner fee.", "قرأت التقرير وموافق على رسوم الفائز.")}</span></label><p id="bid-error" class="error-text" role="alert"></p><button class="btn primary big wide" type="submit">${T("Place bid", "زايد")}</button><p class="form-note">${T("Bids rise in steps of 250 SAR. For yard owners or their representatives.", "الزيادة 250 ريال أو مضاعفاتها. لأصحاب التشاليح أو من يمثلهم.")}</p></form></aside><section class="part-facts"><h2>${T("Inspection report", "تقرير الفحص")}</h2><dl class="spec-list">${[
    [T("Body", "الهيكل"), x.body()],
    [T("Lights", "الإنارة"), x.lights()],
    [T("Useful parts", "القطع المهمة"), x.useful()],
    [T("Engine", "المكينة"), T("Not run or tested", "ما تشغلت وما انفحصت")],
    [T("Gearbox", "القير"), T("Not tested", "ما انفحص")],
    [T("Inspection scope", "نطاق الفحص"), T("Visual notes only", "ملاحظات بالنظر فقط")],
  ]
    .map(([k, v]) => `<div class="spec-row"><dt>${k}</dt><dd>${v}</dd></div>`)
    .join("")}</dl>${bids.length ? `<h2 class="spaced">${T("My bids", "مزايداتي")}</h2><ul class="bid-list">${bids
    .slice()
    .reverse()
    .map((b) => `<li><strong>${SAR(b.amount)}</strong><span>${E(new Date(b.time).toLocaleString(lang === "ar" ? "ar-SA" : "en-GB", { calendar: "gregory", numberingSystem: "latn", dateStyle: "medium", timeStyle: "short" }))}</span></li>`)
    .join("")}</ul>` : ""}</section></div><div class="buy-bar"><span class="price">${SAR(amount)}</span>${B(I("auction") + T("Bid", "زايد"), "go-bid", "primary big")}</div></section>`;
}
function bidSummary() {
  const v = Number(document.querySelector("#bid-amount")?.value) || 0,
    el = document.querySelector("#bid-summary");
  if (el)
    el.innerHTML = `<div class="summary-row"><span>${T("Winner fee (5%)", "رسوم الفائز (5%)")}</span><strong>${SAR(auctionFee(v))}</strong></div><div class="summary-row total"><span>${T("Total if you win", "الإجمالي إذا فزت")}</span><strong>${SAR(v + auctionFee(v))}</strong></div>`;
}
function account(q) {
  const tab = q.get("tab") || accountTab;
  accountTab = tab;
  const menu = [
    ["orders", "chat", T("My orders", "طلباتي")],
    ["favorites", "heart", T("Saved", "المحفوظة")],
    ["requests", "clipboard", T("Sell requests", "طلبات البيع")],
    ["inventory", "box", T("My listings", "إعلاناتي")],
    ["workshop", "tool", T("Workshop", "الورشة")],
    ["profile", "user", T("My details", "بياناتي")],
  ];
  return `<section class="container section-sm">${pageHead(state.profile.name ? T("Hello, ", "هلا ") + E(state.profile.name) : T("My account", "حسابي"))}<div class="account-layout"><nav class="account-sidebar" aria-label="${T("My account", "حسابي")}">${menu.map(([r, i, l]) => `<a href="#account?tab=${r}" class="${tab === r ? "active" : ""}" ${tab === r ? 'aria-current="page"' : ""}>${I(i)}<span>${l}</span></a>`).join("")}</nav><div class="account-body">${accountContent(tab)}</div></div></section>`;
}
function orderRow(o, staff = false) {
  const p = part(o.partId),
    f = fee(o.price, o.route);
  return `<article class="dashboard-row">${p ? image(p.image, title(p)) : I("box")}<div class="info"><h3>${E(p ? title(p) : o.name)}</h3><p><bdi>${E(o.id)}</bdi></p><p>${SAR(o.price)} ${o.offer ? T("your offer", "سعرك المقترح") : ""}</p><p>${statusLabel(o.status)}</p></div><span class="badge ${o.status === "completed" ? "excellent" : "neutral"}">${o.status === "completed" ? T("Sale fee: ", "رسوم البيع: ") + N(f.buyer || f.seller) : T("No sale fee yet", "لا رسوم بيع بعد")}</span>${staff && o.status !== "completed" && o.status !== "cancelled" ? B(T("Advance demo status", "تحديث حالة التجربة"), "advance-order", "secondary small", `data-id="${o.id}"`) : !staff && o.status === "requested" ? B(T("Cancel request", "إلغاء الطلب"), "cancel-order", "quiet small", `data-id="${o.id}"`) : ""}</article>`;
}
function accountContent(tab) {
  if (tab === "favorites") {
    const list = state.favorites.map(part).filter(Boolean);
    return `<h2 class="spaced-sm">${T("Saved for later", "حافظها لوقت ثاني")}</h2><div class="products spaced">${list.length ? list.map(productCard).join("") : empty(T("Your saved list is empty", "ما حفظت قطع حتى الآن"), T("Tap the heart on any listing.", "اضغط القلب في أي إعلان يعجبك."))}</div>`;
  }
  if (tab === "requests")
    return `<h2>${T("Your sell and inspection requests", "طلبات البيع والفحص")}</h2><div class="spaced">${
      state.requests.length
        ? state.requests
            .slice()
            .reverse()
            .map((r) => requestRow(r))
            .join("")
        : empty(
            T("No requests yet", "ما عندك طلبات"),
            T("Choose a selling option to try it.", "اختار طريقة بيع عشان تجربها."),
            "sell",
          )
    }</div>`;
  if (tab === "inventory") {
    const list = parts().filter((p) => state.listings.some((l) => l.id === p.id));
    return `<div class="section-head"><h2>${T("My listings", "إعلاناتي")}</h2>${a("sell", T("Sell another part", "بيع قطعة ثانية"), "link")}</div>${list.length ? `<div class="products">${list.map(productCard).join("")}</div>` : `<div class="note neutral">${T("Sale requests need a staff review before they become listings. The staff workspace lets you add a sample listing.", "طلبات البيع تحتاج مراجعة موظف قبل تتحول لإعلانات. مساحة الموظف تتيح إضافة إعلان تجريبي.")}</div>`}<div class="section-head spaced"><h2>${T("Subscription requests", "طلبات الاشتراك")}</h2></div>${state.plans.length ? state.plans.map((r) => `<div class="dashboard-row"><div class="info"><h3>${E(r.yard)}</h3><p>${planName(r.plan)} / ${SAR(planData.find((p) => p.id === r.plan).price)} ${T("per month after trial", "شهريًا بعد التجربة")}</p></div><span class="badge neutral">${T("Pending confirmation", "بانتظار التأكيد")}</span></div>`).join("") : a("plans", T("Explore yard packages", "شوف باقات التشاليح"), "btn secondary")}`;
  }
  if (tab === "profile")
    return `<form id="profile-form" class="form-panel"><h2>${T("My profile", "بياناتي")}</h2>${F("profile-name", T("Display name", "اسم العرض"), "text", state.profile.name, "", true)}${S("profile-city", T("City", "المدينة"), cities(), state.profile.city)}${S(
      "profile-role",
      T("Account type", "نوع الحساب"),
      [
        ["buyer", T("Buyer", "مشتري")],
        ["seller", T("Seller", "بائع")],
        ["workshop", T("Workshop", "ورشة")],
        ["yard", T("Yard owner", "صاحب تشليح")],
      ],
      state.profile.role || "buyer",
    )}<button type="submit" class="btn primary">${T("Save profile", "حفظ البيانات")}</button></form><div class="spaced">${B(I("refresh") + T("Reset saved data", "مسح البيانات المحفوظة"), "reset", "quiet")}</div>`;
  if (tab === "workshop")
    return `<h2>${T("Find a part for your customer", "دور قطعة لعميلك")}</h2><p class="muted spaced-sm">${T("Search the catalogue or send a sample parts request.", "ابحث في الكتالوج أو أرسل طلب قطعة تجريبيًا.")}</p><form id="workshop-form" class="form-panel spaced">${F("workshop-name", T("Workshop name", "اسم الورشة"), "text", "", "", true)}${F("workshop-car", T("Customer car and year", "سيارة العميل وسنتها"), "text", "", "", true)}${F("workshop-part", T("Part or OEM number", "القطعة أو رقمها"), "text", "", "", true)}${S("workshop-city", T("City", "المدينة"), cities())}<button type="submit" class="btn primary">${T("Save request", "حفظ طلب القطعة")}</button></form>${state.support
      .filter((s) => s.type === "workshop")
      .map(
        (s) =>
          `<div class="dashboard-row"><div class="info"><h3>${E(s.subject)}</h3><p>${E(s.message)}</p></div><span class="badge neutral">${T("Saved", "محفوظ")}</span></div>`,
      )
      .join("")}`;
  return `<div class="stats"><div class="stat"><span>${T("Your requests", "طلباتك")}</span><strong>${state.orders.length}</strong></div><div class="stat"><span>${T("Completed", "مكتملة")}</span><strong>${state.orders.filter((o) => o.status === "completed").length}</strong></div><div class="stat"><span>${T("Saved parts", "قطع محفوظة")}</span><strong>${state.favorites.length}</strong></div></div><h2>${T("Orders and stock checks", "الطلبات وتأكيد التوفر")}</h2><div class="spaced">${
    state.orders.length
      ? state.orders
          .slice()
          .reverse()
          .map((o) => orderRow(o))
          .join("")
      : empty(
          T("Your next part starts here", "قطعتك الجاية تبدأ هنا"),
          T("Request stock confirmation from a part page.", "اطلب تأكيد التوفر من صفحة القطعة."),
        )
  }</div>${state.bids.length ? `<div class="note spaced">${T("Your latest auction bid", "آخر مزايدة لك")}: ${SAR(state.bids.at(-1).amount)} ${a("auction/" + (state.bids.at(-1).auction || "a1"), T("View auction", "شوف المزاد"), "link")}</div>` : ""}`;
}
function staff() {
  const tab = current().q.get("tab") || staffTab;
  staffTab = tab;
  return `<section class="container section-sm">${pageHead(T("Field and operations workspace", "مساحة الموظف والعمليات"), T("Visits, stock and requests.", "الزيارات والمخزون والطلبات."), B(I("plus") + T("Add part", "إضافة قطعة"), "add-part", "primary"))}<div class="tabs">${[
    ["visits", T("Visit route", "مسار الزيارات")],
    ["intake", T("Sell requests", "طلبات البيع")],
    ["stock", T("Stock records", "سجلات المخزون")],
    ["orders", T("Order updates", "تحديث الطلبات")],
    ["warehouse", T("Warehouse handling", "تجهيز المستودع")],
  ]
    .map(([r, l]) => a("staff?tab=" + r, l, "tab " + (tab === r ? "active" : "")))
    .join("")}</div>${staffContent(tab)}</section>`;
}
function staffContent(tab) {
  if (tab === "intake")
    return `<h2>${T("Review sell and inspection requests", "مراجعة طلبات البيع والفحص")}</h2><div class="spaced">${
      state.requests.length
        ? state.requests
            .slice()
            .reverse()
            .map((r) => requestRow(r, true))
            .join("")
        : empty(
            T("No sell requests yet", "ما فيه طلبات بيع حتى الآن"),
            T("Try a part or car request from Sell a part.", "جرب طلب بيع قطعة أو سيارة من صفحة بع قطعتك."),
            "sell",
          )
    }</div>`;
  if (tab === "stock")
    return `<div class="stats"><div class="stat"><span>${T("Sample active listings", "إعلانات نشطة بالنموذج")}</span><strong>${parts().filter((p) => p.available !== false).length}</strong></div><div class="stat"><span>${T("Small package limit", "حد الباقة الصغيرة")}</span><strong>500</strong></div><div class="stat"><span>${T("Stock updates made", "تحديثات مسجلة")}</span><strong>${Object.keys(state.updates).length}</strong></div></div><div class="table-wrap" role="region" aria-label="${T("Stock records", "سجلات المخزون")}" tabindex="0"><table class="wide-table"><thead><tr><th>${T("Part", "القطعة")}</th><th>${T("Number", "الرقم")}</th><th>${T("Price", "السعر")}</th><th>${T("Stock", "التوفر")}</th><th>${T("Action", "الإجراء")}</th></tr></thead><tbody>${parts()
      .map(
        (p) =>
          `<tr><td>${E(title(p))}</td><td><bdi>${E(p.oem)}</bdi></td><td>${SAR(p.price)}</td><td>${p.available === false ? T("Unavailable", "غير متوفرة") : T("Listed", "معروضة")}</td><td>${B(T("Update", "تحديث"), "edit-stock", "secondary small", `data-id="${p.id}"`)}</td></tr>`,
      )
      .join("")}</tbody></table></div>`;
  if (tab === "orders")
    return state.orders.length
      ? state.orders
          .slice()
          .reverse()
          .map((o) => orderRow(o, true))
          .join("")
      : empty(
          T("No orders yet", "ما فيه طلبات"),
          T(
            "Create a stock-check request from a part page, then return here.",
            "اطلب تأكيد توفر من صفحة قطعة، وبعدها ارجع هنا.",
          ),
        );
  if (tab === "warehouse")
    return `<h2>${T("Sample preparation queue", "قائمة تجهيز تجريبية")}</h2><p class="muted spaced-sm">${T("Record each handling step without changing the stated condition.", "سجل خطوات التجهيز بدون تغيير وصف حالة القطعة.")}</p><div class="inventory-grid spaced">${parts()
      .filter((p) => p.route === "stored")
      .map((p) => {
        const stage = state.updates[p.id]?.warehouseStage || 0;
        return `<article class="inventory-item"><h3>${E(title(p))}</h3><p class="small muted">${E(p.yard)}</p><div class="progress">${[0, 1, 2, 3].map((i) => `<span class="${i <= stage ? "done" : ""}"></span>`).join("")}</div><p>${[T("Received", "مستلمة"), T("Cleaned", "منظفة"), T("Photographed", "مُصورة"), T("Listed", "معروضة")][stage]}</p>${stage < 3 ? B(T("Record next step", "سجل الخطوة التالية"), "warehouse-step", "secondary small", `data-id="${p.id}"`) : '<span class="badge excellent">' + T("Ready", "جاهزة") + "</span>"}</article>`;
      })
      .join("")}</div>`;
  return `<div class="stats"><div class="stat"><span>${T("Yards on the route", "تشاليح على المسار")}</span><strong>5</strong></div><div class="stat"><span>${T("Completed visits", "زيارات منجزة")}</span><strong>${state.visits.length}</strong></div><div class="stat"><span>${T("City", "المدينة")}</span><strong style="font-size:24px">${city("Jeddah")}</strong></div></div><div class="route-list">${[1, 2, 3, 4, 5]
    .map((n, i) => {
      const done = state.visits.includes(n);
      return `<article class="visit"><div class="top"><h3>${T("Yard", "تشليح")} ${String(n).padStart(2, "0")}</h3><span class="badge ${done ? "excellent" : "neutral"}">${done ? T("Done", "منجزة") : T("Planned", "مخططة")}</span></div><p>${T("Jeddah route. Check sold parts, new stock and listed prices.", "مسار جدة. تحديث القطع المباعة والجديدة والأسعار المعروضة.")}</p>${B(done ? T("Visit recorded", "الزيارة مسجلة") : T("Complete demo visit", "إنهاء زيارة تجريبية"), "visit", "secondary small", `data-visit="${n}" ${done ? "disabled" : ""}`)}</article>`;
    })
    .join(
      "",
    )}</div><div class="note">${T("Visit records and yard names here are examples. The package includes 1, 2 or 4 update visits per month.", "أسماء التشاليح والزيارات هنا أمثلة. الباقة تشمل زيارة أو زيارتين أو أربع زيارات تحديث شهريًا.")}</div>`;
}

// ---- Yard owner workspace: what a yard sees about its own stock and the buyers asking for it ----
const ownerOrders = (y) =>
  state.orders.filter((o) => {
    const p = part(o.partId);
    return p && p.yard === y.id;
  });
function owner(q) {
  const y = yards.find((y) => y.id === (q.get("yard") || ownerYard)) || yards[0];
  ownerYard = y.id;
  const tab = q.get("tab") || ownerTab;
  ownerTab = tab;
  const tabs = [
    ["overview", T("Overview", "نظرة عامة")],
    ["requests", T("Buyer requests", "طلبات المشترين")],
    ["parts", T("My parts", "قطعي")],
  ];
  const switcher = `<div class="field owner-switch"><label for="owner-yard">${T("Yard", "التشليح")}</label><select id="owner-yard" name="owner-yard">${yards.map((x) => `<option value="${x.id}" ${x.id === y.id ? "selected" : ""}>${yardName(x)}</option>`).join("")}</select></div>`;
  return `<section class="container section-sm">${pageHead(T("Yard owner workspace", "مساحة صاحب التشليح"), T("Your stock, your prices and the buyers asking for them.", "مخزونك وأسعارك والمشترون الذين يسألون عنها."))}<div class="owner-bar">${switcher}<div class="tabs owner-tabs">${tabs.map(([r, l]) => a(`owner?tab=${r}&yard=${y.id}`, l, "tab " + (tab === r ? "active" : ""))).join("")}</div></div>${ownerContent(y, tab)}</section>`;
}
function ownerContent(y, tab) {
  const mine = parts().filter((p) => p.yard === y.id && p.route === "yard"),
    live = mine.filter((p) => p.available !== false),
    orders = ownerOrders(y),
    waiting = orders.filter((o) => o.status === "requested");
  if (tab === "requests")
    return orders.length
      ? `<div class="spaced">${orders
          .slice()
          .reverse()
          .map((o) => ownerOrderRow(o))
          .join("")}</div>`
      : `<div class="empty">${I("box")}<h3>${T("No buyer requests yet", "ما فيه طلبات من المشترين")}</h3><p>${T("When a buyer asks to confirm one of your parts, the request appears here. Open one of your parts and press Contact the seller to see how it looks.", "إذا طلب مشترٍ تأكيد توفر إحدى قطعك يظهر الطلب هنا. افتح إحدى قطعك واضغط «تواصل مع البائع» وتشوف الشكل.")}</p>${mine[0] ? a("part/" + mine[0].id, T("Open a part", "افتح قطعة"), "btn secondary") : ""}</div>`;
  if (tab === "parts")
    return `<div class="section-head"><h2>${T("Parts listed under your yard", "القطع المعروضة باسم تشليحك")}</h2></div><div class="table-wrap" role="region" aria-label="${T("My parts", "قطعي")}" tabindex="0"><table class="wide-table"><thead><tr><th>${T("Part", "القطعة")}</th><th>${T("Number", "الرقم")}</th><th>${T("Price", "السعر")}</th><th>${T("Stock", "التوفر")}</th><th>${T("Action", "الإجراء")}</th></tr></thead><tbody>${mine
      .map(
        (p) =>
          `<tr><td>${E(title(p))}</td><td><bdi>${E(p.oem)}</bdi></td><td>${SAR(p.price)}</td><td>${p.available === false ? T("Unavailable", "غير متوفرة") : T("Listed", "معروضة")}</td><td>${B(T("Update", "تحديث"), "edit-stock", "secondary small", `data-id="${p.id}"`)}</td></tr>`,
      )
      .join("")}</tbody></table></div>`;
  const sold = orders.filter((o) => o.status === "completed").reduce((n, o) => n + o.price, 0);
  return `<div class="stats"><div class="stat"><span>${T("Parts on sale", "قطع معروضة")}</span><strong>${N(live.length)}</strong></div><div class="stat"><span>${T("Requests waiting", "طلبات بانتظارك")}</span><strong>${N(waiting.length)}</strong></div><div class="stat"><span>${T("Sold through RePart", "مباع عبر RePart")}</span><strong>${SAR(sold)}</strong></div></div><div class="owner-steps">${[
    [T("A buyer asks", "المشتري يسأل"), T("They pick a part and ask you to confirm it is still on the shelf.", "يختار قطعة ويطلب منك تأكيد أنها لا تزال موجودة.")],
    [T("You confirm", "تؤكد أنت"), T("Press Confirm stock. If it has gone, mark it unavailable.", "اضغط تأكيد التوفر. وإذا انباعت علّمها غير متوفرة.")],
    [T("They collect", "يستلمها"), T("Mark it ready, then complete it when it leaves your yard.", "علّمها جاهزة، وأنهِها عند خروجها من تشليحك.")],
  ]
    .map(([h, d], i) => `<article class="owner-step"><span class="owner-num"><bdi>${i + 1}</bdi></span><h3>${h}</h3><p>${d}</p></article>`)
    .join("")}</div><div class="note">${T("This workspace saves everything on your device only. No messages are sent to buyers.", "هذه المساحة تحفظ كل شيء في جهازك فقط. لا ترسل رسائل للمشترين.")}</div>`;
}
function ownerOrderRow(o) {
  const p = part(o.partId),
    open = !["completed", "cancelled"].includes(o.status),
    next = { requested: T("Confirm stock", "أكد التوفر"), confirmed: T("Mark ready", "علّمها جاهزة"), ready: T("Complete sale", "أنهِ البيع") }[o.status];
  return `<article class="dashboard-row">${p ? image(p.image, title(p)) : I("box")}<div class="info"><h3>${E(p ? title(p) : o.name)}</h3><p>${o.customer ? E(o.customer) + T(", ", "، ") : ""}${city(o.city)}</p><p><bdi>${E(o.id)}</bdi></p><p>${SAR(o.price)} ${o.offer ? T("offered price", "سعر مقترح") : ""}</p><p>${statusLabel(o.status)}</p></div>${open ? `<div class="row-actions">${B(next, "advance-order", "primary small", `data-id="${o.id}"`)}${o.status === "requested" ? B(T("Not available", "غير متوفرة"), "owner-decline", "quiet small", `data-id="${o.id}"`) : ""}</div>` : ""}</article>`;
}
const faqItems = () => [
  [
    T("How do I find the right part?", "كيف ألقى القطعة المناسبة؟"),
    T("Choose your car, or search the part name. Match the part number with your old part before you buy.", "حدد سيارتك أو ابحث باسم القطعة. وقبل ما تشتري طابق رقمها مع رقم قطعتك القديمة."),
  ],
  [
    T("What does the condition grade mean?", "وش معنى حالة القطعة؟"),
    T("The seller sums up the wear in one word. Read the note for faults and for what was not tested.", "البائع يلخص حالتها بكلمة. اقرأ الملاحظة عشان تعرف العيوب واللي ما انفحص."),
  ],
  [
    T("How can I sell?", "كيف أبيع؟"),
    T("Keep the part with you for a 5% fee, or store it with RePart for 10%, both after the sale. You can also ask for a buying offer.", "خلها عندك بعمولة 5%، أو خزنها عند RePart بعمولة 10%، وكلها بعد البيع. وتقدر تطلب عرض شراء."),
  ],
  [
    T("Why did the VIN search fail?", "ليش ما انقرأ رقم الهيكل؟"),
    T("Check the 17 characters and your connection. Some cars sold in the Gulf have limited data at the source. Choose your car by hand instead.", "راجع الخانات السبعة عشر والاتصال. بعض سيارات الخليج بياناتها قليلة عند المصدر، فاختار سيارتك يدوي."),
  ],
];
function help() {
  return `<section class="container section-sm narrow">${pageHead(T("Help", "المساعدة"))}${faqItems().map(faqRow).join("")}<form id="support-form" class="form-panel spaced"><h2>${T("Contact us", "تواصل معنا")}</h2>${F("support-name", T("Name", "الاسم"), "text", state.profile.name, "", true)}${F("support-subject", T("Subject", "الموضوع"), "text", "", "", true)}<div class="field"><label for="support-message">${T("Message", "الرسالة")}</label><textarea id="support-message" name="support-message" required></textarea></div><button class="btn primary" type="submit">${T("Save message", "حفظ الرسالة")}</button></form></section>`;
}
function terms() {
  return `<section class="container section-sm"><div class="text-page">${pageHead(T("Terms & fees", "الشروط والرسوم"))}<section><h2>${T("Sale fees", "رسوم البيع")}</h2>${feeTable()}<p class="small muted spaced-sm">${T("One sale follows one fee route. No extra ordinary buyer fee on seller-kept or stored parts.", "كل صفقة تتبع مسارًا واحدًا. لا تضاف رسوم المشتري العادية إلى القطع لدى المالك أو المخزنة.")}</p></section><section><h2>${T("Before purchase", "قبل الشراء")}</h2><ul><li>${T("Match the part number, connectors and exact vehicle details.", "طابق رقم القطعة والتوصيلات وبيانات السيارة.")}</li><li>${T("Read inspection scope and any untested items.", "راجع نطاق الفحص وما لم يختبر.")}</li><li>${T("Confirm stock, return terms, delivery and applicable tax with the final quote.", "تأكد من التوفر والإرجاع والتوصيل وأي ضريبة في العرض النهائي.")}</li></ul></section><section><h2>${T("Direct buying", "الشراء المباشر")}</h2><p>${T("An estimate at 70% of expected resale needs inspection and approval. It is not a binding offer.", "التقدير البالغ 70% من سعر البيع المتوقع يحتاج فحصًا وموافقة. ليس عرضًا ملزمًا.")}</p></section><section><h2>${T("Data & privacy", "البيانات والخصوصية")}</h2><p>${T("This presentation version saves account actions on your device. It does not process payments or send messages. VIN lookup sends the entered VIN to the public NHTSA service. Catalogue references, prices and ratings are illustrative.", "نسخة العرض تحفظ عمليات الحساب في جهازك. لا تنفذ دفعات أو ترسل رسائل. بحث VIN يرسل الرقم المدخل إلى خدمة NHTSA العامة. أرقام الكتالوج والأسعار والتقييمات استعراضية.")}</p></section><section><h2>${T("Fee calculator", "حاسبة الرسوم")}</h2><form id="fee-form"><div class="two-fields">${F("calc-price", T("Sale price (SAR)", "سعر البيع بالريال"), "number", 600)}${S(
    "calc-route",
    T("Sale route", "المسار"),
    [
      ["yard", routeLabel("yard")],
      ["kept", routeLabel("kept")],
      ["stored", routeLabel("stored")],
      ["auction", T("Car auction", "مزاد سيارة")],
      ["owned", routeLabel("owned")],
    ],
  )}</div><div id="fee-result" class="note"></div></form></section></div></section>`;
}
function about() {
  return `<section class="container section-sm"><div class="text-page">${pageHead(T("About RePart", "عن RePart"))}<p>${T("A clearer way to browse used car parts. Compare the part number, condition, price and seller before making the trip.", "طريقة أوضح لتصفح قطع الغيار المستعملة. قارن رقم القطعة والحالة والسعر والبائع قبل المشوار.")}</p><section><h2>${T("The idea", "الفكرة")}</h2><p>${T("Someone needs an AC connector for a 2009 Ford Expedition. After several searches they go back to the seller with the high price, because nothing else was clear enough to trust. The search should start with a part people can see and compare.", "شخص يحتاج فيش مكيف لفورد إكسبدشن 2009. بعد عدة محاولات بحث يرجع للبائع صاحب السعر المرتفع، لأن غيره ما كان واضحًا بما يكفي ليثق فيه. البحث يجب أن يبدأ بقطعة يقدر الشخص يشوفها ويقارنها.")}</p></section><section><h2>${T("Catalogue information", "بيانات الكتالوج")}</h2><p>${T("This public presentation version uses illustrative listings, internal RP references, prices and yard ratings. Yard names and ratings are examples, not verified business endorsements. Photographs show the type of part. Exact identity, compatibility and condition need a seller record.", "نسخة العرض تستخدم إعلانات وأسعارًا وتقييمات استعراضية، وأرقام RP داخلية. أسماء التشاليح وتقييماتها أمثلة وليست توثيقًا لمنشآت فعلية. الصور توضح نوع القطعة. هوية القطعة وتوافقها وحالتها تحتاج سجل البائع.")}</p><p>${T("VIN lookup uses NHTSA vehicle data when available. It identifies a vehicle, not a parts catalogue match.", "البحث برقم الهيكل يستخدم بيانات NHTSA عند توفرها. يحدد السيارة، ولا يؤكد توافق القطع معها.")}</p><p><a class="link" href="image-sources.html">${T("Image sources", "مصادر الصور")}</a></p></section></div></section>`;
}
function feeResult() {
  const p = Math.max(0, Number(document.querySelector("#calc-price")?.value) || 0),
    r = document.querySelector("#calc-route")?.value || "yard",
    el = document.querySelector("#fee-result");
  if (!el) return;
  if (!(p > 0)) {
    el.textContent = T("Enter a price above zero.", "أدخل سعرًا أكبر من صفر.");
    return;
  }
  if (r === "auction") {
    el.innerHTML = `${T("Winning buyer fee", "رسوم المشتري الفائز")}: <strong>${SAR(auctionFee(p))}</strong><br>${T("Total after completed sale, before tax/delivery", "الإجمالي بعد البيع وقبل الضريبة والتوصيل")}: <strong>${SAR(p + auctionFee(p))}</strong>`;
    return;
  }
  const f = fee(p, r);
  el.innerHTML = `${T("Buyer fee", "رسوم المشتري")}: <strong>${SAR(f.buyer)}</strong><br>${T("Seller commission", "عمولة البائع")}: <strong>${SAR(f.seller)}</strong><br>${T("Buyer total before tax/delivery", "إجمالي المشتري قبل الضريبة والتوصيل")}: <strong>${SAR(f.total)}</strong><br>${T("Seller receives", "صافي المبلغ للبائع")}: <strong>${SAR(f.net)}</strong>`;
}
function uid(prefix) {
  return (
    prefix +
    "-" +
    Date.now().toString(36).toUpperCase() +
    "-" +
    Math.random().toString(36).slice(2, 5).toUpperCase()
  );
}
function bindUpload() {
  const el = document.querySelector("input[type=file]");
  if (!el) return;
  activeUploads = [];
  el.addEventListener("change", async () => {
    const files = [...el.files];
    activeUploads = [];
    const out = document.querySelector("#upload-preview");
    out.innerHTML = "";
    if (
      files.length > 3 ||
      files.some((f) => f.size > 1048576 || !["image/jpeg", "image/png", "image/webp"].includes(f.type))
    ) {
      el.value = "";
      toast(
        T(
          "Choose up to 3 JPG, PNG or WebP images, each under 1 MB.",
          "اختار حتى 3 صور JPG أو PNG أو WebP، كل صورة أقل من 1 ميجابايت.",
        ),
      );
      return;
    }
    try {
      activeUploads = await Promise.all(
        files.map(
          (file) =>
            new Promise((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(r.result);
              r.onerror = reject;
              r.readAsDataURL(file);
            }),
        ),
      );
      out.innerHTML = activeUploads
        .map((src, i) => `<img src="${src}" alt="${T("Your uploaded photo", "صورتك المرفوعة")} ${i + 1}">`)
        .join("");
    } catch {
      toast(T("Could not read the image. Try another file.", "ما قدرنا نقرأ الصورة. جرب ملفًا ثانيًا."));
    }
  });
}
function success(heading, msg, route = "account?tab=requests") {
  openModal(
    heading,
    `<div class="success-mark">${I("check")}</div><p>${msg}</p><div class="modal-actions">${a(route, T("View my records", "شوف سجلاتي"), "btn primary")}${B(T("Close", "إغلاق"), "close", "quiet")}</div>`,
  );
}
function reservePart(id) {
  const p = part(id);
  if (!p || p.available === false) return toast(T("This part is unavailable.", "القطعة غير متوفرة."));
  if (state.orders.some((o) => o.partId === id && !["cancelled", "completed"].includes(o.status)))
    return toast(T("You already have an open request for this part.", "عندك طلب مفتوح لهذه القطعة."));
  openModal(
    T("Contact the seller", "تواصل مع البائع"),
    `<div class="contact-part">${image(p.image, "")}<div><strong>${E(title(p))}</strong><p>${sellerName(p)}</p><p class="price">${SAR(p.price)}</p></div></div><form id="reserve-form"><fieldset class="pick-list"><legend>${T("What do you want to say?", "وش تبي تقول له؟")}</legend>${[
      ["buy", T("Is it available? I want it", "متوفرة؟ أبيها")],
      ["offer", T("I have another price", "عندي سعر ثاني")],
    ]
      .map(([v, l], i) => `<label class="pick"><input type="radio" name="kind" value="${v}" ${i ? "" : "checked"}><span>${l}</span></label>`)
      .join("")}</fieldset><div class="field offer-field" hidden><label for="offer-price">${T("Your price in riyals", "سعرك بالريال")}</label><input class="input" id="offer-price" name="offer-price" type="number" inputmode="numeric" min="1" max="${p.price}" step="1"></div><div class="two-fields">${F("reserve-name", T("Your name", "اسمك"), "text", state.profile.name, "", true)}${S("reserve-city", T("Your city", "مدينتك"), cities(), state.profile.city)}</div><button type="submit" class="btn primary wide">${T("Send", "إرسال")}</button><p class="form-note">${T("Demo: the request is saved on your device only.", "نموذج تجريبي: الطلب ينحفظ في جهازك فقط.")}</p></form>`,
    (data) => {
      const offer = data.get("kind") === "offer" ? Number(data.get("offer-price")) : 0;
      state.orders.push({
        id: uid("RP"),
        partId: id,
        name: title(p),
        customer: String(data.get("reserve-name")).trim(),
        city: data.get("reserve-city"),
        price: offer || p.price,
        offer: Boolean(offer),
        route: p.route,
        status: "requested",
        createdAt: new Date().toISOString(),
      });
      if (save())
        success(
          T("Request saved", "تم حفظ الطلب"),
          T("Follow the reply in My orders.", "تابع الرد من طلباتي."),
          "account?tab=orders",
        );
    },
  );
  const box = document.querySelector(".offer-field"),
    input = box.querySelector("input");
  document.querySelectorAll('#reserve-form [name="kind"]').forEach((el) =>
    el.addEventListener("change", () => {
      box.hidden = el.value !== "offer";
      input.required = !box.hidden;
      if (!box.hidden) input.focus();
    }),
  );
}
function fitment(id) {
  const p = part(id);
  if (!p) return;
  openModal(
    T("Compare your car details", "طابق بيانات سيارتك"),
    `<p class="muted">${T("Compare your car with the listed vehicle details.", "قارن سيارتك بالبيانات المدرجة للقطعة.")}</p><form id="fit-form"><div class="two-fields">${S("fit-make", T("Car make", "شركة السيارة"), brands(), p.make)}${F("fit-model", T("Model", "الموديل"), "text", p.model, "", true)}</div><div class="two-fields">${F("fit-year", T("Year", "السنة"), "number", p.years[0], "", true)}${F("fit-engine", T("Engine", "المحرك"), "text", p.engine, "", true)}</div>${F("fit-oem", T("Part number on your old part", "رقم قطعتك القديمة"), "text", "", p.oem)}<button class="btn primary" type="submit">${T("Compare details", "مطابقة البيانات")}</button><div id="fit-result" class="spaced" role="status"></div></form>`,
    (data) => {
      const norm = (s) =>
        String(s)
          .toLowerCase()
          .replace(/[\s\-_.]/g, "");
      const year = Number(data.get("fit-year")),
        number = data.get("fit-oem");
      const match =
        data.get("fit-make") === p.make &&
        norm(data.get("fit-model")) === norm(p.model) &&
        year >= p.years[0] &&
        year <= p.years[1] &&
        norm(data.get("fit-engine")) === norm(p.engine) &&
        (!number || norm(number) === norm(p.oem));
      document.querySelector("#fit-result").innerHTML =
        `<div class="note ${match ? "" : "neutral"}"><strong>${match ? T("The listed details match. Confirm the exact part before purchase.", "البيانات المدرجة متطابقة. أكد القطعة قبل الشراء.") : T("Some details do not match.", "بعض البيانات غير متطابقة.")}</strong><p>${match ? T("Match the exact number and connectors.", "طابق الرقم والتوصيلات.") : T("Check the part number, engine and model year. Ask for a staff review before choosing.", "راجع رقم القطعة والمحرك والسنة. اطلب مراجعة الموظف قبل الاختيار.")}</p></div>`;
    },
  );
}
function planRequest(id) {
  const p = planData.find((x) => x.id === id);
  if (!p) return;
  openModal(
    planName(id),
    `<p>${SAR(p.price)} / ${T("month after the proposed trial", "شهر بعد التجربة المقترحة")}${T(",", "،")} ${N(p.cap)} ${T("active listings", "إعلان نشط")}</p><form id="plan-form">${F("plan-owner", T("Contact name", "اسم المسؤول"), "text", state.profile.name, "", true)}${F("plan-yard", T("Yard name", "اسم التشليح"), "text", "", "", true)}${S("plan-city", T("City", "المدينة"), cities(), state.profile.city)}<label class="check-field"><input type="checkbox" required><span>${T("I understand acceptance and visit dates need confirmation. No payment is taken here.", "أفهم أن القبول ومواعيد الزيارات تحتاج تأكيدًا. لا تدفع مبالغ هنا.")}</span></label><button class="btn primary wide" type="submit">${T("Save package request", "حفظ طلب الباقة")}</button></form>`,
    (data) => {
      state.plans.push({
        id: uid("PLAN"),
        plan: id,
        yard: String(data.get("plan-yard")).trim(),
        owner: data.get("plan-owner"),
        city: data.get("plan-city"),
        status: "pending",
      });
      if (save())
        success(
          T("Package request saved", "حفظنا طلب الباقة"),
          T(
            "The package is pending confirmation in your local records.",
            "الطلب بانتظار التأكيد في سجلاتك المحلية.",
          ),
          "account?tab=inventory",
        );
    },
  );
}
function editStock(id) {
  const p = part(id);
  if (!p) return;
  openModal(
    T("Update part record", "تحديث سجل القطعة"),
    `<p>${E(title(p))} / <bdi>${E(p.oem)}</bdi></p><form id="stock-form"><div class="two-fields">${F("stock-price", T("Listed price (SAR)", "السعر المعروض بالريال"), "number", p.price, "", true)}${S(
      "stock-grade",
      T("Condition", "الحالة"),
      ["excellent", "good", "average", "repair"].map((x) => [x, gradeLabel(x)]),
      p.grade,
    )}</div>${S(
      "stock-available",
      T("Stock", "التوفر"),
      [
        ["yes", T("Available", "متوفرة")],
        ["no", T("Unavailable", "غير متوفرة")],
      ],
      p.available === false ? "no" : "yes",
    )}<div class="field"><label for="stock-note">${T("Inspection notes and untested items", "ملاحظات الفحص والأشياء غير المختبرة")}</label><textarea id="stock-note" name="stock-note" required>${E(lang === "ar" ? p.noteAr : p.noteEn)}</textarea></div><p class="form-note">${T("This records a demo update. Do not describe a functional test unless it was done.", "هذا تحديث تجريبي. لا تذكر فحص تشغيل لم يحدث.")}</p><button class="btn primary" type="submit">${T("Save update", "حفظ التحديث")}</button></form>`,
    (data) => {
      const price = Number(data.get("stock-price"));
      if (!(price > 0)) return toast(T("Enter a price above zero.", "أدخل سعرًا أكبر من صفر."));
      const note = String(data.get("stock-note")).trim();
      state.updates[id] = {
        ...state.updates[id],
        price,
        grade: data.get("stock-grade"),
        available: data.get("stock-available") === "yes",
        checkedAt: today(),
        [lang === "ar" ? "noteAr" : "noteEn"]: note,
      };
      if (save()) {
        closeModal();
        render(false);
        toast(T("Demo stock record updated.", "تم تحديث سجل المخزون التجريبي."));
      }
    },
  );
}
function addPart(request = null) {
  activeUploads = [];
  openModal(
    T("Add a sample listing", "إضافة إعلان تجريبي"),
    `<form id="add-form"><div class="two-fields">${F("add-en", T("English part name", "اسم القطعة بالإنجليزي"), "text", "", "", true)}${F("add-ar", T("Arabic part name", "اسم القطعة بالعربي"), "text", "", "", true)}</div><div class="two-fields">${F("add-oem", T("Part number", "رقم القطعة"), "text", "", "", true)}${F("add-price", T("Price (SAR)", "السعر بالريال"), "number", 600, "", true)}</div><div class="two-fields">${S("add-make", T("Car make", "الشركة"), brands())}${F("add-model", T("Model", "الموديل"), "text", "", "", true)}</div><div class="two-fields">${F("add-from", T("From year", "من سنة"), "number", 2010, "", true)}${F("add-to", T("To year", "إلى سنة"), "number", 2015, "", true)}</div><div class="two-fields">${F("add-engine", T("Engine", "المحرك"), "text", "", "", true)}${S("add-city", T("City", "المدينة"), cities())}</div><div class="two-fields">${S("add-category", T("Category", "القسم"), categories())}${S(
      "add-route",
      T("Selling route", "طريقة البيع"),
      ["yard", "kept", "stored", "owned"].map((r) => [r, routeLabel(r)]),
    )}</div>${S(
      "add-grade",
      T("Condition", "الحالة"),
      ["good", "average", "repair", "excellent"].map((g) => [g, gradeLabel(g)]),
    )}<div class="field"><label for="add-note">${T("Visible condition and untested items", "الحالة الظاهرة وما لم يختبر")}</label><textarea id="add-note" name="add-note" required></textarea></div>${uploadField()}<p class="form-note">${T("If no image is uploaded, a category illustration is used. It is not inspection proof.", "إذا ما رفعت صورة نستخدم صورة توضيحية للقسم. ليست دليل فحص.")}</p><button class="btn primary wide" type="submit">${T("Add sample listing", "إضافة الإعلان التجريبي")}</button></form>`,
    (data) => {
      const price = Number(data.get("add-price")),
        from = Number(data.get("add-from")),
        to = Number(data.get("add-to"));
      if (!(price > 0 && from >= 1950 && to >= from && to <= new Date().getFullYear() + 1))
        return toast(T("Check the price and year range.", "راجع السعر ونطاق السنوات."));
      if (parts().filter((p) => p.available !== false).length >= 500)
        return toast(
          T(
            "The sample small package allows 500 active listings.",
            "الباقة الصغيرة التجريبية تسمح بـ500 إعلان نشط.",
          ),
        );
      const c = data.get("add-category"),
        photo =
          activeUploads[0] ||
          {
            electrical: "alternator",
            lighting: "headlight",
            engine: "engine-new",
            suspension: "suspension",
            brakes: "brake-disc",
            cooling: "radiator",
            transmission: "clutch",
            body: "mirror",
            interior: "mirror",
            wheels: "wheel",
          }[c],
        note = String(data.get("add-note")).trim();
      const item = {
        id: uid("P"),
        en: String(data.get("add-en")).trim(),
        ar: String(data.get("add-ar")).trim(),
        oem: String(data.get("add-oem")).trim(),
        make: data.get("add-make"),
        model: String(data.get("add-model")).trim(),
        years: [from, to],
        engine: data.get("add-engine"),
        price,
        city: data.get("add-city"),
        category: c,
        route: data.get("add-route"),
        grade: data.get("add-grade"),
        noteEn: lang === "en" ? note : T("User note in Arabic: ", "ملاحظة بالعربي: ") + note,
        noteAr: note,
        image: photo,
        yard: "DEMO-NEW",
        checkedAt: today(),
        available: true,
      };
      if (request) {
        item.sourceRequest = request.id;
        request.status = "accepted";
        request.listingId = item.id;
      }
      state.listings.push(item);
      if (save()) {
        closeModal();
        goto("part/" + item.id);
        toast(T("Sample listing added.", "تمت إضافة الإعلان التجريبي."));
      }
    },
  );
  bindUpload();
  if (request) {
    document.querySelector("#add-en").value = request.name;
    document.querySelector("#add-ar").value = request.name;
    document.querySelector("#add-oem").value = request.oem || "";
    document.querySelector("#add-price").value = request.price;
    document.querySelector("#add-city").value = request.city;
    document.querySelector("#add-route").value = request.route === "direct" ? "owned" : request.route;
    document.querySelector("#add-category").value = request.category;
    document.querySelector("#add-note").value = request.condition;
    activeUploads = request.photos || [];
    document.querySelector("#upload-preview").innerHTML = activeUploads
      .map((src) => `<img src="${src}" alt="${T("Uploaded part photo", "صورة قطعة مرفوعة")}">`)
      .join("");
  }
}
function onForm(id, handler) {
  const f = document.getElementById(id);
  if (f)
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (f.reportValidity()) handler(new FormData(f), f);
    });
}
function dateISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function requestSaved(record) {
  state.requests.push({
    ...record,
    id: uid("REQ"),
    status: "pending",
    photos: activeUploads.slice(),
    createdAt: new Date().toISOString(),
  });
  if (save())
    success(
      T("Request saved", "تم حفظ الطلب"),
      T("Follow the review in Sell requests.", "تابع المراجعة من طلبات البيع."),
    );
}
function bindForms() {
  bindUpload();
  bindFinder("home-finder");
  bindSteps("sell-form");
  bindSteps("car-form");
  onForm("home-search", (data) => {
    const term = String(data.get("q") || "").trim();
    if (/^[A-HJ-NPR-Z0-9]{17}$/i.test(term)) return openVin(term);
    const q = new URLSearchParams();
    if (data.get("q").trim()) q.set("q", data.get("q").trim());
    goto("parts?" + q);
  });
  onForm("results-search", (data) => {
    const term = String(data.get("q") || "").trim();
    if (/^[A-HJ-NPR-Z0-9]{17}$/i.test(term)) return openVin(term);
    const q = current().q;
    q.set("q", data.get("q").trim());
    goto("parts?" + q);
  });
  onForm("filter-form", (data) => {
    const q = new URLSearchParams();
    if (data.get("min") && data.get("max") && Number(data.get("min")) > Number(data.get("max")))
      return toast(T("The minimum price must not exceed the maximum.", "أقل سعر لازم ما يتجاوز أعلى سعر."));
    for (const [k, v] of data) if (v) q.set(k, String(v).trim());
    const sort = document.querySelector("#quick-sort")?.value;
    if (sort) q.set("sort", sort);
    goto("parts?" + q);
  });
  document
    .querySelector("#owner-yard")
    ?.addEventListener("change", (e) => goto(`owner?tab=${ownerTab}&yard=${e.target.value}`));
  document
    .querySelectorAll("[data-param]")
    .forEach((el) => el.addEventListener("change", () => goto(withParam(el.dataset.param, el.value))));
  document.querySelector("#sell-form")?.addEventListener("input", sellSummary);
  sellSummary();
  onForm("sell-form", (data) => {
    const price = Number(data.get("sale-price"));
    if (!(price > 0)) {
      document.querySelector("#sell-error").textContent = T(
        "Enter an expected price above zero.",
        "أدخل سعرًا متوقعًا أكبر من صفر.",
      );
      return;
    }
    requestSaved({
      type: "part",
      name: String(data.get("part-name")).trim(),
      owner: data.get("seller-name"),
      city: data.get("seller-city"),
      route: data.get("sale-route"),
      oem: data.get("oem"),
      car: data.get("car-info"),
      category: data.get("sell-category"),
      condition: data.get("part-condition"),
      price,
    });
  });
  const date = document.querySelector("#inspection-date");
  if (date) date.min = dateISO();
  const vin = document.querySelector("#car-vin");
  if (vin) {
    vin.pattern = "[A-HJ-NPR-Za-hj-npr-z0-9]{17}";
    vin.maxLength = 17;
    vin.title = T("17 letters and numbers; no I, O or Q.", "17 حرفًا ورقمًا بدون I أو O أو Q.");
  }
  onForm("car-form", (data) => {
    if (String(data.get("inspection-date")) < dateISO()) {
      document.querySelector("#car-error").textContent = T(
        "Choose today or a future date.",
        "اختار اليوم أو موعدًا قادمًا.",
      );
      return;
    }
    requestSaved({
      type: "car",
      name: data.get("car-make") + " " + data.get("car-model"),
      owner: data.get("car-owner"),
      city: data.get("car-city"),
      vin: data.get("car-vin"),
      engine: data.get("engine-state"),
      gear: data.get("gear-state"),
      condition: data.get("car-damage"),
      date: data.get("inspection-date"),
    });
  });
  document.querySelector("#bid-amount")?.addEventListener("input", bidSummary);
  bidSummary();
  const auction = AUCTIONS.find((x) => x.id === document.querySelector("#bid-form")?.dataset.auction);
  onForm("bid-form", (data) => {
    const amount = Number(data.get("bid-amount")),
      err = document.querySelector("#bid-error");
    if (Date.now() >= auctionEnds(auction)) {
      err.textContent = T(
        "This demo auction has ended. Reset the demo to start again.",
        "انتهى المزاد التجريبي. أعد ضبط التجربة للبدء من جديد.",
      );
      return;
    }
    if (!Number.isFinite(amount) || amount < auctionValue(auction) + 250 || amount % 250 !== 0) {
      err.textContent = T(
        "Bid at least SAR 250 above the current bid, in steps of SAR 250.",
        "زايد بـ250 ريالًا على الأقل عن السعر الحالي، وبمضاعفات 250 ريالًا.",
      );
      return;
    }
    state.bids.push({ auction: auction.id, amount, time: new Date().toISOString() });
    if (save()) {
      render(false);
      toast(T("Demo bid saved. ", "تم حفظ المزايدة التجريبية "));
    }
  });
  onForm("profile-form", (data) => {
    state.profile = {
      name: String(data.get("profile-name")).trim(),
      city: data.get("profile-city"),
      role: data.get("profile-role"),
    };
    if (save()) toast(T("Profile saved in this browser.", "تم حفظ بياناتك في هذا المتصفح."));
  });
  onForm("workshop-form", (data, form) => {
    state.support.push({
      id: uid("WS"),
      type: "workshop",
      name: data.get("workshop-name"),
      subject: data.get("workshop-part"),
      message: data.get("workshop-car"),
      city: data.get("workshop-city"),
    });
    if (save()) {
      render(false);
      toast(T("Workshop parts request saved.", "تم حفظ طلب القطعة للورشة."));
    }
  });
  onForm("support-form", (data, form) => {
    state.support.push({
      id: uid("HELP"),
      type: "help",
      name: data.get("support-name"),
      subject: data.get("support-subject"),
      message: data.get("support-message"),
    });
    if (save()) {
      form.reset();
      toast(T("Your demo question is saved locally.", "تم حفظ استفسارك التجريبي محليًا."));
    }
  });
  document.querySelector("#fee-form")?.addEventListener("input", feeResult);
  document.querySelector("#fee-form")?.addEventListener("submit", (e) => e.preventDefault());
  feeResult();
  document.querySelectorAll("input[type=number]").forEach((el) => {
    el.min = "0";
    el.step = "any";
  });
  document
    .querySelectorAll("#sale-price,#stock-price,#add-price,#calc-price")
    .forEach((el) => (el.min = ".01"));
  document.querySelectorAll("#fit-year,#add-from,#add-to").forEach((el) => {
    el.min = "1950";
    el.max = String(new Date().getFullYear() + 1);
    el.step = "1";
  });
  tickCountdown();
}
function tickCountdown() {
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const left = Math.max(0, Math.floor((Number(el.dataset.countdown) - Date.now()) / 1000)),
      d = Math.floor(left / 86400),
      two = (n) => String(n).padStart(2, "0"),
      clock = `<bdi dir="ltr">${two(Math.floor((left % 86400) / 3600))}:${two(Math.floor((left % 3600) / 60))}:${two(left % 60)}</bdi>`;
    el.innerHTML = left
      ? (d ? (d === 1 ? T("1 day ", "يوم و ") : d === 2 ? T("2 days ", "يومين و ") : d + T(" days ", " أيام و ")) : "") + clock
      : T("Ended", "انتهى");
  });
}
function render(scroll = true) {
  const { path, q } = current();
  activeUploads = [];
  nav();
  let content;
  if (path === "home") content = home();
  else if (path === "parts") content = browse(q);
  else if (path === "yards") content = yardsPage(q);
  else if (path.startsWith("yard/")) content = yardPage(yards.find((y) => y.id === path.split("/")[1]));
  else if (path.startsWith("part/")) content = partPage(part(path.split("/")[1]));
  else if (path === "compare") content = comparison();
  else if (path === "sell") content = sellPage(q);
  else if (path === "plans") content = plans();
  else if (path === "warehouse") content = warehouse();
  else if (path === "auctions") content = auctions(q);
  else if (path.startsWith("auction/")) content = auctionDetail(AUCTIONS.find((x) => x.id === path.split("/")[1]));
  else if (path === "account") content = account(q);
  else if (path === "staff") content = staff();
  else if (path === "owner") content = owner(q);
  else if (path === "help") content = help();
  else if (path === "terms") content = terms();
  else if (path === "about") content = about();
  else
    content = `<section class="container section">${empty(T("Page not found", "الصفحة غير موجودة"), T("Choose a page from the menu.", "اختار صفحة من القائمة."), "home")}</section>`;
  const sheet = filtersOpen && path === "parts" ? document.querySelector(".filters-body")?.scrollTop || 0 : 0;
  if (path !== "parts") filtersOpen = false;
  document.querySelector("#main").innerHTML = content;
  if (sheet) document.querySelector(".filters-body").scrollTop = sheet;
  document.body.classList.toggle("sheet-open", filtersOpen);
  document.body.classList.toggle("has-bar", Boolean(document.querySelector(".buy-bar")));
  document.title =
    "RePart | " +
    ({
      home: T("Used parts, clearer choices", "قطع مستعملة، خيارات أوضح"),
      parts: T("Browse parts", "تصفح القطع"),
      sell: T("Sell a part", "بع قطعتك"),
      plans: T("Yard packages", "باقات التشاليح"),
      auctions: T("Car auctions", "مزادات السيارات"),
      staff: T("Staff workspace", "مساحة الموظف"),
      owner: T("Yard owner workspace", "مساحة صاحب التشليح"),
      account: T("My account", "حسابي"),
    }[path.split("/")[0]] || T("Used car parts", "قطع غيار مستعملة"));
  tray();
  bindForms();
  bindMarketForms();
  if (scroll) {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector("#main").focus({ preventScroll: true });
  }
}
document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const action = el.dataset.action,
    id = el.dataset.id;
  if (action === "close") return closeModal();
  if (action === "language") {
    const form = document.querySelector("form");
    if (
      form &&
      [...form.elements].some((i) => i.tagName === "INPUT" && i.type === "text" && i.value !== i.defaultValue)
    ) {
      toast(
        T(
          "Language changed. Unsaved form entries are cleared.",
          "تم تغيير اللغة. المدخلات غير المحفوظة تزال.",
        ),
      );
    }
    lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("repart-language", lang);
    const url = new URL(location.href);
    url.searchParams.delete("lang");
    history.replaceState(null, "", url);
    closeModal();
    render(false);
    return;
  }
  if (action === "menu") {
    const drawer = document.querySelector("#mobile-drawer"),
      open = el.getAttribute("aria-expanded") === "true";
    el.setAttribute("aria-expanded", String(!open));
    drawer.hidden = open;
    return;
  }
  if (action === "favorite" || action === "compare") {
    const key = action === "favorite" ? "favorites" : "compare",
      list = state[key];
    if (!part(id)) return;
    if (list.includes(id)) state[key] = list.filter((x) => x !== id);
    else {
      if (key === "compare" && list.length >= 3)
        return toast(
          T("Compare up to 3 parts. Clear a choice first.", "قارن حتى 3 قطع. احذف اختيارًا أولًا."),
        );
      state[key].push(id);
    }
    save();
    document
      .querySelectorAll(`[data-action="${action}"][data-id="${id}"]`)
      .forEach((button) => button.setAttribute("aria-pressed", String(state[key].includes(id))));
    tray();
    if (/^(compare|part\/)/.test(current().path) || (current().path === "account" && accountTab === "favorites"))
      render(false);
    toast(
      action === "favorite"
        ? state.favorites.includes(id)
          ? T("Part saved.", "تم حفظ القطعة.")
          : T("Part removed from saved.", "تمت إزالة القطعة من المحفوظة.")
        : T("Comparison updated.", "تم تحديث المقارنة."),
    );
    return;
  }
  if (action === "clear-compare") {
    state.compare = [];
    save();
    render(false);
    return;
  }
  if (action === "filters") {
    filtersOpen = !filtersOpen;
    document.querySelector("#filters")?.classList.toggle("open", filtersOpen);
    document.body.classList.toggle("sheet-open", filtersOpen);
    return;
  }
  if (action === "view") {
    state.view = el.dataset.view;
    save();
    render(false);
    return;
  }
  if (action === "grade-info") return gradeInfo();
  if (action === "go-bid") {
    document.querySelector("#bid").scrollIntoView({ block: "start" });
    document.querySelector("#bid-amount").focus({ preventScroll: true });
    return;
  }
  if (action === "request-view") return requestDetails(id, el.dataset.staff === "yes");
  if (action === "reserve") return reservePart(id);
  if (action === "fitment") return fitment(id);
  if (action === "plan") return planRequest(el.dataset.plan);
  if (action === "edit-stock") return editStock(id);
  if (action === "add-part") return addPart();
  if (action === "publish-request") {
    const r = state.requests.find((r) => r.id === id);
    if (r) return addPart(r);
    return;
  }
  if (action === "accept-offer") {
    const r = state.requests.find((r) => r.id === id);
    if (r && r.status === "offer") {
      r.status = "accepted";
      save();
      closeModal();
      render(false);
      toast(T("Offer accepted in the demo. No payment was made.", "قبلت العرض بالنموذج. لم يحصل دفع فعلي."));
    }
    return;
  }
  if (action === "visit") {
    const n = Number(el.dataset.visit);
    if (!state.visits.includes(n)) state.visits.push(n);
    save();
    render(false);
    toast(T("Demo visit recorded.", "تم تسجيل الزيارة التجريبية."));
    return;
  }
  if (action === "warehouse-step") {
    const p = part(id);
    if (!p) return;
    const old = state.updates[id] || {};
    state.updates[id] = { ...old, warehouseStage: Math.min(3, (old.warehouseStage || 0) + 1) };
    save();
    render(false);
    return;
  }
  if (action === "cancel-order") {
    const o = state.orders.find((o) => o.id === id);
    if (o && o.status === "requested") {
      o.status = "cancelled";
      save();
      render(false);
      toast(T("Request cancelled.", "تم إلغاء الطلب التجريبي."));
    }
    return;
  }
  if (action === "owner-decline") {
    const o = state.orders.find((o) => o.id === id);
    if (o && o.status === "requested") {
      o.status = "cancelled";
      state.updates[o.partId] = { ...state.updates[o.partId], available: false };
      save();
      render(false);
      toast(T("Marked as unavailable. The part is hidden from buyers.", "تم تعليمها غير متوفرة. القطعة مخفية عن المشترين."));
    }
    return;
  }
  if (action === "advance-order") {
    const o = state.orders.find((o) => o.id === id),
      steps = ["requested", "confirmed", "ready", "completed"];
    if (o && steps.includes(o.status) && o.status !== "completed") {
      o.status = steps[steps.indexOf(o.status) + 1];
      if (o.status === "completed")
        state.updates[o.partId] = { ...state.updates[o.partId], available: false };
      save();
      render(false);
      toast(T("Demo order status updated.", "تم تحديث حالة الطلب التجريبي."));
    }
    return;
  }
  if (action === "export") {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" })),
      link = document.createElement("a");
    link.href = url;
    link.download = "RePart-demo-data.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(T("Demo data exported.", "تم تنزيل بيانات التجربة."));
    return;
  }
  if (action === "reset") {
    openModal(
      T("Reset the demo?", "مسح البيانات المحفوظة؟"),
      `<p>${T("This clears requests, bids, saved parts and uploaded previews in this browser.", "هذا يمسح الطلبات والمزايدات والقطع المحفوظة والصور المرفوعة في هذا المتصفح.")}</p><div class="modal-actions">${B(T("Clear demo data", "مسح بيانات التجربة"), "confirm-reset", "primary")}${B(T("Keep my data", "الاحتفاظ ببياناتي"), "close", "secondary")}</div>`,
    );
    return;
  }
  if (action === "confirm-reset") {
    localStorage.removeItem(STORE);
    location.reload();
  }
});
document.querySelector("#modal-close").addEventListener("click", closeModal);
document.querySelector("#modal").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) {
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeModal();
  }
});
document.addEventListener("click", (e) => {
  if (e.target.closest('#modal a[href^="#"]')) closeModal();
});
window.addEventListener("hashchange", () => {
  closeModal();
  render();
});
if (!state.auctionEnd) {
  state.auctionEnd = Date.now() + 48 * 60 * 60 * 1000;
  save();
}
render();
setInterval(tickCountdown, 1000);
function requestName(r) {
  return r.type === "car" ? r.name.split(" ").map(carWord).join(" ") : E(r.name);
}
function requestRow(r, staff = false) {
  return `<article class="dashboard-row"><div class="info"><h3>${requestName(r)}</h3><p>${r.type === "car" ? T("Vehicle inspection", "فحص سيارة") : r.route === "direct" ? T("Buying-offer request", "طلب عرض شراء") : routeLabel(r.route)}</p><p>${city(r.city)}</p><p>${statusLabel(r.status)}</p></div>${r.price ? `<strong>${SAR(r.price)}</strong>` : ""}${B(T("View details", "عرض التفاصيل"), "request-view", "secondary small", `data-id="${r.id}" data-staff="${staff ? "yes" : "no"}"`)}</article>`;
}
function requestDetails(id, staff = false) {
  const r = state.requests.find((r) => r.id === id);
  if (!r) return;
  const direct = r.route === "direct",
    car = r.type === "car";
  openModal(
    requestName(r),
    `<p>${statusLabel(r.status)} <bdi class="muted">${E(r.id)}</bdi></p><dl class="spec-list">${[[T("City", "المدينة"), city(r.city)], [T("Owner", "المالك"), E(r.owner)], [T("Part number / vehicle", "رقم القطعة / السيارة"), E(car ? r.vin || r.name : r.oem || r.car)], [T("Condition disclosed by owner", "الحالة حسب إفادة المالك"), E(r.condition)], [T("Review notes", "ملاحظات المراجعة"), E(r.reviewNote || T("Awaiting staff review", "بانتظار مراجعة الموظف"))], ...(r.offer ? [[T("Demo buying offer", "عرض الشراء التجريبي"), SAR(r.offer)]] : [])].map(([k, v]) => `<div class="spec-row"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${r.photos?.length ? `<div class="uploaded-gallery">${r.photos.map((src) => `<img src="${src}" alt="${T("Owner uploaded photo", "صورة رفعها المالك")}">`).join("")}</div>` : ""}${r.listingId ? a("part/" + r.listingId, T("View sample listing", "شوف الإعلان التجريبي"), "btn primary spaced") : ""}${staff && !r.listingId ? (!car && (!direct || r.status === "accepted") ? B(T("Prepare sample listing", "تجهيز إعلان تجريبي"), "publish-request", "primary wide spaced", `data-id="${r.id}"`) : `<form id="review-form" class="spaced">${direct ? F("review-offer", T("Sample offer (SAR), after review", "عرض تجريبي بالريال، بعد المراجعة"), "number", r.offer || r.price * 0.7, "", true) : ""}<div class="field"><label for="review-note">${T("Review notes and next step", "ملاحظات المراجعة والخطوة التالية")}</label><textarea id="review-note" name="review-note" required>${E(r.reviewNote || "")}</textarea></div><p class="form-note">${car ? T("Record the requested inspection date and what needs checking. This does not publish an auction.", "سجل موعد الفحص المطلوب وما يحتاج تحققًا. هذا لا ينشر مزادًا.") : T("This is a demo offer. It needs the owner’s acceptance. No money is transferred.", "هذا عرض تجريبي يحتاج قبول المالك. لا يتم تحويل مبالغ.")}</p><button class="btn primary wide" type="submit">${direct ? T("Save sample offer", "حفظ العرض التجريبي") : T("Save review", "حفظ المراجعة")}</button></form>`) : !staff && r.status === "offer" ? B(T("Accept demo offer", "قبول العرض التجريبي"), "accept-offer", "primary wide spaced", `data-id="${r.id}"`) : ""}`,
    (data) => {
      if (direct) {
        const offer = Number(data.get("review-offer"));
        if (!(offer > 0 && offer <= r.price))
          return toast(T("Check the proposed buying amount.", "راجع مبلغ عرض الشراء."));
        r.offer = offer;
        r.status = "offer";
      } else r.status = "reviewed";
      r.reviewNote = String(data.get("review-note")).trim();
      if (save()) {
        closeModal();
        render(false);
        toast(T("Demo review saved.", "تم حفظ المراجعة التجريبية."));
      }
    },
  );
}


function searchForm(value = "", id = "home-search") {
  return `<form id="${id}" class="big-search"><div class="search-box">${I("search")}<label class="sr-only" for="${id}-q">${T("Part, number or VIN", "القطعة أو رقمها أو رقم الهيكل")}</label><input class="input" id="${id}-q" name="q" value="${E(value)}" placeholder="${T("What part do you need?", "وش القطعة اللي تبيها؟")}" autocomplete="off" enterkeyhint="search"></div><button class="btn primary" type="submit">${T("Search", "بحث")}</button></form>`;
}

function star(score) {
  return `<span class="rating-star" aria-hidden="true">★</span> <bdi>${N(score)}</bdi>`;
}

function yardName(y) {
  return E(lang === "ar" ? y.ar : y.en);
}

function yardCount(y) {
  return y.reviews + (state.yardReviews || []).filter((r) => r.yard === y.id).length;
}

function yardScore(y) {
  const extra = (state.yardReviews || []).filter((r) => r.yard === y.id);
  return (
    Math.round(
      ((y.rating * y.reviews + extra.reduce((n, r) => n + r.score, 0)) / (y.reviews + extra.length)) * 10,
    ) / 10
  );
}

function yardCard(y) {
  const items = parts().filter((p) => p.yard === y.id && p.route === "yard" && p.available !== false),
    photos = [...new Set(items.map((p) => p.image))].slice(0, 3);
  return `<article class="yard-card"><a href="#yard/${y.id}" class="yard-photos" tabindex="-1" aria-hidden="true">${photos.map((f) => image(f, "")).join("")}</a><div class="yard-card-body"><h3>${a("yard/" + y.id, yardName(y))}</h3><p class="card-place">${I("pin")}${city(y.city)}${T(", ", "، ")}${E(lang === "ar" ? y.areaAr : y.areaEn)}</p><p class="yard-line"><span>${star(yardScore(y))}</span><span>${partCount(items.length)}</span><span>${y.specialties.map(carWord).join(T(" and ", " و"))}</span></p></div></article>`;
}

function yardsPage(q) {
  const visible = yards.filter((y) => !q.get("city") || y.city === q.get("city"));
  return `<section class="yards-banner">${image("yard-lane", "", "", true)}<div class="container"><h1>${T("Yards", "التشاليح")}</h1><p>${T("See what each yard has before you go.", "شوف وش عند كل تشليح قبل ما تروح.")}</p></div></section><section class="container section-sm"><nav class="chips" aria-label="${T("City", "المدينة")}">${[["", T("All cities", "كل المدن")], ...cities()].map(([v, l]) => `<a class="chip" href="#yards${v ? "?city=" + v : ""}" ${(q.get("city") || "") === v ? 'aria-current="true"' : ""}>${l}</a>`).join("")}</nav><div class="yards-grid spaced-sm">${visible.length ? visible.map(yardCard).join("") : empty(T("No yards in this city", "ما فيه تشاليح بهذه المدينة"))}</div></section>`;
}

function yardPage(y) {
  if (!y)
    return `<section class="container section">${empty(T("Yard not found", "التشليح غير موجود"))}</section>`;
  const items = parts().filter((p) => p.yard === y.id && p.route === "yard" && p.available !== false),
    reviews = (state.yardReviews || []).filter((r) => r.yard === y.id);
  return `<section class="container part-page"><nav class="breadcrumbs" aria-label="${T("You are here", "مكانك")}">${a("yards", T("Yards", "التشاليح"))}${I("chevron")}<span>${city(y.city)}</span></nav><div class="yard-profile"><span class="yard-mark large">${I("warehouse")}</span><div><h1>${yardName(y)}</h1><p class="card-place">${I("pin")}${city(y.city)}${T(", ", "، ")}${E(lang === "ar" ? y.areaAr : y.areaEn)}</p></div><dl><div><dt>${T("Rating", "التقييم")}</dt><dd>${star(yardScore(y))}</dd></div><div><dt>${T("On sale", "المعروض")}</dt><dd>${partCount(items.length)}</dd></div><div><dt>${T("Knows best", "يتخصص في")}</dt><dd>${y.specialties.map(carWord).join(T(" and ", " و"))}</dd></div></dl></div><section class="section"><div class="section-head"><h2>${T("Their parts", "قطعهم")}</h2>${a("parts?yard=" + y.id, T("Filter these parts", "صفّ القطع") + I("arrow"), "link")}</div><div class="${VIEW()}">${items.map(productCard).join("")}</div></section><section class="section"><div class="section-head"><h2>${T("Your reviews", "تقييماتك")}</h2>${B(T("Rate this yard", "قيّم التشليح"), "rate-yard", "secondary", `data-id="${y.id}"`)}</div>${reviews.length ? reviews.map((r) => `<article class="review-row"><strong>${E(r.name)}</strong><span>${star(r.score)}</span><p>${E(r.comment)}</p></article>`).join("") : `<p class="muted">${T("You have not reviewed this yard.", "ما قيّمت هذا التشليح حتى الآن.")}</p>`}</section></section>`;
}

function rateYard(id) {
  const y = yards.find((y) => y.id === id);
  if (!y) return;
  openModal(
    T("Rate ", "تقييم ") + yardName(y),
    `<form id="rating-form">${F("rating-name", T("Your name", "اسمك"), "text", state.profile.name, "", true)}${S(
      "rating-score",
      T("Rating", "التقييم"),
      [5, 4, 3, 2, 1].map((n) => [n, n + " / 5"]),
      5,
    )}<div class="field"><label for="rating-comment">${T("Your experience", "تجربتك")}</label><textarea id="rating-comment" name="rating-comment" required maxlength="400"></textarea></div><button type="submit" class="btn primary">${T("Save review", "حفظ التقييم")}</button></form>`,
    (data) => {
      state.yardReviews = state.yardReviews || [];
      state.yardReviews.push({
        yard: id,
        name: String(data.get("rating-name")).trim(),
        score: Number(data.get("rating-score")),
        comment: String(data.get("rating-comment")).trim(),
        time: new Date().toISOString(),
      });
      if (save()) {
        closeModal();
        render(false);
        toast(T("Your review is saved.", "تم حفظ تقييمك."));
      }
    },
  );
}

function openVin(value = "") {
  openModal(
    T("Add your car", "أضف سيارتك"),
    `<div class="tabs"><button type="button" class="tab active" data-action="vin-tab">${T("By VIN", "برقم الهيكل")}</button><button type="button" class="tab" data-action="manual-car">${T("Choose car", "اختيار السيارة")}</button></div><form id="vin-form">${F("vin-number", T("Vehicle identification number (VIN)", "رقم هيكل السيارة VIN"), "text", value, "17 " + T("characters", "حرفًا ورقمًا"), true)}<p class="form-note">${T("Vehicle data: NHTSA. Some regional VINs may have limited data.", "بيانات السيارة: NHTSA. بعض أرقام الهيكل الإقليمية قد لا تتوفر لها بيانات كاملة.")}</p><button id="decode-vin" type="submit" class="btn primary wide">${T("Find my car", "اعرف سيارتي")}</button><div id="vin-result" class="spaced-sm" role="status" aria-live="polite"></div></form>`,
    (data) => decodeVin(String(data.get("vin-number"))),
  );
  const f = document.querySelector("#vin-number");
  f.pattern = "[A-HJ-NPR-Za-hj-npr-z0-9]{17}";
  f.maxLength = 17;
  f.setAttribute("autocapitalize", "characters");
  f.setAttribute("autocomplete", "off");
  f.addEventListener("input", () => (f.value = f.value.toUpperCase()));
  if (value && /^[A-HJ-NPR-Z0-9]{17}$/i.test(value)) decodeVin(value);
}

async function decodeVin(raw) {
  const vin = raw.trim().toUpperCase(),
    target = document.querySelector("#vin-result"),
    button = document.querySelector("#decode-vin");
  if (!target || !button) return;
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
    target.innerHTML = `<p class="error-text">${T("Enter 17 letters and numbers. I, O and Q are not used.", "أدخل 17 حرفًا ورقمًا، بدون I أو O أو Q.")}</p>`;
    return;
  }
  button.disabled = true;
  button.textContent = T("Reading VIN…", "جاري قراءة الرقم…");
  target.textContent = "";
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 14000);
  try {
    const response = await fetch(
      "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/" +
        encodeURIComponent(vin) +
        "?format=json",
      { signal: controller.signal },
    );
    if (!response.ok) throw new Error("HTTP");
    const data = await response.json(),
      r = data.Results?.[0];
    if (
      !target.isConnected ||
      !document.querySelector("#modal").open ||
      document.querySelector("#vin-result") !== target
    )
      return;
    if (!r?.Make || !r.Model || !r.ModelYear) throw new Error("PARTIAL");
    const makeMap = {
        TOYOTA: "Toyota",
        HYUNDAI: "Hyundai",
        KIA: "Kia",
        NISSAN: "Nissan",
        HONDA: "Honda",
        FORD: "Ford",
      },
      make = makeMap[r.Make.toUpperCase()] || r.Make,
      model = String(r.Model).trim(),
      year = Number(r.ModelYear),
      engine = r.DisplacementL ? Number(r.DisplacementL).toFixed(1) + "L" : "";
    const invalidCodes = String(r.ErrorCode || "0")
      .split(",")
      .map((x) => x.trim())
      .filter((x) => x && x !== "0");
    if (invalidCodes.length) {
      target.innerHTML = `<div class="note neutral"><strong>${E(make + " " + model + " " + year)}</strong><p>${T("The decoder reported a VIN issue. Check the number or confirm the car manually.", "المصدر أشار إلى مشكلة في الرقم. راجع رقم الهيكل أو أكد السيارة يدويًا.")}</p>${B(T("Choose car", "اختيار السيارة"), "manual-car", "secondary small")}</div>`;
      return;
    }
    state.vehicle = { vin, make, model, year, engine, source: "NHTSA" };
    if (save()) {
      target.innerHTML = `<div class="vin-vehicle"><span class="vehicle-monogram">${I("car")}</span><div><strong>${E(make + " " + model)}</strong><p>${year}${engine ? T(", ", "، ") + E(engine) : ""}</p></div></div><p class="small muted">${T("Match the exact part number before purchase.", "طابق رقم القطعة قبل الشراء.")}</p><div class="modal-actions">${B(T("View matching listings", "اعرض القطع المدرجة"), "use-garage", "primary")}${B(T("Choose a different car", "اختيار سيارة أخرى"), "manual-car", "quiet")}</div>`;
    }
  } catch (e) {
    if (target.isConnected)
      target.innerHTML = `<div class="note neutral"><p>${T("We could not read this VIN. Try again or choose your car.", "ما قدرنا نقرأ رقم الهيكل. حاول مرة ثانية أو اختار سيارتك.")}</p>${B(T("Choose car", "اختيار السيارة"), "manual-car", "secondary small")}</div>`;
  } finally {
    clearTimeout(timer);
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = T("Find my car", "اعرف سيارتي");
    }
  }
}

function manualCar() {
  openModal(
    T("Choose your car", "حدد سيارتك"),
    finder("dialog-finder", ["car", "vin"]) + (state.vehicle ? B(T("Remove my car", "شيل سيارتي"), "clear-vehicle", "quiet wide") : ""),
  );
  bindFinder("dialog-finder");
}

function applyVehicle() {
  const v = state.vehicle;
  if (!v) return openVin();
  const q = new URLSearchParams({ make: v.make, model: v.model, year: String(v.year) });
  closeModal();
  goto("parts?" + q);
}

function bindMarketForms() {
  const year = document.querySelector("#year");
  if (year) {
    year.min = "1980";
    year.max = String(new Date().getFullYear() + 1);
    year.step = "1";
  }
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "bid-step") {
    const input = document.querySelector("#bid-amount");
    input.value = el.dataset.amount;
    input.dispatchEvent(new Event("input"));
  } else if (action === "auction-photo") {
    const shown = document.querySelector(".auction-photo img");
    shown.src = `assets/parts/${el.dataset.file}.webp`;
    shown.alt = el.getAttribute("aria-label");
    document.querySelectorAll(".photo-picks button").forEach((b) => b.setAttribute("aria-pressed", b === el));
  } else if (action === "zoom-photo") {
    const p = part(el.dataset.id);
    if (p) {
      const d = openModal(
        E(title(p)),
        `<div class="zoomed-image">${image(p.image, title(p), "", true)}</div>`,
      );
      d.classList.add("photo-dialog");
    }
  } else if (action === "vin" || action === "vin-tab") openVin();
  else if (action === "manual-car") manualCar();
  else if (action === "use-garage") applyVehicle();
  else if (action === "clear-vehicle") {
    state.vehicle = null;
    save();
    closeModal();
    if (current().path === "parts") {
      const q = current().q;
      ["make", "model", "year"].forEach((k) => q.delete(k));
      goto(q.toString() ? "parts?" + q : "parts");
    } else render(false);
  } else if (action === "rate-yard") rateYard(el.dataset.id);
});

document
  .querySelector("#modal")
  .addEventListener("close", () => document.querySelector("#modal").classList.remove("photo-dialog"));

// Offline cache, on the published (https) site only. Add ?sw=1 to try it on localhost.
if ("serviceWorker" in navigator && (location.protocol === "https:" || new URLSearchParams(location.search).has("sw"))) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

// The rest of the photos load once the page itself is ready, and stay in memory. Other pages then show
// theirs instantly instead of loading each picture as it scrolls into view.
const photoCache = [];
window.addEventListener("load", () => {
  for (const name of new Set([...seedParts.map((p) => p.image), ...yards.map((y) => y.image), "engine-new", "yard-lane", "hero-car", ...AUCTIONS.flatMap((x) => x.photos)])) {
    const img = new Image();
    img.src = `assets/parts/${name}.webp`;
    img.decode().catch(() => {});
    photoCache.push(img);
  }
});
