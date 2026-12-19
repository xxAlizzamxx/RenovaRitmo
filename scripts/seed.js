import { act, projects, draft, sample, verify } from "../lib/project.js";
import { status } from "../lib/stellar.js";
const p = projects.find((p) => p.name === sample.name) ?? draft(sample.name);
for (const [id, answer] of [1, 0, 2].entries()) {
  if (!p.lessons.includes(id)) await act(p, { action: "lesson", id, answer });
}
if (!p.sealed) await act(p, { action: "seal" });
if (!p.id) await act(p, { action: "publish", ...sample });
console.log("Contrato", p.id);
if (p.raised === 0)
  await act(p, { action: "donate", source: "foundation", amount: 400000 });
if (p.raised === 400000) await act(p, { action: "donate", amount: 250000 });
const remote = await status(p.id);
console.log(remote);
if (!verify(p, remote)) throw Error("El estado local difiere de Stellar.");
console.log("Fondos verificados");
