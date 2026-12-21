import { restore, checkpoint } from "../lib/storage.js";
import { sealPage } from "../lib/seal-page.js";
import { pitchPage, auditPolicy } from "../lib/public-audit.js";
import { createServer, request } from "node:http";
import { fork } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const config = process.env;
if (config.RENDER && !config.DATABASE_URL) throw Error("Render requiere PostgreSQL");
const port = Number(config.PORT || (config.SPACE_HOST ? 7860 : 4280));
const hosted = Boolean(config.RAILWAY_SERVICE_ID);
const origin = config.RENOVA_ORIGIN || config.RENDER_EXTERNAL_URL || (config.SPACE_HOST && "https://" + config.SPACE_HOST) ||
  (config.RAILWAY_PUBLIC_DOMAIN ? "https://" + config.RAILWAY_PUBLIC_DOMAIN : "http://127.0.0.1:" + port);
const url = new URL(origin);
const local = origin === "http://127.0.0.1:" + port;
if (!local && (url.protocol !== "https:" || url.origin !== origin))
  throw Error("RENOVA_ORIGIN requiere un origen HTTPS sin ruta");
if (config.SPACE_HOST && (local || config.RENOVA_DATA !== "/data"))
  throw Error("Configura el almacenamiento privado de Spaces en /data.");
if (hosted && (local || !config.RAILWAY_VOLUME_MOUNT_PATH ||
    resolve(config.RENOVA_DATA || "") !== resolve(config.RAILWAY_VOLUME_MOUNT_PATH)))
  throw Error("Railway requiere dominio público y RENOVA_DATA en el volumen persistente.");
const digest = (x) => createHash("sha256").update(x).digest("hex");
const codes = (config.RENOVA_INVITES || "").split(",").map((x) => x.trim());
const allowed = new Set(codes.map(digest));
if (
  codes.some((x) => !/^[a-zA-Z0-9_-]{32,100}$/.test(x)) ||
  allowed.size !== codes.length ||
  codes.length > 5
)
  throw Error(
    "Configura de una a cinco invitaciones aleatorias diferentes de al menos 32 caracteres.",
  );
if (
  !local &&
  (!config.GEMINI_API_KEY?.trim() ||
    !config.TRUSTLESS_WORK_API_KEY?.trim() ||
    !config.RENOVA_DATA)
)
  throw Error("Faltan las claves o la carpeta de datos del servidor.");
const cookie = local ? "renova_dev" : "__Host-renova";
const sessions = new Map(),
  workers = new Map();
function worker(id) {
  if (!workers.has(id)) workers.set(id, launch(id).catch(e => {workers.delete(id); throw e;}));
  return workers.get(id);
}
async function launch(id) {
  const cwd = resolve(config.RENOVA_DATA || ".local/invitados", id);
  mkdirSync(cwd, { recursive: true, mode: 0o700 });
  await restore(id, cwd);
  const secret = randomBytes(32).toString("hex");
  const env = { PORT: "0", RENOVA_WORKER: secret, TRUSTLESS_WORK_REST: "on" };
  for (const key of [
    "PATH",
    "SystemRoot",
    "TEMP",
    "TMP",
    "LANG",
    "GEMINI_MODEL",
    "GEMINI_API_KEY",
    "TRUSTLESS_WORK_API_KEY",
  ])
    if (config[key]) env[key] = config[key];
  const child = fork(new URL("../server.js", import.meta.url), [], {
    cwd,
    env,
    execArgv: [],
  });
  const ready = new Promise((done, fail) => {
    const timer = setTimeout(() => child.kill(), 20000);
    child.once("message", (port) => {
      clearTimeout(timer);
      done({ port, secret, cwd });
    });
    const stop = () => {
      clearTimeout(timer);
      workers.delete(id);
      fail(Error("Espacio no disponible"));
    };
    child.once("error", stop);
    child.once("exit", stop);
  });
  const worker = await ready;
  try { await checkpoint(id, cwd); } catch (error) { child.kill(); throw error; }
  return worker;
}
const form = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Renova Ritmo · Jurado</title>
<style>body{font:17px/1.5 system-ui;background:#f5f8f1;color:#123f34;margin:6vh auto;max-width:460px;padding:20px}main{background:white;padding:7%;border-radius:24px}h1{line-height:1.1}input,button{display:block;box-sizing:border-box;width:100%;padding:14px;margin:12px 0;border-radius:12px;border:1px solid #588276;font:inherit}button{background:#075a43;color:white;cursor:pointer}</style>
<main><strong>Renova Ritmo · Stellar Testnet</strong><h1>Tu proyecto de prueba</h1>
<p>Crea una campaña, revísala como Fundación y prueba los pagos con fondos de prueba.</p>
<p>Usa solo datos y archivos ficticios. Si activas la IA, Gemini recibirá el contenido que autorices. Las transacciones y huellas quedarán públicas en Testnet.</p>
<p><a href="/auditoria.html">Auditar el caso del video en Stellar ↗</a><br><a href="/sello.html">Verificar Sello Renova de ejemplo ↗</a><br><small>Consulta pública sin invitación ni billetera.</small></p>
<form method="post" action="/entrar"><label>Invitación del jurado<input type="password" name="code" required maxlength="100" autocomplete="off"></label><button>Entrar a mi espacio</button></form></main></html>`;
let attempts = 0;
setInterval(() => {
  attempts = 0;
  for (const [token, s] of sessions)
    if (s.until <= Date.now()) sessions.delete(token);
}, 60000).unref();
const gateway = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  );
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const end = (status, body = "", type = "text/plain; charset=utf-8") => {
    res.writeHead(status, { "Content-Type": type });
    res.end(body);
  };
  try {
    if (hosted && req.method === "GET" && req.url === "/health" &&
        req.headers.host === "healthcheck.railway.app") return end(200, "ok");
    if (
      req.headers.host !== url.host ||
      !req.url.startsWith("/") ||
      req.url.startsWith("//")
    )
      return end(403);
    const post = req.method === "POST";
    if (
      (post && req.headers.origin !== origin) ||
      (!post && req.method !== "GET")
    )
      return end(403);
    // Solo el caso público del pitch. Nunca se abre un espacio de invitado.
    if (["/auditoria.html", "/sello.html"].includes(req.url) && !post) {
      const html = req.url === "/sello.html" ? sealPage() : pitchPage();
      res.setHeader("Content-Security-Policy", auditPolicy(html));
      return end(200, html, "text/html; charset=utf-8");
    }
    if (req.url === "/health" && !post) return end(200, "ok");
    const token = req.headers.cookie
      ?.split(/;\s*/)
      .find((x) => x.startsWith(cookie + "="))
      ?.slice(cookie.length + 1);
    const s = sessions.get(token);
    function redirect(value, age) {
      res.setHeader(
        "Set-Cookie",
        cookie +
          "=" +
          value +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
          age +
          (local ? "" : "; Secure"),
      );
      res.setHeader("Location", "/");
      end(303);
    }
    if (post && req.url === "/salir") {
      sessions.delete(token);
      return redirect("", 0);
    }
    if (post && req.url === "/entrar") {
      if (++attempts > 40)
        return end(429, "Espera un minuto antes de volver a intentar.");
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 512) return end(413);
      }
      const id = digest(new URLSearchParams(body).get("code")?.trim() || "");
      if (!allowed.has(id))
        return end(
          401,
          form.replace(
            "<form",
            '<p role="alert">Revisa tu invitación.</p><form',
          ),
          "text/html; charset=utf-8",
        );
      for (const [k, v] of sessions)
        if (v.id === id || k === token) sessions.delete(k);
      const key = randomBytes(32).toString("hex");
      sessions.set(key, { id, until: Date.now() + 4 * 3600000 });
      return redirect(key, 14400);
    }
    if (!s || s.until <= Date.now())
      return req.url === "/" && !post
        ? end(200, form, "text/html; charset=utf-8")
        : end(
            401,
            JSON.stringify({
              error: "Vuelve al inicio e ingresa tu invitación.",
            }),
            "application/json",
          );
    const w = await worker(s.id);
    const host = "127.0.0.1:" + w.port;
    const upstream = request(
      {
        hostname: "127.0.0.1",
        port: w.port,
        path: req.url,
        method: req.method,
        headers: {
          host,
          origin: "http://" + host,
          "x-renova-worker": w.secret,
          "content-type": req.headers["content-type"] || "",
        },
      },
      async (r) => {
        if (post) {
          try { await checkpoint(s.id, w.cwd); }
          catch { r.resume(); return end(503, JSON.stringify({ error: "Guardado no confirmado. Revisa el historial antes de repetir." }), "application/json"); }
        }
        for (const name of [
          "content-type",
          "content-security-policy",
          "content-disposition",
        ])
          if (r.headers[name]) res.setHeader(name, r.headers[name]);
        res.writeHead(r.statusCode);
        r.pipe(res);
      },
    );
    upstream.on("error", () =>
      res.headersSent ? res.destroy() : end(502, "Espacio no disponible"),
    );
    req.pipe(upstream);
  } catch {
    if (!res.headersSent) end(503, "No se pudo abrir tu espacio.");
  }
});
gateway.listen(port, local ? "127.0.0.1" : "0.0.0.0", () =>
  console.log("Renova Ritmo · " + origin),
);
