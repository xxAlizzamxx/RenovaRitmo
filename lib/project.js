import { impactGoals } from "./impact.js";
import { payout } from "../public/donor.js";
import { analyze } from "./evidence.js";
import { createHash, randomUUID } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
  mkdirSync,
} from "node:fs";
import * as chain from "./stellar.js";
import * as tw from "./trustless.js";

const path = ".local/projects.json";
mkdirSync(".local/proofs", { recursive: true });
export const projects = existsSync(path) ? JSON.parse(readFileSync(path)) : [];
export function challenge(p, i) {
  const token = createHash("sha256")
    .update(p.key + ":" + i)
    .digest("hex")
    .slice(0, 10)
    .toUpperCase();
  return "RENOVA-T" + (i + 1) + "-" + token;
}
function unused(digest) {
  return !projects.some(
    (p) =>
      p.steps.some((s) => s.digest === digest || s.returnedDigest === digest) ||
      p.log.some((e) => e.digest === digest),
  );
}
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
    ...(data.targets !== undefined
      ? { targets: impactGoals(data.targets) }
      : {}),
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
export function isTW(p) {
  return p.provider === tw.provider;
}
export function readEscrow(p) {
  return isTW(p) ? tw.status(p.id) : chain.status(p.id);
}
export function verify(p, state) {
  if (isTW(p)) return tw.matches(p, state);
  return (
    state.goal === p.goal &&
    state.raised === p.raised &&
    state.paid === p.paid &&
    (state.pending || null) === (p.steps[current(p)]?.digest || null) &&
    JSON.stringify(state.proofs) ===
      JSON.stringify(p.steps.filter((s) => s.released).map((s) => s.digest))
  );
}

export async function act(p, data, api = !p.id || isTW(p) ? tw : chain) {
  const i = isTW(p) ? data.index : current(p),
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
    record(p, p.credential ? "Sello Renova emitido en Stellar" : "Sello Renova otorgado", 0, p.credential?.tx || null);
  } else if (action === "publish") {
    check(
      p.sealed && !p.id,
      "Necesitas el Sello Renova y un proyecto sin publicar.",
    );
    const plan = budget(data);
    const deployed = await api.deploy(plan.steps.map((s) => s.amount));
    const { hash, ...metadata } = deployed;
    Object.assign(p, plan, metadata);
    record(
      p,
      isTW(p) ? "Escrow Trustless Work creado" : "Contrato creado",
      0,
      hash,
    );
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
      const tx = isTW(p)
        ? await api.fund(p, amount, source)
        : await api.donate(p.id, amount, source);
      p.raised += amount;
      record(
        p,
        source === "foundation" ? "Aporte de la fundación" : "Aporte protegido",
        amount,
        tx.hash,
        { donation: true },
      );
    } else {
      check(
        Number.isInteger(i) && s && !s.released && i === data.index,
        "Este hito ya no está disponible.",
      );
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
          unused(digest),
          "Evidencia duplicada. Este archivo ya fue presentado en este u otro hito, incluso en otra campaña.",
        );
        const analysis = await analyze(
          file,
          {
            ...s,
            code: challenge(p, i),
            kind: data.kind === "photo" ? "photo" : "invoice",
            start: p.log.find((e) => e.type.includes("creado"))?.date,
          },
          data.consent,
        );
        writeFileSync(".local/proofs/" + digest, file);
        const tx = isTW(p)
          ? await api.evidence(p, i, digest)
          : await api.submit(p.id, i, digest);
        delete s.returnedDigest;
        s.submitted = tx.hash;
        Object.assign(s, { digest, summary, analysis });
        delete s.note;
        record(p, "Evidencia recibida", 0, tx.hash, { index: i, digest });
      } else if (isTW(p)) {
        check(
          s.digest && data.digest === s.digest,
          "Verifica la evidencia vigente.",
        );
        if (action === "review" && data.approve === false) {
          check(!s.approved, "Una aprobación confirmada no se puede revocar.");
          s.note = clean(data.note, 5, 200);
          s.returnedDigest = s.digest;
          delete s.digest;
          delete s.summary;
          record(p, "Corrección solicitada en Renova", 0, null, {
            index: i,
            note: s.note,
          });
          return p;
        }
        check(
          action === "approve" || action === "release",
          "Acción de Trustless Work inválida.",
        );
        const file = readFileSync(".local/proofs/" + s.digest);
        check(
          createHash("sha256").update(file).digest("hex") === s.digest,
          "El soporte cambió. Operación bloqueada.",
        );
        check(p.raised - p.paid >= s.amount, "El saldo no cubre este hito.");
        if (action === "approve") {
          check(!s.approved, "El hito ya está aprobado.");
          const reserved = p.steps.reduce(
            (sum, m) => sum + (m.approved && !m.released ? m.amount : 0),
            0,
          );
          check(
            p.raised - p.paid - reserved >= s.amount,
            "Hay saldo reservado para otro hito aprobado.",
          );
          const tx = await api.approve(p, i, s.digest);
          s.approved = tx.hash;
          record(p, "Hito aprobado", 0, tx.hash, {
            index: i,
            digest: s.digest,
          });
        } else {
          check(s.approved, "Aprueba el hito antes de liberar fondos.");
          const tx = await api.release(p, i, s.digest);
          s.released = tx.hash;
          s.feeStroops = payout(s.amount).feeStroops;
          p.paid += s.amount;
          record(p, "Pago liberado", s.amount, tx.hash, {
            index: i,
            digest: s.digest,
            feeStroops: s.feeStroops,
          });
        }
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
