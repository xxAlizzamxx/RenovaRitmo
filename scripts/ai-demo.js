import { mkdirSync, readFileSync } from "node:fs";
import { plan, work } from "./ai-sample.js";

// El servidor de ensayo mantiene cuentas y expedientes fuera de la demo habitual.
const results = JSON.parse(readFileSync(".local/ia-resultados.json", "utf8"));
mkdirSync(".local/gemini-demo", { recursive: true });
process.chdir(".local/gemini-demo");
process.env.RENOVA_AI_DEMO = "1";
process.env.PORT = "4181";
const { projects, persist } = await import("../lib/project.js");
const { register, school } = await import("../lib/school.js");
if (!projects.length) {
  const p = register({
    name: "EcoRitmo · Prueba de Gemini",
    town: "Barranquilla",
    line: "Economía circular",
    mission: plan.story,
    experience: "Jornadas de reciclaje comunitario.",
  });
  await school(p, { action: "plan", ...plan });
  for (const [id, data] of work.entries())
    await school(p, { action: "lesson", id, ...data });
  p.coach = results.coach;
  persist();
}
await import("../server.js");
