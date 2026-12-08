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

// Load live previews only for nearby phones, so the page stays smooth
function preview(i, on) {
  const screen = phones[i].firstChild;
  let f = screen.querySelector("iframe");
  if (on && !f) {
    f = document.createElement("iframe");
    f.sandbox = "allow-scripts allow-same-origin";
    f.tabIndex = -1;
    f.title = sites[i][0] + " preview";
    f.src = sites[i][1];
    screen.append(f);
  }
  if (!on && f) f.remove();
  else if (f) f.style.transform = `scale(${screen.clientWidth / 390})`;
}

let current = -1, smooth = 0, px = 0;
addEventListener("pointermove", e => px = e.clientX / innerWidth - .5);

// Soft moving light, drawn on the GPU
const canvas = $("bg"), gl = canvas.getContext("webgl");
let clock;
if (gl) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}"],
   [gl.FRAGMENT_SHADER, `precision mediump float;uniform float t;
    void main(){vec2 u=gl_FragCoord.xy/250.;
    for(float i=1.;i<5.;i++)u+=.5/i*sin(i*u.yx+t*.25+i);
    float a=pow(.5+.5*sin(u.x+u.y),3.);float b=pow(.5+.5*cos(u.x-u.y),4.);
    gl_FragColor=vec4(vec3(.02,.027,.047)+a*vec3(.03,.1,.22)+b*vec3(.13,.04,.17),1);}`]
  ].forEach(([type, code]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(program, s);
  });
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  clock = gl.getUniformLocation(program, "t");
}

function frame(time) {
  if (gl) {
    if (canvas.width !== innerWidth) { canvas.width = innerWidth; canvas.height = innerHeight; gl.viewport(0, 0, innerWidth, innerHeight); }
    gl.uniform1f(clock, time / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const box = $("show").getBoundingClientRect();
  const target = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight))) * (sites.length - 1);
  smooth += (target - smooth) * .08;
  phones.forEach((p, i) => {
    const d = i - smooth, a = Math.min(Math.abs(d), 3);
    p.style.transform = `translateX(${d * 62}%) translateZ(${-a * 260}px) rotateY(${Math.max(-1, Math.min(1, d)) * -38 + px * 14}deg)`;
    p.style.opacity = Math.max(0, 1 - a * .35);
    p.style.zIndex = 100 - Math.round(a * 10);
  });
  const now = Math.round(smooth);
  const visible = box.top < innerHeight && box.bottom > 0 && !$("view").classList.contains("open");
  if (now !== current) {
    current = now;
    $("name").textContent = sites[now][0];
    $("name").classList.remove("swap");
    void $("name").offsetWidth;
    $("name").classList.add("swap");
  }
  phones.forEach((_, i) => preview(i, visible && Math.abs(i - now) <= 1));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

$("open").onclick = () => {
  $("frame").src = $("tab").href = sites[current][1];
  $("view").classList.add("open");
};
$("back").onclick = () => {
  $("view").classList.remove("open");
  $("frame").src = "about:blank";
};
