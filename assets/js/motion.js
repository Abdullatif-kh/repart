"use strict";
// Movement between pages, the loading screen and small touches. Everything here uses what browsers already
// have (View Transitions, scroll snapping and the Web Animations API). The one library is PhotoSwipe, for full
// screen photos. A browser without transitions shows the same pages without movement. People who ask their
// device for less motion get fades only.
//
// app.js calls: startPages, openPage, swapPage, slideSheet, slideTo, openPhotos, pop.

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)",
  DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Where the visitor was on each page, so Back returns to the same place ----------
let entry = 0,
  shownPath = "",
  pressed = null;
const PLACES = "repart-places";
let places = {};
try {
  places = JSON.parse(sessionStorage.getItem(PLACES)) || {};
} catch {}
history.scrollRestoration = "manual";
let saving = 0;
addEventListener(
  "scroll",
  () => {
    if (saving) return;
    saving = requestAnimationFrame(() => {
      saving = 0;
      places[entry] = scrollY;
    });
  },
  { passive: true },
);
addEventListener("pagehide", () => {
  try {
    sessionStorage.setItem(PLACES, JSON.stringify(places));
  } catch {}
});
addEventListener("click", (e) => (pressed = e.target), true);

// ---------- Page to page ----------
const isDetail = (path) => /^(part|auction|yard)\//.test(path);
const inView = (el) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
};
const bigPhoto = () => document.querySelector(".part-image img");
// The photo on a card that leads to this page: the one that was pressed, or the first one on screen.
function cardPhoto(path, from) {
  const all = [...document.querySelectorAll(`#main a[href="#${path}"]`)]
    .map((link) => link.closest("article")?.querySelector(`a[href="#${path}"] img`))
    .filter(Boolean);
  return all.find((img) => from && img.closest("article").contains(from)) || all.find(inView);
}

let running = null;
// Runs `update`, which changes the page, and moves smoothly from the old picture of the page to the new one.
function swapPage(update, kind = "same", photos = null) {
  const change = update;
  update = () => {
    change();
    // The chosen place stays in sight in a row that slides.
    document.querySelectorAll("#main .chips [aria-current]").forEach((el) => {
      const row = el.parentElement;
      if (row.scrollWidth > row.clientWidth) row.scrollLeft += el.getBoundingClientRect().left - (innerWidth - el.offsetWidth) / 2;
    });
  };
  if (!document.startViewTransition || document.hidden) return update();
  running?.skipTransition();
  const root = document.documentElement,
    before = calm() ? null : photos?.before();
  if (before) before.style.viewTransitionName = "photo";
  root.dataset.move = calm() ? "same" : kind;
  let after;
  const t = document.startViewTransition(() => {
    if (before) before.style.viewTransitionName = "";
    update();
    after = before && photos.after();
    if (after) after.style.viewTransitionName = "photo";
  });
  running = t;
  t.ready.catch(() => {});
  t.updateCallbackDone.catch((e) => console.error(e));
  t.finished
    .catch(() => {})
    .then(() => {
      if (after) after.style.viewTransitionName = "";
      if (running !== t) return;
      running = null;
      delete root.dataset.move;
    });
}

// Called after the address changed.
function openPage() {
  const path = current().path,
    from = shownPath,
    known = history.state?.entry,
    back = known !== undefined && known < entry,
    link = pressed;
  pressed = null;
  viewer?.close();
  places[entry] ??= scrollY;
  if (known === undefined) {
    // A new page: the entries after this one no longer exist.
    entry += 1;
    for (const k of Object.keys(places)) if (Number(k) >= entry) delete places[k];
    history.replaceState({ entry }, "");
  } else entry = known;
  shownPath = path;
  const top = known === undefined ? 0 : places[entry] || 0,
    update = () => {
      render();
      if (top) scrollTo({ top, behavior: "instant" });
      photosArrive();
    };
  // Choosing filters inside the open sheet changes only the numbers, so it happens at once.
  if (filtersOpen && path === "parts" && from === "parts") return update();
  const kind = from === path ? "same" : back && isDetail(from) ? "back" : isDetail(path) ? "in" : "same";
  let photos = null;
  if (isDetail(path)) photos = { before: () => cardPhoto(path, link), after: bigPhoto };
  if (isDetail(from) && !isDetail(path)) photos = { before: () => bigPhoto() && inView(bigPhoto()) && bigPhoto(), after: () => cardPhoto(from) };
  swapPage(update, kind, photos);
}

// ---------- Photos ----------
// A photo that is still on its way shows a quiet moving tone in its place, then fades in.
function photosArrive() {
  for (const img of document.querySelectorAll("#main img")) {
    if (img.complete || img.style.backgroundImage) continue;
    img.classList.add("waiting");
    const done = () => {
      img.classList.remove("waiting");
      if (img.naturalWidth) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease" });
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", () => img.classList.remove("waiting"), { once: true });
  }
}
// A photo that did not arrive is asked for again, then its other size is tried. It also tries again as soon as
// the connection is back.
function askAgain(img) {
  const tries = Number(img.dataset.tries || 0),
    file = img.getAttribute("src").split("?")[0];
  if (tries > 2 || !file.startsWith("assets/parts/")) return;
  img.dataset.tries = tries + 1;
  const other = file.includes("-small") ? file.replace("-small", "") : file.replace(".webp", "-small.webp");
  setTimeout(() => {
    img.removeAttribute("srcset");
    img.src = `${tries === 1 ? other : file}?again=${tries + 1}`;
  }, 500 * (tries + 1));
}
addEventListener("error", (e) => e.target.tagName === "IMG" && askAgain(e.target), true);
addEventListener("online", () => {
  for (const img of document.images)
    if (img.complete && !img.naturalWidth) {
      img.dataset.tries = 0;
      askAgain(img);
    }
});

// The photos of a car: a strip that slides under the finger, with small copies that follow it.
function slideTo(index) {
  const strip = document.querySelector(".photo-strip");
  strip?.scrollTo({ left: index * strip.clientWidth, behavior: calm() ? "instant" : "smooth" });
}
addEventListener(
  "scroll",
  (e) => {
    if (!e.target.classList?.contains("photo-strip")) return;
    const now = Math.round(e.target.scrollLeft / e.target.clientWidth);
    document.querySelectorAll(".photo-picks button").forEach((b, i) => b.setAttribute("aria-pressed", i === now));
  },
  { capture: true, passive: true },
);

// Full screen photos: pinch, double tap, swipe between them and pull down to close. PhotoSwipe (MIT) does
// this part, and it is only fetched after the first screen is ready.
const SWIPE = "assets/vendor/photoswipe/";
let viewer = null,
  swipeReady = null;
function getPhotoSwipe() {
  return (swipeReady ??= new Promise((ready, failed) => {
    const css = document.createElement("link"),
      js = document.createElement("script");
    css.rel = "stylesheet";
    css.href = SWIPE + "photoswipe.css";
    js.src = SWIPE + "photoswipe.umd.min.js";
    js.onload = ready;
    js.onerror = () => {
      swipeReady = null;
      failed();
    };
    document.head.append(css, js);
  }));
}
async function openPhotos(button) {
  const all = [...button.parentElement.querySelectorAll(".zoom-photo")];
  try {
    await getPhotoSwipe();
  } catch {
    return toast(T("The photo could not open. Try again.", "ما انفتحت الصورة. جرّب مرة ثانية."));
  }
  if (viewer || !button.isConnected) return;
  viewer = new PhotoSwipe({
    dataSource: all.map((el) => {
      const img = el.querySelector("img");
      return { src: img.src, msrc: img.src, w: img.naturalWidth || 1200, h: img.naturalHeight || 900, alt: img.alt, element: el };
    }),
    index: all.indexOf(button),
    bgOpacity: 1,
    loop: false,
    returnFocus: false,
    showHideAnimationType: calm() ? "fade" : "zoom",
    closeTitle: T("Close", "إغلاق"),
    zoomTitle: T("Zoom", "تكبير"),
    arrowPrevTitle: T("Previous", "السابقة"),
    arrowNextTitle: T("Next", "التالية"),
    errorMsg: T("The photo did not load.", "ما تحملت الصورة."),
  });
  // The page behind follows, so closing returns to the photo that was open.
  viewer.on("change", () => {
    const strip = document.querySelector(".photo-strip");
    strip?.scrollTo({ left: viewer.currIndex * strip.clientWidth, behavior: "instant" });
  });
  viewer.on("destroy", () => {
    all[viewer.currIndex]?.focus({ preventScroll: true });
    viewer = null;
  });
  viewer.init();
}

// A long press on a phone would open the browser's own menu for links and photos.
addEventListener("contextmenu", (e) => {
  if (e.pointerType === "touch" && e.target.closest("a, button, img, summary")) e.preventDefault();
});

// The large photo starts loading as soon as a card is pointed at or touched.
const asked = new Set();
function fetchLarge(e) {
  const img = e.target.closest?.(".product-card, .auction-card")?.querySelector("img"),
    src = img?.getAttribute("src");
  if (!src?.endsWith("-small.webp") || asked.has(src)) return;
  asked.add(src);
  new Image().src = src.replace("-small", "");
}
addEventListener("pointerover", fetchLarge, { passive: true });
addEventListener("touchstart", fetchLarge, { passive: true });

// ---------- Small touches ----------
function pop(el) {
  if (el && !calm()) el.animate([{ scale: 0.8 }, { scale: 1.18 }, { scale: 1 }], { duration: 280, easing: "ease-out" });
}
// The filters on a phone come up from the bottom edge and go back down.
function slideSheet(el, open) {
  if (!el) return;
  if (open) el.classList.add("open");
  const away = calm() ? { opacity: 0 } : { translate: "0 100%" },
    here = calm() ? { opacity: 1 } : { translate: "0 0" };
  if (getComputedStyle(el).position !== "fixed") return el.classList.toggle("open", open);
  const move = el.animate(open ? [away, here] : [here, away], { duration: open ? 360 : 240, easing: DRAWER });
  if (!open) move.finished.catch(() => {}).then(() => filtersOpen || el.classList.remove("open"));
}

// ---------- First visit ----------
// The loading screen stays until the letters and the photos of the first screen are ready, and never longer
// than five seconds. The rest of the photos follow in the background.
function startPages() {
  entry = history.state?.entry ?? 0;
  history.replaceState({ entry }, "");
  shownPath = current().path;
  const splash = document.querySelector("#splash"),
    line = splash.querySelector(".draw"),
    began = performance.now();
  render();
  if (places[entry]) scrollTo({ top: places[entry], behavior: "instant" });
  const first = [...document.querySelectorAll("#header img, #main img")].filter((img) => {
      const r = img.getBoundingClientRect();
      return r.width && r.top < innerHeight && r.bottom > 0;
    }),
    jobs = [document.fonts.ready, ...first.map((img) => img.decode().catch(() => {}))];
  let ready = 0;
  // The line creeps by itself until the first file arrives, then follows the real progress and never goes back.
  let left = parseFloat(getComputedStyle(line).strokeDashoffset) || 0.96;
  line.style.strokeDashoffset = left;
  line.style.animation = "none";
  const draw = (part) => (line.style.strokeDashoffset = left = Math.min(left, 0.96 - 0.96 * part));
  jobs.forEach((job) => job.then(() => draw(++ready / jobs.length)));
  Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 5000))]).then(async () => {
    draw(1);
    // Let the line finish if it was seen at all. From the cache the page is ready before that.
    if (performance.now() - began > 250) await new Promise((r) => setTimeout(r, 420));
    photosArrive();
    document.documentElement.classList.add("arrived");
    splash.style.animation = "none";
    await splash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease", fill: "forwards" }).finished;
    splash.remove();
    setTimeout(() => document.documentElement.classList.remove("arrived"), 1200);
    loadTheRest();
  });
}
const kept = [];
function loadTheRest() {
  getPhotoSwipe().catch(() => {});
  const names = new Set([...seedParts.map((p) => p.image), "yard-lane", ...AUCTIONS.flatMap((x) => x.photos)]);
  for (const name of names) {
    const img = new Image();
    img.src = `assets/parts/${name}-small.webp`;
    img.decode().catch(() => {});
    kept.push(img);
  }
}
