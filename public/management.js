import { payout } from "./donor.js";

export const groupId = (x) => x.orgKey || x.key;
export const groupOf = (list, x) =>
  list.filter((y) => groupId(y) === groupId(x));
export function institution(list, x) {
  const root = list.find((y) => y.key === groupId(x)) || x;
  return { name: root.name, ...(root.institution || root.org || x.org) };
}
export const planOf = (x) => x.plan || (x.id ? x : null);
export const labelOf = (x) =>
  planOf(x)?.title || x.draftTitle || "Proyecto sin título";
export const proposalFields = {
  call: "Convocatoria o aliado",
  need: "Problema que se quiere resolver",
  why: "Justificación",
  goal: "Objetivo general",
  objectives: "Objetivos específicos",
  audience: "Beneficiarios y territorio",
  results: "Resultados esperados y cómo medirlos",
};
export function ready(x) {
  const q = planOf(x),
    d = x.proposal;
  return !!(
    q &&
    d &&
    Object.keys(proposalFields).every((key) => d[key]) &&
    d.schedule.length === q.steps.length &&
    d.schedule.every(
      (s, i) =>
        s.activity &&
        s.from &&
        s.until &&
        s.title === q.steps[i].title &&
        s.items.length &&
        s.items.every((v) => v.concept && v.units && v.price) &&
        s.items.reduce((n, v) => n + v.units * v.price, 0) ===
          q.steps[i].amount,
    )
  );
}
export const today = () =>
  new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10);
export function ledger(x) {
  const q = planOf(x);
  const rows = (q?.steps || []).map((s, i) => {
    const h = x.steps[i],
      released = h?.released ? s.amount : 0;
    const fee = released
      ? (h.feeStroops ??
        (x.provider === "trustless-work-v1" ? payout(released).feeStroops : 0))
      : 0;
    const spent = (x.expenses || []).reduce(
      (n, r) => n + (!r.voided && r.step === i ? r.amount : 0),
      0,
    );
    const expected =
      !x.id || x.provider === "trustless-work-v1"
        ? payout(s.amount).netStroops
        : s.amount * 1000;
    return {
      title: s.title,
      budget: s.amount,
      expected,
      released,
      fee,
      received: released * 1000 - fee,
      spent,
    };
  });
  // Las comisiones y el neto se suman en unidades enteras de Testnet.
  const sum = (key) => rows.reduce((n, r) => n + r[key], 0);
  const available = (sum("received") - sum("spent") * 1000) / 1000;
  return {
    rows,
    budget: sum("budget"),
    expected: sum("expected") / 1000,
    received: sum("received") / 1000,
    fee: sum("fee") / 1000,
    released: sum("released"),
    spent: sum("spent"),
    available,
    held: x.raised - x.paid,
  };
}
