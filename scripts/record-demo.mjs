// npm install --no-save --package-lock=false playwright ffmpeg-static @napi-rs/canvas
// npm run demo:recorrido  (otra terminal)
// node scripts/record-demo.mjs 1 2  |  node scripts/record-demo.mjs  |  node scripts/record-demo.mjs --join
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, renameSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { resolve } from "node:path";
const req = createRequire(import.meta.url);
// Los paquetes de edición se instalan solo cuando se quiere grabar.
const dependency = (name) => req(name);
const { chromium } = dependency("playwright");
const { createCanvas, loadImage } = dependency("@napi-rs/canvas");
const ff = dependency("ffmpeg-static");
execFileSync(ff, ["-version"]);
const base = "http://127.0.0.1:4212/",
  dir = "demo/scenes";
mkdirSync(dir, { recursive: true });
const durations = [30, 15, 35, 20, 20, 35, 30, 40, 20, 30];
const titles = [
  "Una idea para transformar el barrio",
  "Tres perfiles, una misma causa",
  "EcoRitmo  /  Del plan a la Escuela",
  "Fundación  /  El Sello Renova",
  "Donante  /  Tambores para el cambio",
  "Stellar Testnet  /  Fondos en custodia",
  "Evidencias  /  La huella de cada entrega",
  "Hito 2  /  El sonido llegó primero",
  "Tres pagos  /  Rendición de cuentas",
  "Mi impacto  /  Resultados validados",
];
const num = (i) => String(i).padStart(2, "0");
const args = process.argv.slice(2);
function joinClips() {
  const list = durations
    .map((_, i) => "file '" + num(i + 1) + ".mp4'")
    .join("\n");
  writeFileSync(dir + "/clips.txt", list);
  execFileSync(ff, [
    "-v",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    dir + "/clips.txt",
    "-c",
    "copy",
    "-movflags",
    "+faststart",
    "demo/renova-ritmo-final.mp4",
  ]);
}
if (args.includes("--join")) {
  joinClips();
  process.exit();
}
if (args.some((n) => !Number.isInteger(+n) || +n < 1 || +n > 10))
  throw Error("Selecciona escenas del 1 al 10");
const browser = await chromium.launch({ channel: "chrome" });
const screen = createCanvas(1920, 1080),
  ctx = screen.getContext("2d");
ctx.scale(1.5, 1.5);
const sel = (a) => '[data-a="' + a + '"]';
async function record(id) {
  const name = dir + "/" + num(id),
    total = durations[id - 1] * 30;
  const p = await browser.newPage({
    viewport: { width: 1280, height: 680 },
    deviceScaleFactor: 1.5,
    locale: "es-CO",
  });
  p.setDefaultTimeout(5500);
  const enc = spawn(
    ff,
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      "30",
      "-vcodec",
      "mjpeg",
      "-i",
      "-",
      "-vf",
      "format=yuv420p,fade=in:s=0:n=6,fade=out:s=" + (total - 6) + ":n=6",
      "-c:v",
      "libx264",
      "-threads",
      "5",
      "-preset",
      "veryfast",
      "-crf",
      "16",
      "-movflags",
      "+faststart",
      name + ".tmp.mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = once(enc, "close");
  let tick = 0,
    x = 1150,
    y = 582,
    top = 0,
    img,
    cache,
    sticky = 0;
  const wait = (t) => p.waitForTimeout(t);
  const at = (s) => p.locator(s).first();
  async function snap(full = true) {
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await wait(50);
    img = await loadImage(await p.screenshot({ fullPage: full, type: "png" }));
    sticky = await p.evaluate(() => {
      let h = document.querySelector("body>header");
      return h && getComputedStyle(h).position === "sticky"
        ? h.offsetHeight
        : 0;
    });
    top = Math.min(top, img.height / 1.5 - 680);
    cache = null;
  }
  async function open(path) {
    await p.goto("about:blank");
    await p.goto(base + path);
    await p.waitForSelector("h1,main h2");
    if (path === "jurado-rest")
      await p.addStyleTag({
        content:
          "body>header{padding:8px 0}header img{width:146px}section{padding:10px 0;min-height:414px}aside:not(.photo){padding:23px}details p{font-size:16px}.note{margin-top:8px}.dots{margin-bottom:5px}footer{padding:6px 0}",
      });
    await p.evaluate(() => document.fonts.ready);
    await wait(670);
    top = 0;
    await snap();
  }
  async function frame(r = -1) {
    if (!cache || r >= 0) {
      ctx.fillStyle = "#f8faf4";
      ctx.fillRect(0, 0, 1280, 720);
      ctx.drawImage(img, 0, Math.round(top * 1.5), 1920, 1020, 0, 0, 1280, 680);
      if (sticky && top > 0)
        ctx.drawImage(img, 0, 0, 1920, sticky * 1.5, 0, 0, 1280, sticky);
      ctx.fillStyle = "#073e32";
      ctx.fillRect(0, 680, 1280, 40);
      ctx.font = "bold 16px Arial";
      ctx.fillStyle = "#ffcf68";
      ctx.fillText("RENOVA RITMO     /     " + num(id), 44, 706);
      ctx.fillStyle = "#fff";
      ctx.fillText(titles[id - 1], 266, 706);
      ctx.fillStyle = "#afe5ca";
      ctx.font = "15px Arial";
      ctx.fillText("Stellar Testnet   ·   Demo", 1065, 706);
      const circle = (radius, color) => {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      };
      if (r >= 0)
        circle(13 + r * 25, "rgba(249,167,24," + (1 - r) * 0.48 + ")");
      circle(15, "rgba(248,176,41,.32)");
      circle(8, "#134134");
      circle(6, "#fff");
      circle(4, "#ffbc34");
      cache = screen.toBuffer("image/jpeg", 95);
    }
    if (!enc.stdin.write(cache)) await once(enc.stdin, "drain");
    tick++;
  }
  async function hold(t) {
    while (tick < Math.round(t * 30)) await frame();
  }
  async function move(t, X = x, Y = y, T = top) {
    const end = Math.round(t * 30),
      start = tick,
      a = x,
      b = y,
      c = top;
    if (end <= start) throw Error("Revisar tiempo " + t + " en " + id);
    T = Math.max(0, Math.min(T, img.height / 1.5 - 680));
    while (tick < end) {
      let k = (tick + 1 - start) / (end - start);
      k = k * k * (3 - 2 * k);
      x = a + (X - a) * k;
      y = b + (Y - b) * k;
      top = c + (T - c) * k;
      cache = null;
      await frame();
    }
  }
  async function point(t, s, click = false) {
    const el = at(s),
      q = await el.evaluate((e) => {
        const b = e.getBoundingClientRect();
        return [b.x + b.width * 0.5, b.y + b.height * 0.5 + scrollY];
      });
    const target =
      q[1] - top < sticky + 18 || q[1] - top > 646 ? q[1] - 350 : top;
    const pos = Math.max(0, Math.min(target, img.height / 1.5 - 680));
    await move(t, q[0], q[1] - pos, pos);
    if (click) {
      for (let i = 0; i < 12; i++) await frame(i / 12);
      await el.click();
      await wait(735);
      await snap(!(await p.locator("dialog[open]").count()));
    } else {
      await el.hover();
      await wait(310);
      await snap();
    }
  }
  async function step(n) {
    for (let i = 1; i < n; i++) await p.keyboard.press("ArrowRight");
    await wait(620);
    await snap();
  }
  async function next(ms = 500) {
    await p.keyboard.press("ArrowRight");
    await wait(ms);
    top = 0;
    await snap();
  }
  try {
    if (id === 1) {
      await open("");
      await hold(8);
      await move(10, 925, 452);
      await hold(18);
      await move(21, 105, 365, 500);
      await hold(28);
    }
    if (id === 2) {
      await open("");
      top = img.height / 1.5 - 680;
      x = 105;
      y = 365;
      await point(1.2, sel("switch:route"));
      await hold(4.6);
      await point(5.8, sel("switch:explore"));
      await hold(9.4);
      await point(10.6, sel("switch:foundation"));
    }
    if (id === 3) {
      await open("#route/inicio");
      await hold(3);
      await move(4.3, 892, 312, 355);
      await hold(6);
      await point(7, sel("jump:orgPlan"), true);
      await move(8.6, 972, 265, 790);
      await point(9.4, ".planPreview summary", true);
      await move(11, 1092, 465, 865);
      await hold(14);
      await point(15.5, sel("jump:school"), true);
      const sy = await at("#school").evaluate(
        (e) => e.getBoundingClientRect().top + scrollY,
      );
      await move(17.2, 1012, 282, sy - 100);
      await hold(20);
      await move(22, 1056, 427, sy + 182);
      await hold(26);
      await point(27.7, sel("jump:orgDocs"), true);
      await move(30, 1035, 430, img.height);
      await hold(34);
    }
    if (id === 4) {
      await open("#foundation/orgs/aprendizaje");
      await hold(2.7);
      await move(4.6, 1000, 253, 1270);
      await hold(8.7);
      await move(10.4, 983, 438, 2455);
      await hold(12.4);
      await point(14.5, sel("jump:sealDecision"), true);
      await move(16.7, 1054, 350, img.height);
      await point(18, sel("seal"));
    }
    if (id === 5) {
      await open("#explore");
      await hold(2);
      await move(3.5, 482, 345, 90);
      await hold(5);
      await point(6.4, sel("pick:ecoritmo"), true);
      await p.waitForURL(/campaign/);
      top = 0;
      cache = null;
      await hold(10);
      await move(12, 1052, 347, 1170);
      await hold(15);
      await move(17, 770, 527, 1215);
    }
    if (id >= 6 && id <= 9) {
      await open("jurado-rest");
      // Freeze the real confetti between captures, independent of encoding speed.
      const celebrate = async () => {
        await p.keyboard.press("ArrowRight");
        await p.evaluate(() =>
          document.getAnimations().forEach((a) => {
            a.pause();
            a.currentTime = 0;
          }),
        );
        for (let j = 0; j < 69; j++) {
          await p.evaluate(
            (t) => document.getAnimations().forEach((a) => (a.currentTime = t)),
            (j * 1000) / 30,
          );
          img = await loadImage(
            await p.screenshot({ type: "jpeg", quality: 96 }),
          );
          cache = null;
          await frame();
        }
        await p.evaluate(() =>
          document.getAnimations().forEach((a) => a.finish()),
        );
        await wait(100);
        await snap();
      };
      if (id === 6) {
        await hold(1);
        await next();
        await hold(2.2);
        await next();
        await hold(3.6);
        await next();
        await hold(8);
        await move(9.4, 1097, 320);
        await hold(16);
        await next();
        await hold(20);
        await move(21.5, 1035, 436);
        await hold(26);
        await celebrate();
        await move(30, 1128, 320);
      }
      if (id === 7) {
        await step(7);
        await hold(2);
        await move(3.2, 1032, 235);
        await hold(4.7);
        await point(6, 'summary:has-text("Ver soporte")', true);
        await hold(9);
        await move(10, 954, 450);
        await hold(11.4);
        await point(12.3, 'summary:has-text("Ver soporte")', true);
        await point(13.7, 'summary:has-text("Cómo se prueba")', true);
        await hold(23);
        await point(24.2, 'summary:has-text("Cómo se prueba")', true);
        await point(26, "code");
      }
      if (id === 8) {
        await step(8);
        await hold(4);
        await move(5.5, 1110, 293);
        await hold(13);
        await celebrate();
        await hold(17);
        await move(18.6, 1050, 272);
        await hold(22);
        await point(23, ".links a:first-child");
        await hold(24);
        await point(25, ".links a:nth-child(2)");
        await hold(27);
        await point(28, ".links a:last-child");
        await hold(29);
        for (let i = 0; i < 12; i++) await frame(i / 12);
        const url = await at(".links a:last-child").getAttribute("href");
        if (
          !url.startsWith("https://stellar.expert/explorer/testnet/tx/43086a79")
        )
          throw Error("Pago inesperado");
        try {
          await p.goto(url, { timeout: 14000, waitUntil: "domcontentloaded" });
          await p
            .getByText(/Successful|Exitosa/)
            .first()
            .waitFor({ timeout: 10000 });
          await wait(1700);
          await snap(false);
          console.log("Stellar Expert OK");
        } catch {
          const { pathToFileURL } = await import("node:url");
          await p.goto(pathToFileURL(resolve("demo/ensayo-rest.html")).href);
          await wait(600);
          await snap();
          console.log("Informe de respaldo");
        }
        await move(31, 748, 215);
      }
      if (id === 9) {
        await step(10);
        await hold(1.6);
        await next();
        await hold(3.1);
        await celebrate();
        await hold(7.3);
        await next();
        await hold(8.6);
        await next();
        await hold(10);
        await celebrate();
        await hold(15);
        await point(16.6, "#next");
      }
    }
    if (id === 10) {
      await open("#impact");
      await point(1.5, sel("persona:0"), true);
      await move(3.5, 912, 410, 385);
      await hold(5.4);
      await point(6.5, sel("seeOutcomes"), true);
      await move(8.6, 1060, 260, 1180);
      await hold(15);
      await point(16.7, '[data-a^="voucher:"]', true);
      await hold(21.8);
      await open("");
      await move(23.3, 1120, 557);
      await hold(27.8);
      await move(28, 1107, 554);
    }
    await hold(total / 30);
    enc.stdin.end();
    const [status] = await done;
    if (status !== 0 || tick !== total)
      throw Error("Exportación incompleta " + id);
    renameSync(name + ".tmp.mp4", name + ".mp4");
    console.log(name, tick, "frames");
  } finally {
    if (!enc.stdin.writableEnded) enc.kill();
    await p.close();
  }
}
try {
  for (const n of args.length
    ? args.map(Number)
    : durations.map((_, i) => i + 1))
    await record(n);
} finally {
  await browser.close();
}
if (!args.length) joinClips();
