import { createHash, randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { indicators } from "../public/donor.js";
import { check, persist } from "./project.js";
import { validatePin } from "./school.js";

function measures(input, targets) {
  check(
    input && typeof input === "object" && !Array.isArray(input),
    "Indica las cantidades.",
  );
  const keys = Object.keys(input);
  check(
    keys.length && (!targets || keys.length === Object.keys(targets).length),
    "Completa cada indicador de la campaña.",
  );
  const clean = {};
  for (const key of keys) {
    check(Object.hasOwn(targets || indicators, key), "Indicador desconocido.");
    const n = input[key];
    const precision = ["waste", "land"].includes(key) ? 100 : 1;
    check(
      Number.isFinite(n) &&
        n <= 10000000 &&
        (targets ? n >= 0 : n > 0) &&
        Math.round(n * precision) / precision === n,
      "Revisa la cantidad de " + indicators[key][0].toLowerCase() + ".",
    );
    clean[key] = n;
  }
  return clean;
}
export const impactGoals = (input) => measures(input);
function note(value, min, max) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.length <= max,
    "Escribe entre " + min + " y " + max + " caracteres.",
  );
  return value.trim();
}
const folder = ".local/impact/";
const digest = (file) => createHash("sha256").update(file).digest("hex");
function attachment(encoded) {
  check(typeof encoded === "string", "Adjunta un soporte.");
  const file = Buffer.from(encoded, "base64");
  check(
    file.length > 12 && file.length <= 2000000,
    "Adjunta un soporte de hasta 2 MB.",
  );
  const header = file.subarray(0, 8).toString("hex");
  const ext =
    header.startsWith("255044462d") && file.includes(Buffer.from("%%EOF"))
      ? "pdf"
      : header === "89504e470d0a1a0a"
        ? "png"
        : header.startsWith("ffd8ff")
          ? "jpg"
          : null;
  check(ext, "Adjunta PDF, JPG o PNG.");
  const hash = digest(file);
  mkdirSync(folder, { recursive: true });
  writeFileSync(folder + hash, file, { mode: 0o600 });
  return { hash, ext };
}
function support(p, r) {
  const { hash, step, ext } = r.support;
  let file;
  try {
    file = readFileSync(
      (step === undefined ? folder : ".local/proofs/") + hash,
    );
  } catch {
    check(false, "No se encontró el soporte. Solicita una corrección.");
  }
  check(digest(file) === hash, "El soporte cambió. Revisa el informe.");
  if (step !== undefined)
    check(
      p.steps[step]?.approved && p.steps[step].digest === hash,
      "El soporte del hito ya no coincide.",
    );
  const header = file.subarray(0, 4).toString("hex");
  return {
    file,
    ext:
      ext ||
      (header === "25504446"
        ? "pdf"
        : header === "89504e47"
          ? "png"
          : header.startsWith("ffd8ff")
            ? "jpg"
            : "txt"),
  };
}
export function impactFile(p, d) {
  validatePin(d.pin);
  const r = p.results?.find((item) => item.id === d.id);
  check(r, "Informe desconocido.");
  return support(p, r);
}
export function impactAction(p, d) {
  check(p.id, "Publica tu campaña primero.");
  const last = p.results?.at(-1);
  if (d.action === "setGoals") {
    check(!p.targets && !last, "La campaña ya tiene metas de impacto.");
    p.targets = impactGoals(d.targets);
    p.targetsAdded = Date.now();
  } else if (d.action === "sendResults") {
    check(
      p.targets && last?.status !== "Pendiente",
      "Define las metas o espera la revisión.",
    );
    check((last?.id || "") === d.previous, "Actualiza la versión del informe.");
    const values = measures(d.values, p.targets);
    const summary = note(d.summary, 15, 500);
    const method = note(d.method, 12, 300);
    const r = {
      id: randomUUID(),
      values,
      summary,
      method,
      status: "Pendiente",
      sent: Date.now(),
    };
    if (d.step !== undefined) {
      const h = p.steps[d.step];
      check(
        Number.isInteger(d.step) && h?.approved && h.digest,
        "Selecciona una evidencia aprobada.",
      );
      r.support = { step: d.step, hash: h.digest };
      support(p, r);
    } else r.support = attachment(d.file);
    p.results ??= [];
    p.results.push(r);
  } else {
    validatePin(d.pin);
    check(
      d.action === "reviewResults" &&
        last?.status === "Pendiente" &&
        d.id === last.id,
      "Actualiza el informe pendiente.",
    );
    if (d.decision === "Validado") {
      support(p, last);
      last.status = "Validado";
    } else {
      check(d.decision === "Devuelto", "Decisión no válida.");
      last.reason = note(d.reason, 8, 240);
      last.status = "Devuelto";
    }
    last.reviewed = Date.now();
  }
  persist();
  return p;
}
