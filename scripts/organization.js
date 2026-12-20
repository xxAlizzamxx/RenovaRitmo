// Caso aislado para la grabación. No reutiliza las claves ni los datos del servidor principal.
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  copyFileSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
const base = resolve(".");
const root = mkdtempSync(join(tmpdir(), "renova-organizacion-"));
const x = JSON.parse(readFileSync("dist-pages/case.json")).projects[0];
const rehearsal = process.argv.includes("--recorrido");
const pin = rehearsal ? "DEMO-12" : "DEMO-10";
process.chdir(root);
process.env.PORT = rehearsal ? "4212" : "4210";
delete process.env.GEMINI_API_KEY;
delete process.env.TRUSTLESS_WORK_API_KEY;
delete process.env.RENOVA_AI_DEMO;
mkdirSync(".local/proofs", { recursive: true });
for (const s of x.steps)
  copyFileSync(
    join(base, "dist-pages/proof", s.digest + ".txt"),
    ".local/proofs/" + s.digest,
  );
writeFileSync(".local/revision.txt", pin);
const { projects } = await import("../lib/project.js");
const { school } = await import("../lib/school.js");
const { manage } = await import("../lib/management.js");
const { impactAction } = await import("../lib/impact.js");
const { today } = await import("../public/management.js");
projects.push(x);
manage(x, {
  action: "saveInstitution",
  ...x.org,
  name: "Colectivo EcoRitmo",
  partners: "Red barrial de reciclaje · Ejemplo",
  achievements:
    "En este ensayo ficticio, las familias organizaron una jornada de recuperación de materiales.",
});
impactAction(x, {
  action: "setGoals",
  targets: { people: 40, events: 3, waste: 100 },
});
impactAction(x, {
  action: "sendResults",
  previous: "",
  values: { people: 18, events: 1, waste: 40 },
  summary:
    "Ensayo ficticio de recuperación de plástico y cartón con las familias del barrio.",
  method: "Pesaje por material y conteo de participantes.",
  file: readFileSync(join(base, "demo/Impacto-jornada-1.pdf")).toString(
    "base64",
  ),
});
impactAction(x, {
  action: "reviewResults",
  id: x.results[0].id,
  pin,
  decision: "Validado",
});
for (const [step, concept, amount] of [
  [0, "Dos tambores artesanales", 480000],
  [1, "Parlante portátil", 240000],
  [2, "Transporte y logística", 190000],
])
  manage(x, {
    action: "addExpense",
    step,
    concept,
    amount,
    date: today(),
    reference: "SIM-00" + (step + 1),
  });
const y = manage(x, { action: "addProject", draftTitle: "Patios verdes" });
await school(y, {
  action: "plan",
  title: "Patios verdes",
  story:
    "Convertiremos los residuos de cocina en abono para los jardines del barrio.",
  goal: 800000,
  targets: { people: 25, waste: 120, events: 2 },
  steps: [
    {
      title: "Instalar composteras",
      amount: 600000,
      deliverable: "Dos composteras y registro de instalación.",
    },
    {
      title: "Talleres familiares",
      amount: 200000,
      deliverable: "Actas y pesaje agregado de los residuos.",
    },
  ],
});
manage(y, {
  action: "saveProposal",
  call: "Convocatoria ficticia · Barrios circulares",
  need: "Las familias no cuentan con un lugar cercano para aprovechar los residuos orgánicos.",
  why: "El abono producido por las familias puede utilizarse en jardines comunitarios.",
  goal: "Reducir la cantidad de residuos orgánicos enviados a disposición final.",
  objectives:
    "Instalar dos composteras y enseñar a las familias a separar los residuos de cocina.",
  audience: "25 personas de Barranquilla.",
  results:
    "Recuperar 120 kg mediante pesaje semanal y registrar la participación en dos jornadas.",
  schedule: y.plan.steps.map((s, i) => ({
    ...s,
    activity: i
      ? "Formar familias y registrar el peso recuperado."
      : "Comprar e instalar dos composteras.",
    from: i ? "2027-02-01" : "2027-01-10",
    until: i ? "2027-02-28" : "2027-01-31",
    items: [
      {
        concept: i ? "Material por taller" : "Compostera",
        units: 2,
        price: s.amount / 2,
      },
    ],
  })),
});
if (rehearsal) {
  const { learningCases } = await import("./learning-cases.js");
  await learningCases(base);
  // Ilustra una solicitud administrativa sin generar otro depósito.
  const { gate } = await import("../lib/gate.js");
  const row = x.requests[0];
  await gate(x, {
    action: "askCertificate",
    request: row.id,
    code: "DEMO-101",
  });
  console.log("Ensayo de los tres perfiles · http://127.0.0.1:4212/");
} else console.log("Ejemplo temporal · http://127.0.0.1:4210/#bank/ecoritmo");
await import("../server.js");
