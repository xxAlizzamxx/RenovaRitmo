import { configured, generate } from "./gemini.js";

const modules = [
  "Marketing digital",
  "Formulación de proyectos",
  "Contabilidad",
];
const contexts = [
  "Aún no lo hacemos",
  "Con acompañamiento",
  "De forma autónoma",
];
// Dos situaciones por competencia y dos versiones de dificultad similar.
// Solo se envían las preguntas y opciones al navegador.
const quizzes = {
  before: [
    [
      "Quieres convocar familias al reciclaje. ¿Qué mensaje ayuda más?",
      [
        "Apoya nuestra labor",
        "Trae botellas limpias al parque el sábado a las 9",
        "Conoce nuestra organización",
      ],
      1,
    ],
    [
      "¿Cómo compruebas si tu invitación movilizó a los vecinos?",
      [
        "Cuento los colores del cartel",
        "Cuento seguidores de la cuenta",
        "Registro cuántos asistentes llegaron por la invitación",
      ],
      2,
    ],
    [
      "¿Qué entrega se puede verificar?",
      [
        "Instalar dos composteras y registrar su ubicación",
        "Mejorar el barrio",
        "Fomentar el cuidado ambiental",
      ],
      0,
    ],
    [
      "¿Qué sustenta la entrega de dos tambores?",
      [
        "Una cotización",
        "Un acta de recepción con cantidades y fecha",
        "El presupuesto inicial",
      ],
      1,
    ],
    [
      "Hay $800.000 en custodia y se liberan $300.000 brutos. ¿Cuánto sigue protegido?",
      ["$800.000", "$300.000", "$500.000"],
      2,
    ],
    [
      "¿Cómo documentas un gasto?",
      [
        "Registro fecha, valor, concepto y comprobante",
        "Registro solo el dinero recibido",
        "Conservo el nombre del proveedor",
      ],
      0,
    ],
  ],
  after: [
    [
      "¿Qué invitación facilita la participación en una siembra?",
      [
        "Vecinos, inscríbanse hoy para sembrar el domingo en el parque",
        "Cuidemos la naturaleza",
        "Somos un colectivo ambiental",
      ],
      0,
    ],
    [
      "¿Qué mide el resultado de una convocatoria a talleres?",
      [
        "Publicaciones semanales",
        "Inscripciones confirmadas por el enlace de la campaña",
        "Número de diseños creados",
      ],
      1,
    ],
    [
      "¿Qué resultado es medible al cierre de una jornada?",
      [
        "Crear conciencia",
        "Lograr un mejor ambiente",
        "Recuperar 80 kg de cartón y conservar el registro de pesaje",
      ],
      2,
    ],
    [
      "¿Qué sirve para comprobar la ejecución de un taller?",
      [
        "Acta con fecha, actividades y asistencia agregada",
        "Una invitación al taller",
        "La propuesta de agenda",
      ],
      0,
    ],
    [
      "De $900.000 en custodia se pagan $250.000 brutos. ¿Cuánto queda protegido?",
      ["$250.000", "$650.000", "$900.000"],
      1,
    ],
    [
      "¿Qué permite conciliar una compra con el pago de un hito?",
      [
        "El número de seguidores",
        "La meta de la campaña",
        "Una factura vinculada a la fecha, importe y referencia del pago",
      ],
      2,
    ],
  ],
};
const skills = [
  "Definir público, acción, lugar y fecha",
  "Medir la respuesta a la convocatoria",
  "Definir una entrega medible",
  "Distinguir una promesa de un soporte de ejecución",
  "Restar el pago bruto del saldo protegido",
  "Vincular cada gasto con su comprobante",
];
export const learningKit = {
  modules,
  contexts,
  skills,
  ...Object.fromEntries(
    Object.entries(quizzes).map(([key, rows]) => [
      key,
      rows.map(([question, options]) => ({ question, options })),
    ]),
  ),
};
function ensure(ok, msg) {
  if (!ok) throw Object.assign(Error(msg), { expected: true });
}
function valid(values, n) {
  return (
    Array.isArray(values) &&
    values.length === n &&
    Array.from(values).every((x) => [0, 1, 2].includes(x))
  );
}
function score(phase, answers) {
  ensure(valid(answers, 6), "Responde las seis situaciones.");
  const correct = quizzes[phase].map((row, i) => answers[i] === row[2]);
  const counts = modules.map(
    (_, i) => correct.slice(i * 2, i * 2 + 2).filter(Boolean).length,
  );
  return {
    counts,
    total: counts.reduce((a, b) => a + b, 0),
    correct,
    date: Date.now(),
  };
}
const names = ["marketing", "formulacion", "contabilidad"];
const schema = {
  prioridad: {
    type: "ARRAY",
    items: { type: "INTEGER" },
    minItems: 3,
    maxItems: 3,
  },
  ...Object.fromEntries(names.map((key) => [key, { type: "STRING" }])),
};
export function localRoute(p) {
  const { before, context } = p.learning;
  const order = [0, 1, 2].sort(
    (a, b) => before.counts[a] - before.counts[b] || context[a] - context[b],
  );
  const plan = p.plan,
    h = plan?.steps[0];
  const tasks = [
    "Escribe para las familias de " +
      p.org.town +
      " e indica cómo participar en " +
      (plan?.title || "tu campaña") +
      ".",
    "Indica qué cantidad se entregará y cómo comprobarás " +
      (h?.title || "el primer hito") +
      ".",
    h
      ? "Resta $" +
        h.amount.toLocaleString("es-CO") +
        " del total bruto y anota dónde conservarás el comprobante."
      : "Distingue saldo en custodia, dinero recibido y gastos con soporte.",
  ];
  const tips = tasks.map((tip, i) => {
    const gap = before.correct.findIndex(
      (ok, j) => !ok && Math.floor(j / 2) === i,
    );
    return (gap < 0 ? "Para profundizar" : skills[gap]) + ". " + tip;
  });
  return { order, tips, engine: "Reglas locales", date: Date.now() };
}
export async function personalize(p, consent) {
  const base = localRoute(p);
  if (consent !== true) return base;
  if (configured())
    try {
      const { before, context } = p.learning;
      const data = {
        linea: p.org.line,
        modulos: modules.map((name, id) => ({
          id,
          name,
          aciertosDeDos: before.counts[id],
          autonomia: contexts[context[id]],
          reforzar: skills
            .slice(id * 2, id * 2 + 2)
            .filter((_, j) => !before.correct[id * 2 + j]),
        })),
        proyecto: p.plan
          ? {
              titulo: p.plan.title,
              meta: p.plan.goal,
              primerHito: p.plan.steps[0].title,
            }
          : undefined,
      };
      const prompt =
        "Diseña en español una ruta breve de Escuela Renova. Devuelve prioridad como permutación de [0,1,2] empezando por el módulo con menos aciertos. Desempata por necesidad de apoyo. Para marketing, formulacion y contabilidad escribe una instrucción práctica y específica para este colectivo (máximo 240 caracteres cada una). Usa las brechas y el proyecto si existe. No inventes cifras, no resuelvas las preguntas, no califiques ni decidas el sello. Datos de prueba: " +
        JSON.stringify(data);
      const response = await generate(prompt, schema);
      const order = response.prioridad;
      const tips = names.map((key) => response[key]);
      if (
        valid(order, 3) &&
        new Set(order).size === 3 &&
        order.every(
          (id, i) => before.counts[id] === before.counts[base.order[i]],
        ) &&
        tips.every(
          (t) =>
            typeof t === "string" && t.trim().length >= 10 && t.length <= 300,
        )
      )
        return {
          order,
          tips: tips.map((t) => t.trim()),
          engine: "Gemini",
          date: Date.now(),
        };
    } catch {}
  return { ...base, fallback: true };
}
export async function learningAction(p, d) {
  ensure(p.org, "Completa el perfil de tu organización.");
  if (d.action === "diagnose") {
    ensure(
      !p.learning && !p.lessons.length,
      "El diagnóstico solo se toma antes de las prácticas.",
    );
    ensure(valid(d.context, 3), "Indica tu experiencia en cada módulo.");
    const learning = { before: score("before", d.answers), context: d.context };
    learning.route = await personalize({ ...p, learning }, d.consent);
    p.learning = learning;
  } else {
    ensure(
      p.learning && !p.learning.after,
      "Esta medición no está disponible.",
    );
    if (d.action === "personalize") {
      ensure(d.consent === true, "Autoriza la consulta a Gemini.");
      p.learning.route = await personalize(p, true);
    } else {
      ensure(
        d.action === "finishSchool" && [0, 1, 2].every((i) => p.work?.[i]),
        "Completa las tres prácticas primero.",
      );
      p.learning.after = score("after", d.answers);
    }
  }
}
