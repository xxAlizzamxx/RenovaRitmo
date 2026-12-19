import { createHash, randomUUID } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
  mkdirSync,
} from "node:fs";
import * as chain from "./stellar.js";

const path = ".local/projects.json";
mkdirSync(".local/proofs", { recursive: true });
export const projects = existsSync(path) ? JSON.parse(readFileSync(path)) : [];
export function persist() {
  writeFileSync(path + ".tmp", JSON.stringify(projects, null, 2));
  renameSync(path + ".tmp", path);
}
export function check(ok, msg) {
  if (!ok) throw Object.assign(new Error(msg), { expected: true });
}
function clean(value, min = 3, max = 90) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.length <= max,
    "Revisa la extensión de los textos.",
  );
  return value.trim();
}
export function draft(name) {
  const p = {
    key: randomUUID(),
    name: clean(name, 3, 55),
    lessons: [],
    sealed: false,
    log: [],
    raised: 0,
    paid: 0,
    steps: [],
  };
  projects.push(p);
  persist();
  return p;
}

export const sample = {
  name: "Colectivo EcoRitmo",
  title: "Tambores para el cambio",
  story:
    "En Barranquilla, niñas y niños recogen residuos al ritmo de la cumbia. Con tu aporte tendrán tambores y sonido para llevar sus jornadas de reciclaje a más barrios.",
  goal: 1000000,
  steps: [
    {
      title: "Compra de tambores",
      amount: 500000,
      deliverable: "Factura y entrega de dos tambores al colectivo.",
    },
    {
      title: "Equipo de sonido",
      amount: 250000,
      deliverable: "Comprobante de compra y prueba del parlante portátil.",
    },
    {
      title: "Primera jornada de reciclaje",
      amount: 250000,
      deliverable: "Informe de logística, transporte y kilos recuperados.",
    },
  ],
};
export function budget(data) {
  const { goal, steps } = data;
  check(
    Number.isSafeInteger(goal) && goal > 0 && goal <= 10000000,
    "La meta debe estar entre 1 y 10.000.000 COP.",
  );
  check(
    Array.isArray(steps) && steps.length > 0 && steps.length <= 8,
    "Define de 1 a 8 hitos.",
  );
  const plan = steps.map((s) => {
    check(
      Number.isSafeInteger(s.amount) && s.amount > 0 && s.amount <= goal,
      "Cada hito necesita un monto válido.",
    );
    return {
      amount: s.amount,
      title: clean(s.title, 3, 65),
      deliverable: clean(s.deliverable, 5, 220),
    };
  });
  check(
    plan.reduce((n, s) => n + s.amount, 0) === goal,
    "El presupuesto debe sumar exactamente la meta.",
  );
  return {
    title: clean(data.title, 3, 65),
    story: clean(data.story, 12, 360),
    goal,
    steps: plan,
  };
}
export function record(p, type, amount = 0, hash = null, extra = {}) {
  p.log.unshift({
    type,
    amount,
    hash,
    date: new Date().toISOString(),
    ...extra,
  });
  persist();
}
export function current(p) {
  return p.steps.findIndex((s) => !s.released);
}
export function verify(p, state) {
  return (
    state.goal === p.goal &&
    state.raised === p.raised &&
    state.paid === p.paid &&
    (state.pending || null) === (p.steps[current(p)]?.digest || null) &&
    JSON.stringify(state.proofs) ===
      JSON.stringify(p.steps.filter((s) => s.released).map((s) => s.digest))
  );
}

export async function act(p, data, api = chain) {
  const i = current(p),
    s = p.steps[i];
  const { action, amount } = data;
  if (action === "lesson") {
    check(
      !p.sealed &&
        Number.isInteger(data.id) &&
        data.id >= 0 &&
        data.id < 3 &&
        !p.lessons.includes(data.id),
      "Módulo no disponible.",
    );
    check(
      data.answer === [1, 0, 2][data.id],
      "Revisa la lección y vuelve a intentarlo.",
    );
    p.lessons.push(data.id);
    persist();
  } else if (action === "seal") {
    check(
      !p.sealed && p.lessons.length === 3,
      "Completa los tres módulos antes del sello.",
    );
    p.sealed = true;
    record(p, "Sello Renova otorgado");
  } else if (action === "publish") {
    check(
      p.sealed && !p.id,
      "Necesitas el Sello Renova y un proyecto sin publicar.",
    );
    const plan = budget(data);
    const deployed = await api.deploy(plan.steps.map((s) => s.amount));
    Object.assign(p, plan, { id: deployed.id });
    record(p, "Contrato creado", 0, deployed.hash);
  } else {
    check(p.id, "Publica la campaña primero.");
    if (action === "donate") {
      check(
        Number.isSafeInteger(amount) &&
          amount > 0 &&
          amount <= p.goal - p.raised,
        "El aporte supera lo pendiente o es inválido.",
      );
      const source = data.source === "foundation" ? "foundation" : "donor";
      const tx = await api.donate(p.id, amount, source);
      p.raised += amount;
      record(
        p,
        source === "foundation" ? "Aporte de la fundación" : "Aporte protegido",
        amount,
        tx.hash,
        { donation: true },
      );
    } else {
      check(s && i === data.index, "Este hito ya no está disponible.");
      if (action === "submit") {
        check(
          !s.digest && p.raised - p.paid >= s.amount,
          "Faltan fondos o ya existe una evidencia.",
        );
        const summary = clean(data.summary, 10, 320);
        const file = Buffer.from(data.file || "", "base64");
        check(
          file.length > 0 && file.length <= 2000000,
          "Adjunta un archivo de hasta 2 MB.",
        );
        const digest = createHash("sha256").update(file).digest("hex");
        check(
          !p.steps.some((x) => x.digest === digest),
          "Este archivo ya respalda otro hito.",
        );
        writeFileSync(".local/proofs/" + digest, file);
        const tx = await api.submit(p.id, i, digest);
        Object.assign(s, { digest, summary });
        delete s.note;
        record(p, "Evidencia recibida", 0, tx.hash, { index: i, digest });
      } else {
        check(
          action === "review" &&
            s.digest &&
            data.digest === s.digest &&
            typeof data.approve === "boolean",
          "Verifica la evidencia antes de decidir.",
        );
        const note = data.approve ? "" : clean(data.note, 5, 200);
        const tx = await api.review(p.id, i, s.digest, data.approve);
        if (data.approve) {
          p.paid += s.amount;
          s.released = tx.hash;
          record(p, "Pago liberado", s.amount, tx.hash, {
            index: i,
            digest: s.digest,
          });
        } else {
          s.note = note;
          delete s.digest;
          delete s.summary;
          record(p, "Corrección solicitada", 0, tx.hash, { index: i, note });
        }
      }
    }
  }
  return p;
}
