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

const phones = sites.map(([name]) => {
  const p = document.createElement("div");
  p.className = "phone";
  p.innerHTML = `<div class="screen">${name}</div>`;
  $("phones").append(p);
  return p;
});

// Only one live preview, loaded after scrolling stops, so the page stays smooth
let current = 0, timer, waiting = false;

function clearPreview() {
  clearTimeout(timer);
  document.querySelectorAll(".screen iframe").forEach(f => f.remove());
}
function showPreview() {
  const screen = phones[current].firstChild;
  const f = document.createElement("iframe");
  f.sandbox = "allow-scripts allow-same-origin";
  f.tabIndex = -1;
  f.title = sites[current][0] + " preview";
  f.src = sites[current][1];
  f.style.transform = `scale(${screen.clientWidth / 390})`;
  screen.append(f);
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
    p.style.visibility = Math.abs(d) > 2 ? "hidden" : "visible";
  });
  const now = Math.round(pos);
  if (now !== current) {
    current = now;
    clearPreview();
  }
  $("name").textContent = sites[now][0];
  clearTimeout(timer);
  if (box.top < innerHeight && box.bottom > 0 && !phones[now].querySelector("iframe"))
    timer = setTimeout(showPreview, 500);
}
const request = () => {
  if (!waiting) { waiting = true; requestAnimationFrame(draw); }
};
addEventListener("scroll", request, { passive: true });
addEventListener("resize", () => { clearPreview(); request(); });
draw();

$("open").onclick = () => {
  $("frame").src = $("tab").href = sites[current][1];
  clearPreview();
  $("view").classList.add("open");
};
$("back").onclick = () => {
  $("view").classList.remove("open");
  $("frame").src = "about:blank";
  request();
};
