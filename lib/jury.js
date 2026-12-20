import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8");
const asset = (path, type) =>
  "data:" +
  type +
  ";base64," +
  readFileSync(new URL("../" + path, import.meta.url), "base64");
export function presentation(live = false, nonce = "", rest = false) {
  const file = rest ? "demo/ensayo-rest" : "demo/ensayo-completo";
  const receipt = JSON.parse(read(file + ".json"));
  for (const h of receipt.steps) {
    h.code = h.proof.split("\n")[4];
    h.digest = createHash("sha256").update(h.proof).digest("hex");
    h.level = "yellow";
  }
  receipt.html = read(file + ".html");
  const media = {
    logo: asset("public/sonrisas.webp", "image/webp"),
    cover: asset("public/tambores.png", "image/png"),
  };
  const font = (family, name) =>
    `@font-face{font-family:${family};font-weight:100 900;src:url(${asset("node_modules/@fontsource-variable/" + name + "/files/" + name + "-latin-wght-normal.woff2", "font/woff2")})}`;
  return `<!doctype html><html lang="es-CO"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Renova Ritmo · Demo para el jurado</title>
 <style>${font("DM", "dm-sans")}${font("Bric", "bricolage-grotesque")}${read("public/jury.css")}</style>
 <body><header><img src="${media.logo}" alt="Reciclando Sonrisas"><b>Renova Ritmo</b><span id="mode"></span></header><main></main>
 <script nonce="${nonce}">const live=${live},cover=${JSON.stringify(media.cover)},saved=${JSON.stringify(receipt).replaceAll("<", "\\u003c")};
 ${rest ? read("public/jury.js").replaceAll("XLM", "USDC").replace("Trustless Work crea", "La API REST de Trustless Work crea").replace("Reproducción · Testnet", "API REST · Reproducción Testnet") : read("public/jury.js")}</script></body></html>`;
}
