import { sealPage } from "./lib/seal-page.js";
import { pitchPage, auditPage, auditPolicy } from "./lib/public-audit.js";
import { manage, managementActions } from "./lib/management.js";
import { learningKit } from "./lib/learning.js";
import { limit } from "./lib/limits.js";
import { fileURLToPath } from "node:url";
import { presentation } from "./lib/jury.js";
import { randomBytes } from "node:crypto";
import { configured } from "./lib/gemini.js";
import { school, schoolActions, register, download } from "./lib/school.js";
import { impactAction, impactFile } from "./lib/impact.js";
import { gate } from "./lib/gate.js";
import { report } from "./public/report.js";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import {
  act,
  challenge,
  projects,
  verify,
  check,
  sample,
  readEscrow,
} from "./lib/project.js";

const invited = Boolean(process.env.RENOVA_WORKER);
if (!invited && existsSync(".env")) process.loadEnvFile(".env");
function withCodes(p) {
  return {
    ...p,
    docs: Object.fromEntries(
      Object.entries(p.docs || {}).map(([key, { ext, size, date }]) => [
        key,
        { ext, size, date },
      ]),
    ),
    steps: p.steps.map((s, i) => ({ ...s, code: challenge(p, i) })),
  };
}

const assets = {
  "/management.js": ["public/management.js", "text/javascript; charset=utf-8"],
  "/workspace.js": ["public/workspace.js", "text/javascript; charset=utf-8"],
  "/panel.js": ["public/panel.js", "text/javascript; charset=utf-8"],
  "/donor.js": ["public/donor.js", "text/javascript; charset=utf-8"],
  "/sonrisas.webp": ["public/sonrisas.webp", "image/webp"],
  "/equipo.webp": ["public/equipo.webp", "image/webp"],
  "/": ["public/index.html", "text/html; charset=utf-8"],
  "/app.js": ["public/app.js", "text/javascript; charset=utf-8"],
  "/style.css": ["public/style.css", "text/css; charset=utf-8"],
  "/tambores.png": ["public/tambores.png", "image/png"],
  "/icons.svg": ["node_modules/lucide-static/sprite.svg", "image/svg+xml"],
};
for (const font of ["bricolage-grotesque", "dm-sans"]) {
  assets["/" + font + ".woff2"] = [
    "node_modules/@fontsource-variable/" +
      font +
      "/files/" +
      font +
      "-latin-wght-normal.woff2",
    "font/woff2",
  ];
}
let busy = false;
const app = createServer(async (req, res) => {
  const send = (code, data, content = "application/json") => {
    res.writeHead(code, {
      "Content-Type": content,
      "Cache-Control":
        content.startsWith("image/") || content.startsWith("font/")
          ? "public, max-age=3600"
          : "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; base-uri 'none'",
    });
    res.end(Buffer.isBuffer(data) ? data : JSON.stringify(data));
  };
  try {
    if (invited && req.headers["x-renova-worker"] !== process.env.RENOVA_WORKER)
      return send(403, {});
    const host = req.headers.host;
    if (!["localhost:" + port, "127.0.0.1:" + port].includes(host))
      return send(403, {});
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname;
    if (invited && req.method === "GET") {
      if (path === "/") {
        const page = readFileSync(
          new URL("./public/index.html", import.meta.url),
          "utf8",
        )
          .replace("<html ", "<html data-invited ")
          .replace(
            "<header>",
            '<div style="background:#063d31;color:white;padding:12px;text-align:center">Jurado · Solo datos ficticios · Stellar Testnet <a style="color:white" href="/ejemplos">Archivos de ejemplo</a> <form style="display:inline" action="/salir" method="post"><button style="color:white;text-decoration:underline" type="submit">Salir</button></form></div><header>',
          );
        return send(200, Buffer.from(page), "text/html; charset=utf-8");
      }
      if (path === "/ejemplos")
        return send(
          200,
          Buffer.from(
            '<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Práctica</title><main style="font:18px/1.6 system-ui;margin:5%"><a href="/">Volver a Renova Ritmo</a><h1>Documentos ficticios</h1><p>Descarga estos archivos para acreditar tu organización. Evita datos reales.</p>' +
              ["rut", "camara", "aval"]
                .map(
                  (x) =>
                    '<p><a download href="/ejemplos/' +
                    x +
                    '.pdf">' +
                    x.toUpperCase() +
                    " (PDF)</a></p>",
                )
                .join("") +
              "<p>Para la evidencia de un hito, usa una foto con el código de ese hito o una factura ficticia con concepto, monto y fecha. Activa Gemini solo con contenido de prueba.</p></main></html>",
          ),
          "text/html; charset=utf-8",
        );
      const sampleFile = path.match(/^\/ejemplos\/(rut|camara|aval)\.pdf$/);
      if (sampleFile)
        return send(
          200,
          readFileSync(
            new URL("./demo/Ensayo-" + sampleFile[1] + ".pdf", import.meta.url),
          ),
          "application/pdf",
        );
    }

    if (req.method === "GET") {
      if (path === "/jurado" || path === "/jurado-rest") {
        const nonce = randomBytes(18).toString("base64");
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "Content-Security-Policy":
            "default-src 'none'; frame-ancestors 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'nonce-" +
            nonce +
            "'; base-uri 'none'",
        });
        return res.end(
          presentation(
            false,
            nonce,
            path === "/jurado-rest" ||
              Boolean(
                process.env.TRUSTLESS_WORK_API_KEY?.trim() &&
                process.env.TRUSTLESS_WORK_REST !== "off",
              ),
          ),
        );
      }
      if (Object.hasOwn(assets, path)) {
        const [file, type] = assets[path];
        return send(
          200,
          readFileSync(fileURLToPath(new URL(file, import.meta.url))),
          type,
        );
      }
      if (path === "/api")
        return send(200, {
          projects: projects.map(withCodes),
          workspace: true,
          learningKit,
          sample,
          vision: configured(),
          aiDemo:
            process.env.RENOVA_AI_DEMO === "1"
              ? JSON.parse(readFileSync("../ia-resultados.json", "utf8"))
              : undefined,
        });
      if (["/auditoria", "/auditoria.html", "/sello.html", "/sello"].includes(path)) {
        const project = projects.find((x) => x.key === url.searchParams.get("key"));
        if (path === "/auditoria") check(project?.id, "Esta campaña no tiene contrato.");
        if (path === "/sello") check(project?.credential?.tx, "Sello sin registrar.");
        const html = path === "/sello.html" ? sealPage() :
          path === "/sello" ? sealPage(project.credential) :
          path === "/auditoria" ? auditPage(project) : pitchPage();
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy": auditPolicy(html),
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
        });
        return res.end(html);
      }
      if (path === "/report") {
        const p = projects.find((x) => x.key === url.searchParams.get("key"));
        check(p?.id, "Publica el proyecto antes de descargar el informe.");
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="RenovaRitmo-informe.html"',
        );
        return send(200, Buffer.from(report(p)), "application/octet-stream");
      }
      if (path === "/check") {
        const p = projects.find((x) => x.key === url.searchParams.get("key"));
        check(p?.id, "Sin contrato.");
        limit("check");
        const state = await readEscrow(p);
        return send(200, { state, match: verify(p, state) });
      }
      if (/^\/proof\/[0-9a-f]{64}$/.test(path)) {
        const file = ".local/proofs/" + path.slice(7);
        if (existsSync(file)) {
          const content = readFileSync(file);
          const signature = content.subarray(0, 4).toString("hex");
          const ext =
            signature === "25504446"
              ? "pdf"
              : signature === "89504e47"
                ? "png"
                : signature.startsWith("ffd8ff")
                  ? "jpg"
                  : "txt";
          res.setHeader(
            "Content-Disposition",
            'attachment; filename="evidencia.' + ext + '"',
          );
          return send(200, content, "application/octet-stream");
        }
      }
      return send(404, {});
    }
    if (
      req.method !== "POST" ||
      path !== "/api" ||
      req.headers.origin !== "http://" + host ||
      req.headers["content-type"] !== "application/json"
    )
      return send(403, {});
    if (busy)
      return send(409, {
        error: "Hay una operación en curso. Espera a que termine.",
      });
    busy = true;
    try {
      const chunks = [];
      let size = 0;
      for await (const part of req) {
        size += part.length;
        check(size <= 2800000, "El archivo supera el límite.");
        chunks.push(part);
      }
      const data = JSON.parse(Buffer.concat(chunks));
      if (invited) {
        limit("write");
        if (["create", "addProject"].includes(data.action))
          check(
            projects.length < 3,
            "Puedes crear hasta tres proyectos por invitación.",
          );
        if (data.practice === "on")
          data.pin = readFileSync(".local/revision.txt", "utf8").trim();
      }
      if (data.action === "create") return send(200, withCodes(register(data)));
      const p = projects.find((x) => x.key === data.key);
      check(p, "No se encontró el proyecto.");
      if (managementActions.includes(data.action))
        return send(200, withCodes(manage(p, data)));
      if (data.action === "downloadDoc") {
        const file = download(p, data);
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="' +
            data.slot +
            "." +
            p.docs[data.slot].ext +
            '"',
        );
        return send(200, file, "application/octet-stream");
      }
      if (data.action === "resultFile") {
        const { file, ext } = impactFile(p, data);
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="impacto.' + ext + '"',
        );
        return send(200, file, "application/octet-stream");
      }
      if (["setGoals", "sendResults", "reviewResults"].includes(data.action))
        return send(200, withCodes(impactAction(p, data)));
      if (schoolActions.includes(data.action))
        return send(200, withCodes(await school(p, data)));
      if (
        [
          "screen",
          "decide",
          "donate",
          "askCertificate",
          "reviewCertificate",
        ].includes(data.action)
      )
        return send(200, withCodes(await gate(p, data)));
      return send(200, withCodes(await act(p, data)));
    } finally {
      busy = false;
    }
  } catch (e) {
    if (!e.expected) console.error(e.message?.slice(0, 300));
    send(e.expected ? 400 : 502, {
      error: e.expected
        ? e.message
        : "No se pudo confirmar la operación. Consulta Stellar antes de repetirla.",
    });
  }
});
let port = Number(process.env.PORT || 4180);
app.listen(port, "127.0.0.1", () => {
  port = app.address().port;
  if (invited) process.send(port);
  else console.log("Renova Ritmo · http://127.0.0.1:" + port);
});
if (invited) process.on("disconnect", () => process.exit(0));
