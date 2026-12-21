import { issueSeal, validSeal, revokeSeal } from "./seal.js";
import { record } from "./project.js";
import { learningAction, localRoute } from "./learning.js";
import { evaluate } from "./coach.js";
import { createHash } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  unlinkSync,
} from "node:fs";
import { check, budget, draft, act, persist } from "./project.js";

const folder = ".local/acreditaciones";
mkdirSync(folder, { recursive: true });
const slots = ["rut", "camara", "aval"];
const lines = [
  "Conservación",
  "Economía circular",
  "Turismo sostenible",
  "Desarrollo territorial",
];
function text(value, min, max, label) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.length <= max,
    label + " requiere entre " + min + " y " + max + " caracteres.",
  );
  return value.trim();
}
export function identity(d) {
  check(lines.includes(d.line), "Selecciona una línea de trabajo.");
  return {
    name: text(d.name, 3, 55, "El nombre"),
    town: text(d.town, 3, 65, "El municipio"),
    line: d.line,
    mission: text(d.mission, 20, 360, "La presentación"),
    experience: text(d.experience, 12, 240, "La trayectoria"),
  };
}
export function register(d) {
  const profile = identity(d),
    p = draft(profile.name);
  p.org = profile;
  persist();
  return p;
}
export function validatePin(pin) {
  const secret = readFileSync(".local/revision.txt", "utf8").trim();
  check(secret && pin === secret, "Clave de revisión incorrecta.");
}
function docPath(p, slot) {
  check(slots.includes(slot), "Documento desconocido.");
  const entry = p.docs?.[slot];
  check(entry, "No hay archivo.");
  return folder + "/" + p.key + "-" + entry.digest;
}
export function download(p, d) {
  validatePin(d.pin);
  const path = docPath(p, d.slot);
  check(existsSync(path), "No se encontró el archivo.");
  const file = readFileSync(path);
  check(
    createHash("sha256").update(file).digest("hex") === p.docs[d.slot].digest,
    "El archivo cambió. Solicita otra copia.",
  );
  return file;
}
function saveDoc(p, d) {
  check(slots.includes(d.slot), "Documento desconocido.");
  check(typeof d.file === "string", "Selecciona un archivo.");
  const file = Buffer.from(d.file, "base64");
  check(
    file.length > 12 && file.length <= 2000000,
    "Selecciona un archivo de hasta 2 MB.",
  );
  const hex = file.subarray(0, 8).toString("hex");
  const ext =
    hex.startsWith("255044462d") && file.includes(Buffer.from("%%EOF"))
      ? "pdf"
      : hex === "89504e470d0a1a0a"
        ? "png"
        : hex.startsWith("ffd8ff")
          ? "jpg"
          : null;
  check(ext, "Adjunta un PDF, PNG o JPG válido.");
  const digest = createHash("sha256").update(file).digest("hex");
  check(
    !Object.values(p.docs || {}).some((x) => x.digest === digest),
    "Ese archivo ya está cargado en este perfil.",
  );
  const old = p.docs?.[d.slot] && docPath(p, d.slot);
  const path = folder + "/" + p.key + "-" + digest;
  writeFileSync(path, file, { mode: 0o600 });
  p.docs ??= {};
  p.docs[d.slot] = { ext, digest, size: file.length, date: Date.now() };
  persist();
  if (old && existsSync(old)) unlinkSync(old);
}
function practice(p, d) {
  const plan = p.plan;
  check(plan && [0, 1, 2].includes(d.id), "Guarda tu plan de campaña primero.");
  let answer;
  if (d.id === 0) {
    answer = {
      audience: text(d.audience, 3, 75, "El público"),
      message: text(d.message, 30, 280, "Tu invitación"),
    };
  } else if (d.id === 1) {
    check(Number.isInteger(d.step) && plan.steps[d.step], "Elige una entrega.");
    answer = {
      step: d.step,
      proof: text(d.proof, 20, 240, "La forma de verificar la entrega"),
    };
  } else {
    check(
      d.balance === plan.goal - plan.steps[0].amount,
      "Resta a la meta el primer pago bruto. Ese saldo sigue protegido.",
    );
    answer = {
      balance: d.balance,
      record: text(d.record, 12, 200, "El registro contable"),
    };
  }
  p.work ??= {};
  p.work[d.id] = answer;
  delete p.coach;
  p.lessons = Object.keys(p.work).map(Number);
}
const learningActions = ["diagnose", "personalize", "finishSchool"];
export const schoolActions = [
  ...learningActions,
  "coach",
  "identity",
  "document",
  "plan",
  "lesson",
  "requestSeal",
  "returnSeal",
  "anchorSeal",
  "revokeSeal",
  "seal",
  "publish",
];
export async function school(p, d) {
  check(!p.id, "La campaña ya se publicó.");
  if (d.action === "revokeSeal" || d.action === "anchorSeal") {
    validatePin(d.pin);
    check(p.sealed && p.plan && !p.requested, "Revisa el estado del sello.");
    if (d.action === "revokeSeal") {
      check(p.credential?.tx && !p.credential.revoked, "El sello no está vigente.");
      const hash = await revokeSeal(p);
      p.credential.revoked = hash;
      p.sealed = false;
      p.feedback = "Sello retirado antes de publicar. Solicita otra revisión.";
      record(p, "Sello Renova revocado", 0, hash);
    } else {
      check(!p.credential && p.lessons.length === 3, "Se requiere un sello local aprobado.");
      for (const slot of slots) download(p, { slot, pin: d.pin });
      p.credential = await issueSeal(p);
      record(p, "Sello registrado en Stellar", 0, p.credential.tx);
    }
    return p;
  }
  if (d.action === "publish") {
    check(p.sealed && p.plan, "Necesitas un plan revisado y el sello.");
    check(await validSeal(p), "La Fundación debe registrar un sello vigente en Stellar antes de publicar.");
    return act(p, { ...p.plan, action: "publish" });
  }
  check(!p.sealed, "Tu perfil y plan ya fueron aprobados.");
  if (d.action === "seal" || d.action === "returnSeal") {
    validatePin(d.pin);
    check(p.requested, "Solicita el sello desde Mi proyecto.");
    if (d.action === "seal") {
      for (const slot of slots) download(p, { slot, pin: d.pin });
      check(p.lessons.length === 3 && p.plan, "Completa la Escuela y el plan.");
      // El cliente anterior solo aprueba localmente. Publicar exige verificar en red.
      if (d.stellar === "on") p.credential = await issueSeal(p);
      else delete p.credential;
      await act(p, { action: "seal" });
      delete p.feedback;
    } else p.feedback = text(d.feedback, 10, 240, "El motivo de la corrección");
    delete p.requested;
  } else {
    check(!p.requested, "La solicitud está en revisión.");
    if (learningActions.includes(d.action)) await learningAction(p, d);
    else if (d.action === "coach") {
      check(
        p.plan && [0, 1, 2].every((i) => p.work?.[i]),
        "Completa las tres prácticas antes de evaluar.",
      );
      p.coach = await evaluate(p.plan, p.work, d.consent);
    } else if (d.action === "identity") {
      p.org = identity(d);
      p.name = p.org.name;
      if (p.learning && !p.learning.after) p.learning.route = localRoute(p);
    } else if (d.action === "document") saveDoc(p, d);
    else if (d.action === "plan") {
      const next = budget(d);
      if (JSON.stringify(next) !== JSON.stringify(p.plan)) {
        if (p.learning && p.plan && p.lessons.length) {
          p.schoolHistory ??= [];
          p.schoolHistory.push({ ...p.learning, title: p.plan.title });
          delete p.learning;
        } else if (
          p.learning &&
          (p.plan || p.learning.route.engine !== "Gemini")
        ) {
          p.learning.route = localRoute({ ...p, plan: next });
        }
        p.lessons = [];
        p.work = {};
        delete p.coach;
      }
      p.plan = next;
    } else if (d.action === "lesson") practice(p, d);
    else if (d.action === "requestSeal") {
      check(
        p.org &&
          p.plan &&
          slots.every((slot) => p.docs?.[slot]) &&
          [0, 1, 2].every((i) => p.work?.[i]),
        "Completa perfil, plan, tres documentos y Escuela antes de solicitar el sello.",
      );
      p.requested = Date.now();
    } else check(false, "Acción desconocida.");
  }
  persist();
  return p;
}
