const base = "https://atulyaraj4358-cmd.github.io/";
const sites = [
  ["My Drive", "https://telegram-drive.atulyaraj4358.workers.dev/"],
  ["Focus Glass", base + "Ftracker/"],
  ["Inkwell", base + "Writer/"],
  ["Print", base + "Print/"],
  ["Daily Path", base + "Dailypath/"],
  ["My Virtual", base + "Myvirtaual/"],
  ["Atulya’s Chat", base + "atulya-s_chat/"],
  ["Vault", base + "Vaultatulya/"]
];
const $ = id => document.getElementById(id);

// Edit these lines to change the About section
const about = {
  title: "Hi, I’m Atulya.",
  text: "I build websites from scratch and ship them live. Eight projects so far, from a file drive to a focus tracker.",
  skills: ["HTML", "CSS", "JavaScript", "Cloudflare Workers", "GitHub Pages"]
};

const phones = sites.map(([name]) => {
  const p = document.createElement("div");
  p.className = "phone";
  p.innerHTML = `<div class="screen" style="--h:${sites.findIndex(x => x[0] === name) * 45 + 210}">${name}</div>`;
  $("phones").append(p);
  return p;
});

// Live previews load after scrolling stops
let current = 0, timer, waiting = false;

function clearPreview() {
  clearTimeout(timer);
  document.querySelectorAll(".screen iframe").forEach(f => f.remove());
}
// Runs the centre phone and its two neighbours, loading them one at a time
function onScreen(p) {
  const r = p.getBoundingClientRect();
  const seen = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
  return seen > r.width * .25 && r.bottom > 0 && r.top < innerHeight;
}
const booted = new Set();
// slow connection or little memory: keep only the centre phone live
const lowPower = navigator.connection?.saveData || navigator.deviceMemory <= 2;
function showPreview() {
  const near = lowPower ? [current] : [current, current + 1, current - 1];
  const i = near.find(n => phones[n] && onScreen(phones[n]) && !phones[n].querySelector("iframe"));
  if (i === undefined) return;
  const screen = phones[i].firstChild;
  const f = document.createElement("iframe");
  const scale = screen.clientWidth / 390;
  f.sandbox = "allow-scripts allow-same-origin";
  f.tabIndex = -1;
  f.title = sites[i][0] + " preview";
  f.src = sites[i][1];
  f.style.height = screen.clientHeight / scale + "px";
  f.style.transform = `scale(${scale})`;
  screen.append(f);
  if (!booted.has(i)) {
    booted.add(i);
    const boot = document.createElement("div");
    boot.className = "boot";
    boot.innerHTML = '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M32 5 56 19v26L32 59 8 45V19Z"/><path d="M21 42 32 19l11 23M26 34h12"/></svg><b>Atulya OS</b><i></i>';
    boot.onanimationend = e => { if (e.target === boot) boot.remove(); };
    screen.append(boot);
  }
  timer = setTimeout(showPreview, 700);
}

function draw() {
  waiting = false;
  const box = $("show").getBoundingClientRect();
  const pos = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight))) * (sites.length - 1);
  phones.forEach((p, i) => {
    const d = i - pos, a = Math.min(Math.abs(d), 1);
    // 115% spacing keeps a gap, so phones never overlap
    p.style.transform = `translateX(${d * 115}%) scale(${1 - a * .18})`;
    p.style.opacity = 1 - a * .55;
    p.style.setProperty("--dim", Math.min(.62, Math.abs(d) * .62));
    p.style.visibility = Math.abs(d) > 2 ? "hidden" : "visible";
  });
  const now = Math.round(pos);
  if (now !== current) {
    current = now;
  }
  $("name").textContent = sites[now][0];
  $("count").textContent = `${String(now + 1).padStart(2, "0")} / ${String(sites.length).padStart(2, "0")}`;
  $("line").firstChild.style.transform = `scaleX(${(pos + 1) / sites.length})`;
  clearTimeout(timer);
  if (box.top < innerHeight && box.bottom > 0)
    timer = setTimeout(showPreview, 300);
}
// footer list jumps back to any project
sites.forEach(([name], i) => {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => scrollTo({ top: $("show").offsetTop + i / (sites.length - 1) * ($("show").offsetHeight - innerHeight), behavior: "smooth" });
  $("index").append(b);
});
const request = () => {
  if (!waiting) { waiting = true; requestAnimationFrame(draw); }
};
addEventListener("scroll", request, { passive: true });
addEventListener("resize", () => {
  document.querySelectorAll(".screen iframe").forEach(f => {
    const scale = f.parentNode.clientWidth / 390;
    f.style.height = f.parentNode.clientHeight / scale + "px";
    f.style.transform = `scale(${scale})`;
  });
  request();
});
draw();

$("open").onclick = () => {
  $("frame").src = $("tab").href = sites[current][1];
  $("view").classList.add("open");
};
$("back").onclick = () => {
  $("view").classList.remove("open");
  $("frame").src = "about:blank";
  request();
};

// Charging section: cable rises, phone charges, then wakes up
let screenNow = "lock";
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
  screenNow = $("display").dataset.state = b.dataset.go;
});
function charge() {
  const box = $("power").getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
  const rise = Math.min(1, p / .35);
  // turns while coming up, straightens just before going in
  const turn = Math.max(0, 1 - rise / .85);
  $("cable").style.transform = `translateY(${(1 - rise) * 60}vh) perspective(400px) rotateY(${turn * 65}deg)`;
  $("device").classList.toggle("plugged", rise === 1);
  const level = Math.round(20 + Math.min(1, Math.max(0, (p - .35) / .4)) * 80);
  $("level").textContent = level + "%";
  document.querySelector(".cell i").style.width = level + "%";
  if (p < .6) screenNow = "lock";
  $("display").dataset.state = rise < 1 ? "off" : p < .82 ? "charge" : screenNow;
  const t = new Date();
  const hh = String(t.getHours()).padStart(2, "0"), mm = String(t.getMinutes()).padStart(2, "0");
  $("small").textContent = hh + ":" + mm;
  $("now").innerHTML = `<span>${hh}</span><span>${mm}</span>`;
}
addEventListener("scroll", charge, { passive: true });
charge();
document.querySelectorAll("[data-site]").forEach(b => b.onclick = () => {
  $("frame").src = $("tab").href = sites[b.dataset.site][1];
  $("view").classList.add("open");
});

// thin progress line across the top of the page
const bar = document.createElement("div");
bar.id = "progress";
document.body.append(bar);
addEventListener("scroll", () => {
  bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
}, { passive: true });

// phones follow the finger or mouse a little, like holding them
let tilt = 0;
addEventListener("pointermove", e => {
  tilt = e.clientX / innerWidth - .5;
  $("phones").style.setProperty("--tilt", tilt * 8 + "deg");
}, { passive: true });
document.querySelectorAll("button, .cta").forEach(b => {
  b.addEventListener("pointerdown", () => b.animate([{ scale: 1 }, { scale: .94 }, { scale: 1 }], { duration: 260, easing: "ease-out" }));
});

// intro: parts float, fly together into one body, a magnetic charger clicks on, the phone turns, we zoom into its screen
const smooth = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
const PW = 240, PH = 560, TH = 28; // phone width, height and thickness in design units
// id, native size, assembled size, assembled position, floating position, start, end
const PARTS = [
  ["t-back", PW, PH, PW, PH, [0, 0, TH / 2], [-165, 0, 270], .00, .46],
  ["t-frame", PW, PH, PW, PH, [0, 0, 9], [-40, 5, 170], .06, .5],
  ["t-cams", 81, 117, 100, 145, [-45, -135, 5], [110, -120, 110], .10, .5],
  ["t-batt", 83, 212, 108, 262, [10, 70, 1], [120, 45, 40], .14, .52],
  ["t-board", 124, 212, 160, 274, [0, -45, -3], [215, -55, -30], .18, .54],
  ["t-speaker", 153, 69, 140, 63, [0, 190, -7], [150, 160, -70], .22, .55],
  ["t-screen", PW, PH, PW, PH, [0, 0, -TH / 2], [310, 8, -200], .26, .58]
].map(([id, w, h, fw, fh, F, E, s, e]) => [$(id), w, h, fw, fh, F, E, s, e]);

// the body: many thin filled rounded plates, so it looks like solid metal from every side
const caseEl = $("t-case"), SLICES = 29, slices = [];
for (let i = 0; i < SLICES; i++) {
  const s = document.createElement("i");
  s.className = "cs";
  const m = 1 - Math.abs(i - (SLICES - 1) / 2) / ((SLICES - 1) / 2);
  s.style.background = `hsl(345 ${40 + 22 * m}% ${18 + 30 * m}%)`;
  caseEl.append(s);
  slices.push(s);
}
const WALLS = ["l", "r", "t", "b"].map(n => { const w = document.createElement("i"); w.className = "cw " + n; caseEl.append(w); return w; });
const BUTTONS = [["l", -178, 24], ["l", -128, 44], ["l", -70, 44], ["r", -110, 70]].map(([side, y, h]) => {
  const b = document.createElement("i");
  b.className = "sbtn";
  caseEl.append(b);
  return [b, side === "l" ? -1 : 1, y, h];
});
const mag = $("t-mag"), MD = 150;
for (let i = 0; i < 4; i++) { const d = document.createElement("i"); d.className = "md"; d.style.setProperty("--i", i); mag.prepend(d); }
const discs = [...mag.querySelectorAll(".md")];

let K = 1;
function layout() {
  K = Math.min(innerWidth / 390, innerHeight / 844) * .72;
  const size = (el, w, h) => {
    el.style.width = w * K + "px";
    el.style.height = h * K + "px";
    el.style.marginLeft = -w * K / 2 + "px";
    el.style.marginTop = -h * K / 2 + "px";
  };
  PARTS.forEach(([el, w, h]) => size(el, w, h));
  size(caseEl, PW, PH);
  slices.forEach((s, i) => { s.style.transform = `translateZ(${(i - (SLICES - 1) / 2) * (TH - 2) / (SLICES - 1) * K}px)`; });
  const T = (TH - 2) * K;
  WALLS.forEach((w, i) => {
    const side = i < 2, ww = side ? T : PW * K * .8, wh = side ? PH * K * .9 : T;
    w.style.width = ww + "px";
    w.style.height = wh + "px";
    w.style.left = "50%";
    w.style.top = "50%";
    w.style.marginLeft = -ww / 2 + "px";
    w.style.marginTop = -wh / 2 + "px";
    w.style.transform = i === 0 ? `translateX(${-PW * K / 2}px) rotateY(90deg)` : i === 1 ? `translateX(${PW * K / 2}px) rotateY(90deg)` : i === 2 ? `translateY(${-PH * K / 2}px) rotateX(90deg)` : `translateY(${PH * K / 2}px) rotateX(90deg)`;
  });
  BUTTONS.forEach(([b, dir, y, h]) => {
    b.style.width = 7 * K + "px";
    b.style.height = h * K + "px";
    b.style.left = "50%";
    b.style.top = "50%";
    b.style.marginLeft = -3.5 * K + "px";
    b.style.marginTop = (y - h / 2 + PH / 2) * K - PH * K / 2 + "px";
    b.style.transform = `translateX(${dir * (PW / 2 + 1.2) * K}px) rotateY(90deg)`;
  });
  size(mag, MD, MD);
  discs.forEach((d, i) => { d.style.transform = `translateZ(${i * 1.1 * K}px)`; });
  mag.querySelector(".mr").style.transform = `translateZ(${4.6 * K}px)`;
  mag.querySelector(".mf").style.transform = `translateZ(${4.7 * K}px)`;
  zoom();
}

// the turn from back to front is played from pictures, so it looks identical on every phone
const FLIP_N = 49, FLIP_A = .72, FLIP_B = .84, FLIP_K0 = .72, FLIP_W = 390, FLIP_H = 804, FLIP_TOP = 40;
const useFlip = !location.search.includes("noflip");
const flipPics = [], fc = $("flipc"), fx = fc.getContext("2d");
let flipReady = false, flipLoaded = 0, flipShown = -1;
if (useFlip) {
  for (let i = 0; i < FLIP_N; i++) {
    const im = new Image();
    im.onload = () => { if (++flipLoaded === FLIP_N) { flipReady = true; zoom(); } };
    im.src = `flip/f${String(i).padStart(3, "0")}.webp`;
    flipPics.push(im);
  }
}
function drawFlip(p) {
  const i = Math.min(FLIP_N - 1, Math.max(0, Math.round((p - FLIP_A) / (FLIP_B - FLIP_A) * (FLIP_N - 1))));
  const s = K / FLIP_K0;
  const w = Math.round(FLIP_W * s), h = Math.round(FLIP_H * s);
  if (i === flipShown && fc.width === w) return;
  flipShown = i;
  fc.width = w;
  fc.height = h;
  fx.drawImage(flipPics[i], 0, 0, w, h);
  const stage = fc.parentNode.getBoundingClientRect();
  fc.style.left = stage.width / 2 - w / 2 + "px";
  fc.style.top = stage.height / 2 - (422 - FLIP_TOP) * s + "px"; // the pictures were taken with the phone 422px from the top
}
let lastMin = "";
let stageH = 0;
function zoom() {
  // keep the stage exactly as tall as what you can see, so the zoom stays centred when the browser bar hides
  if (stageH !== innerHeight) { stageH = innerHeight; $("intro2").firstElementChild.style.height = innerHeight + "px"; }
  const box = $("intro2").getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
  const pp = Math.min(1, p / .86); // the parts finish joining earlier, so no loose piece is left beside the phone
  const turn = smooth(pp, 0, .56), flip = smooth(p, .72, .84), zoomT = smooth(p, .86, 1);
  const qz = 1 - smooth(pp, .08, .54); // depth closes for every part together, so they never swap places
  PARTS.forEach(([el, w, h, fw, fh, F, E, s, e], idx) => {
    const t = smooth(pp, s, e), q = 1 - t;
    const x = (F[0] + (E[0] - F[0]) * q) * K, y = (F[1] + (E[1] - F[1]) * q) * K, z = (F[2] + (E[2] - F[2]) * qz) * K;
    const sx = 1 + (fw / w - 1) * t, sy = 1 + (fh / h - 1) * t;
    el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${12 * (1 - turn)}deg) rotateZ(${(idx % 2 ? 1 : -1) * 14 * q}deg) scale(${sx},${sy})`;
  });
  caseEl.style.visibility = p > .5 ? "visible" : "hidden";
  // magnetic charger: flies in from below, clicks onto the back glass and stays there
  const arrive = smooth(p, .57, .67), a = 1 - arrive;
  mag.style.transform = `translate3d(0,${(-8 + 520 * a) * K}px,${(TH / 2 + 220 * a) * K}px) rotateX(${55 * a}deg)`;
  mag.style.visibility = p > .565 ? "visible" : "hidden";
  mag.classList.toggle("snap", p > .67);
  if (p > .67 && !mag.dataset.buzz) { mag.dataset.buzz = 1; navigator.vibrate?.(30); }
  if (p < .6) delete mag.dataset.buzz;
  const full = Math.max(innerWidth / (PW * K * .94), innerHeight / (PH * K * .94));
  const base = .55 + .45 * turn;
  $("rig").style.transform = `rotateX(${10 * (1 - turn)}deg) rotateY(${-30 * (1 - turn) + 180 * flip}deg)`;
  $("asm").style.transform = `scale(${base * (1 + (full / base - 1) * zoomT)})`;
  const flipping = useFlip && flipReady && p >= FLIP_A && p <= FLIP_B;
  fc.style.visibility = flipping ? "visible" : "hidden";
  $("asm").style.visibility = flipping ? "hidden" : "visible";
  if (flipping) drawFlip(p); else flipShown = -1;
  const scr = $("t-screen");
  scr.classList.toggle("on", p > .86);
  scr.classList.toggle("lock", p > .94);
  const now = new Date(), min = now.getHours() + ":" + now.getMinutes();
  if (min !== lastMin) {
    lastMin = min;
    $("ck").textContent = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false }).replace(/^0/, "");
    $("dt").textContent = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  }
  document.querySelector(".hint2").style.opacity = 1 - p * 6;
}
addEventListener("scroll", zoom, { passive: true });
addEventListener("resize", layout);
layout();

// scene: the whole film as still pictures, played and blended by the scroll (no video element)
const FRAMES = 258, FPS = 10, pics = [];
const cv = $("reel"), cx = cv.getContext("2d");
// scroll position -> second of the film: slow opening, long middle, quicker finish
const knotP = [0, .2, .58, .78, 1], knotT = [0, 6, 14, 20, 25.0];
function filmTime(p) {
  for (let k = 1; k < knotP.length; k++)
    if (p <= knotP[k]) return knotT[k - 1] + (p - knotP[k - 1]) / (knotP[k] - knotP[k - 1]) * (knotT[k] - knotT[k - 1]);
  return knotT[knotT.length - 1];
}
let queued = false, next = 0, last = "";
function loadMore() {
  while (next < FRAMES && loading < 8) {
    const k = next++, im = new Image();
    loading++;
    im.onload = im.onerror = () => { loading--; askScene(); loadMore(); };
    im.src = `frames/f${String(k + 1).padStart(3, "0")}.jpg`;
    pics[k] = im;
  }
}
let loading = 0;
loadMore();
const ready = k => pics[k] && pics[k].complete && pics[k].naturalWidth;
function pick(k) { while (k > 0 && !ready(k)) k--; return ready(k) ? pics[k] : null; }
function cover(im, alpha) {
  const s = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight);
  const w = im.naturalWidth * s, h = im.naturalHeight * s;
  cx.globalAlpha = alpha;
  cx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
}
function sceneFrame() {
  queued = false;
  const box = $("scene").getBoundingClientRect();
  // the film layer overlaps the end of the intro, so keep it hidden until it is really its turn
  $("scene").firstElementChild.style.visibility = box.top > 1 ? "hidden" : "visible";
  if (box.bottom < -50 || box.top > innerHeight + 50) return;
  const p = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
  const f = Math.min(FRAMES - 1.001, filmTime(p) * FPS), i = Math.floor(f), frac = f - i;
  const key = i + ":" + frac.toFixed(2) + ":" + (pics[i] && pics[i].complete) + (pics[i + 1] && pics[i + 1].complete);
  if (key !== last) {
    last = key;
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
    const a = pick(i), b = ready(i + 1) ? pics[i + 1] : null;
    if (a) { cover(a, 1); if (b && frac > .02) cover(b, frac); cx.globalAlpha = 1; }
  }
  cv.style.opacity = Math.min(1, p * 40);
  $("scene").firstElementChild.style.background = `rgba(7,8,10,${Math.min(1, p * 40)})`;
  $("sceneEnd").style.opacity = Math.max(0, (p - .93) * 14);
  $("sceneEnd").style.pointerEvents = p > .96 ? "auto" : "none";
}
function askScene() { if (!queued) { queued = true; requestAnimationFrame(sceneFrame); } }
addEventListener("scroll", askScene, { passive: true });
addEventListener("resize", () => { last = ""; askScene(); });
sceneFrame();

// about section content
$("aboutTitle").textContent = about.title;
$("aboutText").textContent = about.text;
about.skills.forEach(k => {
  const li = document.createElement("li");
  li.textContent = k;
  $("skills").append(li);
});
const reveal = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle("show", e.isIntersecting)), { threshold: .2 });
reveal.observe($("about"));
reveal.observe(document.querySelector("#contact h2"));
document.querySelector("#contact h2").classList.add("reveal");

// small buzz when the charger clicks in
let wasPlugged = false;
addEventListener("scroll", () => {
  const now = $("device").classList.contains("plugged");
  if (now && !wasPlugged) navigator.vibrate?.(35);
  wasPlugged = now;
}, { passive: true });

// ---- details, search, language, confetti, counters, spotlight ----
const info = [
  ["A private drive with login, uploads and downloads in parts.", ["Cloudflare Workers", "Auth"]],
  ["A camera-based focus tracker with XP and streaks.", ["JavaScript", "Camera"]],
  ["A quiet writing space protected by a PIN.", ["JavaScript", "GitHub Pages"]],
  ["A live project by Atulya.", ["Web"]],
  ["A live project by Atulya.", ["Web"]],
  ["A live project by Atulya.", ["Web"]],
  ["Atulya’s chat project.", ["Web"]],
  ["Atulya’s vault project.", ["Web"]]
];
function openSite(i) {
  $("frame").src = $("tab").href = sites[i][1];
  $("view").classList.add("open");
}
phones.forEach((p, i) => p.addEventListener("click", () => {
  $("sName").textContent = sites[i][0];
  $("sDesc").textContent = info[i][0];
  $("sTags").innerHTML = info[i][1].map(t => `<li>${t}</li>`).join("");
  $("sOpen").onclick = () => { $("sheet").classList.remove("up"); openSite(i); };
  $("sheet").classList.add("up");
}));
$("sClose").onclick = () => $("sheet").classList.remove("up");

// command menu: Ctrl/Cmd+K, "/" or the search button
const actions = sites.map(([n], i) => [n, () => openSite(i)])
  .concat([["Email Atulya", () => location.href = "mailto:atulyaraj4343@gmail.com"],
           ["Instagram", () => open("https://www.instagram.com/the_atulya_04/", "_blank")]]);
function fillCmd() {
  const q = $("cmdIn").value.toLowerCase();
  $("cmdList").innerHTML = "";
  actions.filter(a => a[0].toLowerCase().includes(q)).forEach((a, k) => {
    const li = document.createElement("li");
    li.textContent = a[0];
    li.className = k ? "" : "on";
    li.onclick = () => { closeCmd(); a[1](); };
    $("cmdList").append(li);
  });
}
const closeCmd = () => $("cmd").classList.remove("on");
function openCmd() { $("cmd").classList.add("on"); $("cmdIn").value = ""; fillCmd(); $("cmdIn").focus(); }
$("cmdBtn").onclick = openCmd;
$("cmdIn").oninput = fillCmd;
$("cmd").onclick = e => { if (e.target === $("cmd")) closeCmd(); };
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); }
  else if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); openCmd(); }
  else if (e.key === "Escape") { closeCmd(); $("sheet").classList.remove("up"); }
  else if (e.key === "Enter" && $("cmd").classList.contains("on")) document.querySelector("#cmdList .on")?.click();
});

// English / Hindi
const words = {
  work: ["Work", "काम"], about: ["About", "परिचय"], contact: ["Contact", "संपर्क"],
  open: ["Open to opportunities", "नए अवसरों के लिए उपलब्ध"],
  sub: ["Eight web projects designed and built by Atulya.", "आतुल्य के बनाए आठ वेब प्रोजेक्ट।"],
  view: ["View the work", "काम देखें"], power: ["Scroll to power on", "चालू करने के लिए स्क्रॉल करें"],
  openSite: ["Open website", "वेबसाइट खोलें"], connect: ["Let’s connect.", "आइए जुड़ें।"]
};
let hindi = false;
$("lang").onclick = () => {
  hindi = !hindi;
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = words[el.dataset.t][+hindi]);
  $("lang").textContent = hindi ? "EN" : "हिं";
  document.documentElement.lang = hindi ? "hi" : "en";
};

// confetti and a message when the battery reaches 100%
let celebrated = false;
addEventListener("scroll", () => {
  if (celebrated || $("level").textContent !== "100%") return;
  celebrated = true;
  $("toast").textContent = "Battery full ⚡ Thanks for scrolling!";
  $("toast").classList.add("on");
  setTimeout(() => $("toast").classList.remove("on"), 3500);
  for (let k = 0; k < 40; k++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.cssText = `left:${50 + (Math.random() - .5) * 20}%;background:hsl(${Math.random() * 360} 90% 60%)`;
    document.body.append(c);
    c.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${(Math.random() - .5) * 90}vw,${60 + Math.random() * 40}vh) rotate(${Math.random() * 900}deg)`, opacity: 0 }],
      { duration: 1800 + Math.random() * 900, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => c.remove();
  }
}, { passive: true });

// numbers count up when they come into view
const count = new IntersectionObserver(l => l.forEach(e => {
  if (!e.isIntersecting) return;
  count.unobserve(e.target);
  const end = +e.target.dataset.n;
  let v = 0;
  const step = setInterval(() => { e.target.textContent = v; if (v++ >= end) clearInterval(step); }, 160);
}));
document.querySelectorAll("[data-n]").forEach(n => count.observe(n));

// soft spotlight that follows a mouse (not on touch screens)
if (matchMedia("(pointer:fine)").matches) {
  addEventListener("pointermove", e => $("spot").style.transform = `translate(${e.clientX - 300}px,${e.clientY - 300}px)`, { passive: true });
} else $("spot").remove();

// real load time, measured in this browser
addEventListener("load", () => setTimeout(() => {
  const n = performance.getEntriesByType("navigation")[0];
  if (n) $("speed").textContent = `⚡ Loaded in ${Math.round(n.loadEventEnd)} ms`;
}, 0));
