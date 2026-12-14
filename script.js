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

// intro: the phone screen fills the whole page as you scroll
function zoom() {
  const box = $("intro2").getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
  const full = Math.max(innerWidth / 180, innerHeight / 390) * 1.08;
  $("phone2").style.transform = `scale(${1 + (full - 1) * p * p * (3 - 2 * p)})`;
  $("phone2").style.opacity = p > .92 ? (1 - p) * 12 : 1;
  $("phone2").style.setProperty("--p", p);
  document.querySelector(".hint2").style.opacity = 1 - p * 6;
}
addEventListener("scroll", zoom, { passive: true });
addEventListener("resize", zoom);
zoom();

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
// tappable orbs: positions measured on each film frame (source picture is 1280x720)
const TRACK = {"204":[[562,61],[749,82],[749,82],[833,292],[751,345],[677,370],[539,346],[509,101]],"205":[[517,96],[704,63],[760,95],[798,270],[741,349],[676,374],[575,380],[480,145]],"206":[[528,89],[716,68],[768,105],[789,281],[737,352],[676,375],[558,366],[486,135]],"207":[[546,78],[734,80],[782,122],[777,308],[724,360],[676,375],[537,348],[497,119]],"208":[[568,68],[755,95],[795,144],[767,328],[767,328],[714,366],[515,332],[476,154]],"209":[[541,80],[732,81],[781,122],[789,301],[740,352],[681,374],[538,353],[494,124]],"210":[[567,67],[755,96],[797,144],[770,323],[714,364],[641,368],[567,384],[513,102]],"211":[[536,82],[725,73],[776,113],[792,298],[747,341],[683,371],[539,349],[489,126]],"212":[[515,93],[759,91],[759,91],[805,264],[711,357],[711,357],[569,361],[515,93]],"213":[[539,73],[730,67],[779,108],[793,288],[745,338],[681,365],[542,345],[493,115]],"214":[[565,58],[756,83],[797,130],[775,310],[775,310],[649,366],[517,324],[474,146]],"215":[[541,67],[733,65],[784,109],[793,287],[745,336],[678,363],[541,341],[493,112]],"216":[[512,91],[756,80],[798,131],[774,309],[717,349],[717,349],[516,321],[512,91]],"217":[[535,76],[722,63],[774,101],[805,246],[750,326],[687,356],[549,341],[491,120]],"218":[[557,72],[734,76],[784,116],[794,299],[732,333],[665,354],[541,350],[510,111]]};
let activeOrb = -1;
const orbEls = Array.from({ length: 8 }, (_, i) => {
  const b = document.createElement("button");
  b.className = "orb";
  b.dataset.name = sites[i][0];
  b.setAttribute("aria-label", "Open " + sites[i][0]);
  b.onclick = () => {
    if (activeOrb === i) { openSite(i); return; }
    activeOrb = i;
    navigator.vibrate?.(15);
    orbEls.forEach((e, k) => e.classList.toggle("on", k === i));
  };
  $("orbs").append(b);
  return b;
});
function placeOrbs(n) {
  const w = cv.width || innerWidth, h = cv.height || innerHeight;
  const s = Math.max(w / 1280, h / 720), ox = (w - 1280 * s) / 2, oy = (h - 720 * s) / 2;
  const lo = Math.min(217.9, Math.max(204, n)), k = Math.floor(lo), t = lo - k;
  const A = TRACK[k], B = TRACK[k + 1] || A;
  const a = Math.min(1, Math.max(0, (n - 204) / 2)) * Math.min(1, Math.max(0, (217.5 - n) / 1.5));
  $("orbs").style.opacity = a;
  $("orbs").style.pointerEvents = a > .6 ? "auto" : "none";
  if (a <= 0 && activeOrb >= 0) { activeOrb = -1; orbEls.forEach(e => e.classList.remove("on")); }
  orbEls.forEach((el, i) => {
    const x = ox + (A[i][0] + (B[i][0] - A[i][0]) * t) * s, y = oy + (A[i][1] + (B[i][1] - A[i][1]) * t) * s;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.classList.toggle("l", x > w * .62);
    el.classList.toggle("r", x < w * .38);
    el.classList.toggle("d", y < 190);
  });
}
function sceneFrame() {
  queued = false;
  const box = $("scene").getBoundingClientRect();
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
  cv.style.opacity = Math.min(1, p * 20);
  placeOrbs(f + 1);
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
