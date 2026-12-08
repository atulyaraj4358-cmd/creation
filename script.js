// Add a new website by adding one line here: [name, icon, url]
const sites = [
  ["My Drive", "☁️", "https://telegram-drive.atulyaraj4358.workers.dev/"],
  ["Focus Glass", "🎯", "https://atulyaraj4358-cmd.github.io/Ftracker/"],
  ["Inkwell", "✒️", "https://atulyaraj4358-cmd.github.io/Writer/"],
  ["Print", "🖨️", "https://atulyaraj4358-cmd.github.io/Print/"],
  ["Daily Path", "🧭", "https://atulyaraj4358-cmd.github.io/Dailypath/"],
  ["My Virtual", "🪐", "https://atulyaraj4358-cmd.github.io/Myvirtaual/"],
  ["Atulya’s Chat", "💬", "https://atulyaraj4358-cmd.github.io/atulya-s_chat/"],
  ["Vault", "🔐", "https://atulyaraj4358-cmd.github.io/Vaultatulya/"]
];
const $ = id => document.getElementById(id);

$("title").setAttribute("aria-label", "Atulya OS");
$("title").innerHTML = [..."Atulya OS"].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("");

const watcher = new IntersectionObserver(list =>
  list.forEach(e => e.target.classList.toggle("show", e.isIntersecting)), { threshold: .15 });

sites.forEach(([name, icon, url], i) => {
  const card = document.createElement("button");
  card.className = "card reveal";
  card.style.transitionDelay = (i % 2) * .1 + "s";
  card.innerHTML = `<span class="icon" style="--h:${i * 47}">${icon}</span><b>${name}</b>`;
  card.onclick = e => {
    const box = card.getBoundingClientRect();
    $("view").style.setProperty("--px", (e.clientX || box.x + box.width / 2) + "px");
    $("view").style.setProperty("--py", (e.clientY || box.y + box.height / 2) + "px");
    $("name").textContent = name;
    $("tab").href = url;
    $("frame").src = url;
    $("view").classList.add("open");
    $("view").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  $("grid").append(card);
  watcher.observe(card);
});
watcher.observe($("about"));

$("back").onclick = () => {
  $("view").classList.remove("open");
  $("view").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  setTimeout(() => $("frame").src = "about:blank", 700);
};

$("search").oninput = e => {
  const q = e.target.value.toLowerCase();
  let found = 0;
  document.querySelectorAll(".card").forEach(c => {
    c.hidden = !c.textContent.toLowerCase().includes(q);
    if (!c.hidden) found++;
  });
  $("empty").hidden = found > 0;
};

addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("progress").style.transform = `scaleX(${max ? scrollY / max : 0})`;
  $("title").style.translate = `0 ${scrollY * .35}px`;
  $("title").style.opacity = 1 - scrollY / 600;
}, { passive: true });

addEventListener("pointermove", e => {
  document.querySelectorAll(".orb").forEach((o, i) => {
    o.style.setProperty("--x", (e.clientX / innerWidth - .5) * (i + 1) * 40 + "px");
    o.style.setProperty("--y", (e.clientY / innerHeight - .5) * (i + 1) * 40 + "px");
  });
});

const tick = () => $("clock").textContent = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
tick();
setInterval(tick, 1000);
