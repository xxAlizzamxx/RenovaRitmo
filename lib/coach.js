import { configured, generate } from "./gemini.js";

const names = ["marketing", "formulacion", "contabilidad"];
const text = { type: "STRING" };
const section = {
  type: "OBJECT",
  properties: {
    score: { type: "INTEGER", minimum: 0, maximum: 100 },
    feedback: text,
  },
  required: ["score", "feedback"],
};
const schema = {
  marketing: section,
  formulacion: section,
  contabilidad: section,
  alerts: { type: "ARRAY", items: text, maxItems: 4 },
  question: text,
};
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
function related(a, b) {
  return (norm(a).match(/[a-z]{5,}/g) || []).some((word) =>
    norm(b).includes(word.replace(/s$/, "")),
  );
}
function valid(s) {
  if (typeof s !== "string" || !s.trim() || s.length > 500)
    throw Error("Texto incompleto");
  return s.trim();
}
function parse(r) {
  if (!Array.isArray(r.alerts) || r.alerts.length > 4)
    throw Error("Alertas no válidas");
  const modules = names.map((k) => {
    const { score, feedback } = r[k];
    if (!Number.isInteger(score) || score < 0 || score > 100)
      throw Error("Puntaje inválido");
    return { score, feedback: valid(feedback) };
  });
  return {
    engine: "Gemini",
    modules,
    alerts: r.alerts.map(valid),
    question: valid(r.question),
  };
}

function inconsistencies(plan, work) {
  const out = [];
  const total = plan.steps.reduce((n, s) => n + s.amount, 0);
  if (total !== plan.goal) out.push("La suma de los hitos difiere de la meta.");
  if (work[2].balance !== plan.goal - plan.steps[0].amount)
    out.push("El saldo no coincide con la meta menos el primer pago.");
  for (const key of ["title", "deliverable"]) {
    const values = plan.steps.map((s) => norm(s[key].trim()));
    if (new Set(values).size < values.length)
      out.push(
        key === "title"
          ? "Hay hitos con el mismo nombre. Diferencia sus entregas."
          : "Dos hitos comparten entregable. Define soportes independientes.",
      );
  }
  const goal = norm(work[0].message).match(
    /(?:meta(?: es| de| es de)?|recaudar|necesitamos)\s*[:$ ]*([\d.]+)/,
  );
  const goalMismatch =
    goal &&
    Number(goal[1].replaceAll(".", "")) >= 1000 &&
    Number(goal[1].replaceAll(".", "")) !== plan.goal;
  if (goalMismatch)
    out.push(
      "La cifra anunciada en la invitación difiere de la meta del plan. Revisa si estás comunicando el total o una parte.",
    );
  return { alerts: out, goalMismatch };
}

function local(plan, work) {
  const { audience, message } = work[0],
    { step, proof } = work[1],
    { record } = work[2],
    h = plan.steps[step];
  const controls = [
    [
      [
        related(plan.title + " " + plan.story, message),
        "Menciona el propósito de «" + plan.title + "».",
      ],
      [
        /apoy|ayud|dona|aport|unete|particip|suma/.test(norm(message)),
        "Invita a " + audience + " a realizar una acción concreta.",
      ],
      [
        message.length >= 65,
        "Explica qué cambiará en tu comunidad con el aporte.",
      ],
    ],
    [
      [
        related(h.title + " " + h.deliverable, proof),
        "Relaciona el soporte con «" + h.title + "».",
      ],
      [
        /factura|informe|foto|comprobante|acta|recibo|registro|lista/.test(
          norm(proof),
        ),
        "Especifica el tipo de soporte para «" + h.title + "».",
      ],
      [
        /cantidad|fecha|precio|valor|numero|modelo|kilos|unidades|\d/.test(
          norm(proof),
        ),
        "Incluye una cantidad, fecha o dato que la fundación pueda contrastar.",
      ],
    ],
    [
      [
        work[2].balance === plan.goal - plan.steps[0].amount,
        "Resta el primer pago a la meta.",
      ],
      [
        /factura|recibo|comprobante|soporte/.test(norm(record)),
        "Indica qué comprobante guardarás para «" + plan.steps[0].title + "».",
      ],
      [
        /fecha|monto|valor|importe|saldo|libro|registro|tabla|hoja/.test(
          norm(record),
        ),
        "Registra fecha y valor del primer pago en tu libro de gastos.",
      ],
    ],
  ];
  const modules = controls.map((checks, i) => {
    const misses = checks.filter(([ok]) => !ok);
    return {
      score: Math.round(((3 - misses.length) * 100) / 3),
      feedback:
        misses.map((x) => x[1]).join(" ") ||
        [
          "Tu invitación incluye una acción. Prueba el mensaje con " +
            audience +
            ".",
          "Contrasta el soporte con la entrega acordada de «" + h.title + "».",
          "Concilia tu registro de «" +
            plan.steps[0].title +
            "» con el movimiento de Stellar.",
        ][i],
    };
  });
  const lowest = modules.findIndex(
    (m) => m.score === Math.min(...modules.map((x) => x.score)),
  );
  return {
    engine: "Reglas locales",
    modules,
    alerts: [],
    question: [
      "¿Qué lograrán " + audience + " si apoyan «" + plan.title + "»?",
      "¿Qué dato del soporte demostrará que recibiste «" + h.title + "»?",
      "¿Cómo vincularás el pago de «" +
        plan.steps[0].title +
        "» con su comprobante?",
    ][lowest],
  };
}
export async function evaluate(plan, work, consent) {
  const { alerts: flags, goalMismatch } = inconsistencies(plan, work);
  let result;
  if (consent === true && configured()) {
    try {
      const prompt =
        "Eres tutor de Renova, en español de Colombia. Evalúa las prácticas 0 marketing (público, mensaje y llamado), 1 formulación (hito elegido por índice desde cero, prueba y criterio observable) y 2 contabilidad (saldo tras pagar el primer hito, registro y soporte). Para cada práctica puntúa 0 a 100 según claridad, coherencia y utilidad. Da una fortaleza y una mejora concreta ligada a este proyecto, máximo 300 caracteres. Señala contradicciones entre respuestas, presupuesto, tiempos y entregables, sin inventar precios de mercado. Si faltan cotizaciones sugiere pedirlas. Incluye una sola pregunta personalizada para mejorar el módulo más débil. Moneda COP. Datos del ejercicio: " +
        JSON.stringify({ plan, practicas: work });
      result = parse(await generate(prompt, schema));
    } catch {}
  }
  if (!result) result = { ...local(plan, work), fallback: consent === true };
  result.alerts = [...new Set([...flags, ...result.alerts])];
  if (goalMismatch) {
    const marketing = result.modules[0];
    marketing.score = Math.min(67, marketing.score);
    marketing.feedback =
      "Aclara si buscas una parte o la meta completa de $" +
      plan.goal.toLocaleString("es-CO") +
      " COP. El puntaje se limita a 67 hasta aclarar la cifra.";
    result.question =
      "¿Cómo explicarías a " +
      work[0].audience +
      " qué parte de la meta quieres financiar con esta invitación?";
  }
  result.ready =
    result.modules.every((m) => m.score >= 70) && result.alerts.length === 0;
  result.date = Date.now();
  return result;
}
