import { sealPage } from "../lib/seal-page.js";
import { pitchPage, replayPage } from "../lib/public-audit.js";
import { relative, join } from "node:path";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  lstatSync,
  existsSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { grade, inspectText } from "../lib/evidence.js";
import { presentation } from "../lib/jury.js";

// Solo archivos explícitamente públicos. La compilación no lee .env ni .local.
const out = "dist-pages/";
const files = new Map();
const read = (file) => readFileSync(file, "utf8");
const write = (file, text) => files.set(file, text);
const copy = (file, name) => write(name, readFileSync(file));
const r = JSON.parse(read("demo/ensayo-rest.json"));
const dates = [
  "06:25:15",
  "06:25:34",
  "06:25:44",
  "06:25:54",
  "06:26:05",
  "06:26:15",
  "06:26:25",
  "06:26:35",
  "06:26:44",
  "06:26:54",
  "06:27:04",
].map((t) => "2026-12-20T" + t + "Z");
const log = [];
function record(type, hash, extra = {}) {
  log.unshift({ type, hash, date: dates[log.length], ...extra });
}
const steps = r.steps.map(({ proof, submitted, approved, released }, i) => {
  const [, , title, deliverable, code, total] = proof.split("\n");
  const amount = Number(total.split(" ").at(-1));
  const digest = createHash("sha256").update(proof).digest("hex");
  if (!read("demo/ensayo-rest.html").includes(digest))
    throw Error("La evidencia no coincide con el informe");
  const context = {
    title,
    deliverable,
    code,
    amount,
    start: dates[0],
    kind: "invoice",
  };
  write("proof/" + digest + ".txt", proof);
  return {
    title,
    deliverable,
    amount,
    digest,
    code,
    submitted,
    approved,
    released,
    feeStroops: amount * 3,
    analysis: grade(
      context,
      inspectText(proof, context),
      "Lectura local del ensayo",
    ),
    summary: deliverable,
  };
});
const plan = {
  title: "Tambores para el cambio",
  story:
    "EcoRitmo reúne a familias de Barranquilla para reciclar al ritmo de la cumbia. La campaña financia dos tambores, un parlante y una jornada comunitaria.",
  goal: 1000000,
  steps: steps.map(({ title, deliverable, amount }) => ({
    title,
    deliverable,
    amount,
  })),
};
record("Escrow Trustless Work creado", r.deploy);
record("Aporte protegido", r.fund, { amount: plan.goal, donation: true });
for (const index of [1, 0, 2]) {
  const h = steps[index];
  record("Evidencia recibida", h.submitted, { index });
  record("Hito aprobado", h.approved, { index });
  record("Pago liberado", h.released, { index, amount: h.amount });
}
const project = {
  ...plan,
  plan,
  key: "ecoritmo",
  id: r.id,
  asset: "USDC",
  provider: "trustless-work-v1",
  name: "EcoRitmo · Ensayo Testnet",
  org: {
    town: "Barranquilla",
    line: "Economía circular",
    mission: "Reciclar al ritmo de los tambores del barrio.",
    experience: "Jornadas de reciclaje comunitario.",
  },
  sealed: true,
  lessons: [0, 1, 2],
  work: [
    {
      audience: "Familias",
      message:
        "Ayúdanos a comprar dos tambores y un parlante para nuestra jornada.",
    },
    { step: 1, proof: "Factura y acta de entrega del parlante." },
    { balance: 500000, record: "Registrar el gasto y archivar la factura." },
  ],
  raised: plan.goal,
  paid: plan.goal,
  steps,
  log,
  requests: [
    {
      id: "aporte",
      hash: r.fund,
      amount: plan.goal,
      date: Date.parse(dates[1]),
      profile: "Luna · Persona",
      origin: "Ahorros",
      owner: "Luna",
      status: "Enviado",
      alerts: ["Monto individual alto", "Acumulado diario elevado"],
    },
  ],
};
write(
  "case.json",
  JSON.stringify({ projects: [project], sample: plan, vision: false }),
);
write(".nojekyll", "");
for (const name of [
  "app.js",
  "panel.js",
  "donor.js",
  "equipo.webp",
  "sonrisas.webp",
  "tambores.png",
])
  copy("public/" + name, name);
for (const name of ["rut", "camara", "aval"])
  copy("demo/Ensayo-" + name + ".pdf", "Ensayo-" + name + ".pdf");
for (const name of ["bricolage-grotesque", "dm-sans"])
  copy(
    "node_modules/@fontsource-variable/" +
      name +
      "/files/" +
      name +
      "-latin-wght-normal.woff2",
    name + ".woff2",
  );
copy("node_modules/lucide-static/sprite.svg", "icons.svg");
copy("demo/ensayo-rest.html", "informe.html");
write("auditoria.html", pitchPage());
write("sello.html", sealPage());
write("auditoria-ensayo.html", replayPage(project));
write("style.css", read("public/style.css") + "\n" + read("public/pages.css"));
write(
  "index.html",
  read("public/index.html")
    .replace("<html lang=", "<html data-showcase lang=")
    .replaceAll('="/', '="./')
    .replace(
      "<header>",
      '<div class="siteNotice">Demo pública · Datos de prueba · Sin nuevas transacciones <a href="./auditoria.html">Auditar el video ↗</a> <a href="./sello.html">Sello de ejemplo ↗</a></div><header>',
    )
    .replace(
      "Prototipo para Reciclando Sonrisas",
      "Caso de prueba de Reciclando Sonrisas",
    ),
);
write(
  "recorrido.html",
  presentation(false, "", true)
    .replace("</style>", read("public/pages.css") + "</style>")
    .replace(
      "<main>",
      '<div class="siteNav"><a href="./">Inicio</a><a href="./#foundation">Panel de Fundación</a><a href="./#impact">Mi impacto</a><a href="./auditoria-ensayo.html">Auditar el ensayo ↗</a></div><main>',
    )
    .replace("</body>", '<script src="./practice.js"></script></body>'),
);
copy("public/practice.js", "practice.js");
// No mezclar la publicación con archivos ajenos, enlaces ni restos de otro caso.
if (existsSync(out)) {
  if (lstatSync("dist-pages").isSymbolicLink())
    throw Error("Destino no válido");
  for (const entry of readdirSync(out, {
    recursive: true,
    withFileTypes: true,
  })) {
    const name = relative(out, join(entry.parentPath, entry.name)).replaceAll(
      "\\",
      "/",
    );
    if (entry.isDirectory() && name === "proof") continue;
    if (
      !entry.isFile() ||
      !files.has(name) ||
      lstatSync(out + name).nlink !== 1
    )
      throw Error("Revisa el archivo inesperado antes de publicar: " + name);
  }
}
mkdirSync(out + "proof", { recursive: true });
for (const [name, content] of files) writeFileSync(out + name, content);
console.log("Demo pública preparada en", out);
