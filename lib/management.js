import { randomUUID } from "node:crypto";
import { projects, check, draft, persist } from "./project.js";
import {
  institution,
  groupId,
  planOf,
  proposalFields,
  today,
} from "../public/management.js";
import { identity } from "./school.js";

function text(value = "", max = 500, min = 0) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.length <= max,
    "Revisa los textos. Se admiten de " + min + " a " + max + " caracteres.",
  );
  return value.trim();
}
function date(value) {
  check(
    typeof value === "string" &&
      /^20\d\d-\d\d-\d\d$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value,
    "Revisa la fecha.",
  );
  return value;
}
function amount(value) {
  check(
    Number.isSafeInteger(value) && value > 0 && value <= 10000000,
    "Usa cantidades y precios enteros entre 1 y 10.000.000.",
  );
  return value;
}
function proposal(p, d) {
  const plan = planOf(p);
  check(
    plan &&
      Array.isArray(d.schedule) &&
      d.schedule.length === plan.steps.length,
    "Actualiza el plan antes de preparar la convocatoria.",
  );
  const fields = Object.fromEntries(
    Object.keys(proposalFields).map((k) => [
      k,
      text(d[k], k === "call" ? 100 : 600),
    ]),
  );
  fields.schedule = d.schedule.map((s, i) => {
    const h = plan.steps[i];
    check(
      s?.title === h.title && s.amount === h.amount,
      "El presupuesto cambió. Actualiza la página.",
    );
    const from = s.from ? date(s.from) : "",
      until = s.until ? date(s.until) : "";
    check(
      !from || !until || from <= until,
      "La actividad debe finalizar después de su inicio.",
    );
    check(
      Array.isArray(s.items) && s.items.length <= 12,
      "Usa hasta 12 conceptos por hito.",
    );
    const items = s.items.map((v) => ({
      concept: text(v.concept, 100),
      units: v.units == null ? null : amount(v.units),
      price: v.price == null ? null : amount(v.price),
    }));
    check(
      items.reduce((total, v) => total + v.units * v.price, 0) <= h.amount,
      "El desglose supera el presupuesto de " + h.title + ".",
    );
    return {
      title: h.title,
      amount: h.amount,
      activity: text(s.activity, 240),
      from,
      until,
      items,
    };
  });
  return { ...fields, updated: Date.now() };
}
export const managementActions = [
  "saveInstitution",
  "addProject",
  "saveProposal",
  "addExpense",
  "voidExpense",
];
export function manage(p, d) {
  check(p.org, "Completa primero el perfil de la organización.");
  const root = projects.find((x) => x.key === groupId(p));
  check(root, "No se encuentra el perfil institucional.");
  if (d.action === "saveInstitution") {
    const profile = identity(d);
    const link = text(d.link, 240);
    if (link)
      check(
        URL.canParse(link) &&
          new URL(link).protocol === "https:" &&
          !new URL(link).username &&
          !new URL(link).password,
        "Usa un enlace público https válido.",
      );
    const logo = d.logo === undefined ? root.institution?.logo || "" : d.logo;
    check(
      typeof logo === "string" &&
        (!logo ||
          (logo.length <= 180000 &&
            /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(logo))),
      "Usa un logo JPG o PNG más pequeño.",
    );
    root.institution = {
      ...profile,
      logo,
      link,
      partners: text(d.partners, 300),
      achievements: text(d.achievements),
      updated: Date.now(),
    };
  } else if (d.action === "addProject") {
    const draftTitle = text(d.draftTitle, 65, 3);
    const org = identity(institution(projects, p));
    const next = draft(org.name);
    Object.assign(next, { org, orgKey: root.key, draftTitle });
    persist();
    return next;
  } else if (d.action === "saveProposal") p.proposal = proposal(p, d);
  else if (d.action === "addExpense") {
    const h = p.steps[d.step];
    check(
      p.id && Number.isInteger(d.step) && h?.released,
      "Selecciona un hito pagado.",
    );
    const when = date(d.date);
    check(when <= today(), "El gasto no puede tener fecha futura.");
    const reference = text(d.reference, 65, 2);
    check(
      !p.expenses?.some(
        (r) =>
          !r.voided && r.reference.toLowerCase() === reference.toLowerCase(),
      ),
      "Ya registraste ese soporte en este proyecto.",
    );
    const entry = {
      id: randomUUID(),
      step: d.step,
      date: when,
      amount: amount(d.amount),
      reference,
      concept: text(d.concept, 120, 3),
      created: Date.now(),
    };
    p.expenses ??= [];
    p.expenses.unshift(entry);
  } else {
    const row = p.expenses?.find((r) => r.id === d.id);
    check(
      d.action === "voidExpense" && row && !row.voided,
      "El gasto no está disponible.",
    );
    row.reason = text(d.reason, 180, 8);
    row.voided = Date.now();
  }
  persist();
  return p;
}
