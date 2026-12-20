// Datos de demostración. Ejecutar con el servidor detenido.
import { act, projects, draft, verify, readEscrow } from "../lib/project.js";
const demos = [
  [
    "mangles",
    "Raíces de la ciénaga",
    "Puerto Colombia",
    "Conservación",
    "Un vivero para el manglar",
    "Queremos cultivar 120 plántulas de mangle con las familias de la ciénaga y registrar su crecimiento durante tres meses.",
    [
      [
        "Semillas y sustrato",
        240000,
        "Inventario de 120 semillas y comprobante de insumos.",
      ],
      ["Vivero comunitario", 360000, "Acta de instalación de seis semilleros."],
      [
        "Seguimiento",
        150000,
        "Informe de supervivencia de las plántulas a los tres meses.",
      ],
    ],
  ],
  [
    "aves",
    "Alas del Caribe",
    "Piojó",
    "Turismo sostenible",
    "Sendero de las aves",
    "Formaremos a 12 guías locales para acompañar caminatas de observación sin perturbar los nidos en el bosque seco.",
    [
      [
        "Formación de guías",
        350000,
        "Registro de dos talleres y evaluación de campo.",
      ],
      [
        "Material de campo",
        250000,
        "Entrega de doce guías ilustradas de aves.",
      ],
      [
        "Recorrido piloto",
        200000,
        "Bitácora del recorrido y evaluación de visitantes.",
      ],
    ],
  ],
  [
    "huerta",
    "Semillas del barrio",
    "Soledad",
    "Desarrollo territorial",
    "Huertas para compartir",
    "Veinte familias quieren recuperar un lote del barrio para sembrar hortalizas y compartir su primera cosecha.",
    [
      [
        "Preparar el suelo",
        200000,
        "Acta de preparación de cinco camas de cultivo.",
      ],
      [
        "Siembra colectiva",
        180000,
        "Registro de entrega de veinte kits de semillas.",
      ],
      [
        "Primera cosecha",
        120000,
        "Informe de kilos recolectados y hogares participantes.",
      ],
    ],
  ],
];
for (const [demoId, name, town, line, title, story, items] of demos) {
  const p = projects.find((x) => x.demoId === demoId) ?? draft(name);
  if (!p.id) {
    Object.assign(p, {
      demoId,
      org: {
        name,
        town,
        line,
        mission: story,
        experience: "Proyecto ficticio para la demostración de Renova.",
      },
    });
    for (const [id, answer] of [1, 0, 2].entries())
      if (!p.lessons.includes(id))
        await act(p, { action: "lesson", id, answer });
    if (!p.sealed) await act(p, { action: "seal" });
    const steps = items.map(([title, amount, deliverable]) => ({
      title,
      amount,
      deliverable,
    }));
    await act(p, {
      action: "publish",
      title,
      story,
      steps,
      goal: steps.reduce((n, s) => n + s.amount, 0),
    });
  }
  console.log(title, p.id);
  if (!verify(p, await readEscrow(p))) throw Error("Revisar contrato " + p.id);
  console.log("Verificado", p.raised);
}
