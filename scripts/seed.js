import {
  act,
  projects,
  draft,
  sample,
  verify,
  readEscrow,
  isTW,
} from "../lib/project.js";

const name = "EcoRitmo · Trustless Work";
const p =
  projects.find((x) => x.name === name && (!x.id || isTW(x))) ?? draft(name);
for (const [id, answer] of [1, 0, 2].entries()) {
  if (!p.lessons.includes(id)) await act(p, { action: "lesson", id, answer });
}
if (!p.sealed) await act(p, { action: "seal" });
if (!p.id) await act(p, { action: "publish", ...sample });
console.log("Contrato", p.id);
if (p.raised === 0)
  await act(p, { action: "donate", source: "foundation", amount: 400000 });
if (p.raised === 400000) await act(p, { action: "donate", amount: 250000 });
const remote = await readEscrow(p);
console.log(remote);
if (!verify(p, remote)) throw Error("El estado local difiere de Stellar.");
console.log("Fondos verificados");
