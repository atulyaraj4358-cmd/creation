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

// intro: the camera zooms into a phone, whose screen becomes the page
function zoom() {
  const box = $("intro").getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
  const z = $("zoom"), full = Math.max(innerWidth / 180, innerHeight / 390) * 1.08;
  z.style.transform = `scale(${1 + (full - 1) * p * p * (3 - 2 * p)})`;
  z.style.opacity = p > .92 ? (1 - p) * 12 : 1;
  document.querySelector(".hint").style.opacity = 1 - p * 6;
}
addEventListener("scroll", zoom, { passive: true });
addEventListener("resize", zoom);
zoom();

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
