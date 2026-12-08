const base = "https://atulyaraj4358-cmd.github.io/";
// [name, icon, url, colour, screenshot file (optional, e.g. "focus.jpg")]
const sites = [
  ["My Drive", "☁️", "https://telegram-drive.atulyaraj4358.workers.dev/", "#2457d6", ""],
  ["Focus Glass", "🎯", base + "Ftracker/", "#c3342f", ""],
  ["Inkwell", "✒️", base + "Writer/", "#6b4226", ""],
  ["Print", "🖨️", base + "Print/", "#2b2b33", ""],
  ["Daily Path", "🧭", base + "Dailypath/", "#16845b", ""],
  ["My Virtual", "🪐", base + "Myvirtaual/", "#6a34b8", ""],
  ["Atulya’s Chat", "💬", base + "atulya-s_chat/", "#0e86a8", ""],
  ["Vault", "🔐", base + "Vaultatulya/", "#c56a12", ""]
];
const $ = id => document.getElementById(id);
const floats = [];

sites.forEach(([name, icon, url, colour, shot], i) => {
  const f = document.createElement("div");
  f.className = "float";
  f.textContent = icon;
  const angle = i / sites.length * Math.PI * 2;
  f.style.cssText = `background:${colour};left:calc(50% - 45px + ${Math.cos(angle) * 38}vw);top:calc(50% - 70px + ${Math.sin(angle) * 36}vh)`;
  $("cloud").append(f);
  floats.push([f, angle]);

  const card = document.createElement("button");
  card.className = "card";
  card.style.background = colour;
  card.innerHTML = (shot ? `<img src="${shot}" alt="">` : `<i>${icon}</i>`) + `<b>${name}</b><span>Open</span>`;
  card.onclick = () => {
    $("frame").src = url;
    $("tab").href = url;
    $("view").classList.add("open");
    document.body.style.overflow = "hidden";
  };
  $("track").append(card);
});

$("back").onclick = () => {
  $("view").classList.remove("open");
  document.body.style.overflow = "";
  setTimeout(() => $("frame").src = "about:blank", 600);
};

$("tag").innerHTML = [...$("tag").textContent].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("");

const watch = new IntersectionObserver(list =>
  list.forEach(e => e.target.classList.toggle("in", e.isIntersecting)), { rootMargin: "0px 0px -15% 0px" });
document.querySelectorAll("#strips h2").forEach(h => watch.observe(h));

const progress = el => Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)));

function frame(time) {
  const h = progress($("hero"));
  floats.forEach(([f, a], i) => {
    const bob = Math.sin(time / 600 + i) * 14;
    f.style.transform = `translate(${Math.cos(a) * h * 60}vw, ${Math.sin(a) * h * 60 + bob / 8}vh) rotate(${i * 40 + h * 360 + bob}deg) scale(${1 + h})`;
  });

  const move = progress($("show")) * Math.max(0, $("track").scrollWidth - innerWidth);
  $("track").style.transform = `translateX(${-move}px)`;
  let nearest = 9, colour;
  [...$("track").children].forEach((c, i) => {
    const d = (c.offsetLeft - move + c.offsetWidth / 2 - innerWidth / 2) / innerWidth;
    c.style.transform = `rotateY(${d * -35}deg) rotate(${d * 12}deg) scale(${1 - Math.min(.25, Math.abs(d) * .25)})`;
    if (Math.abs(d) < nearest) { nearest = Math.abs(d); colour = sites[i][3]; }
  });
  $("show").firstElementChild.style.background = colour + "33";
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

let n = 0;
const load = setInterval(() => {
  n += 4;
  $("percent").textContent = n + "%";
  if (n >= 100) {
    clearInterval(load);
    $("loader").classList.add("done");
  }
}, 50);
