import { randomUUID, randomBytes } from "node:crypto";
import { existsSync, writeFileSync, readFileSync } from "node:fs";
import { act, check, persist, projects } from "./project.js";
const file = ".local/revision.txt";
if (!existsSync(file))
  writeFileSync(file, randomBytes(6).toString("hex"), {
    flag: "wx",
    mode: 0o600,
  });
const reviewer = readFileSync(file, "utf8").trim();
const registry = [
  {
    name: "Luna · Persona",
    code: "DEMO-101",
    source: "donor",
    origins: ["Salario", "Ahorros"],
  },
  {
    name: "Sol · Empresa",
    code: "DEMO-202",
    source: "foundation",
    origins: ["Ventas", "Excedentes"],
    owner: "Luna",
  },
];
export function assess(rows, data, now = Date.now()) {
  const profile = registry.find((x) => x.name === data.profile);
  check(
    profile &&
      data.code === profile.code &&
      (!profile.owner || data.owner === profile.owner),
    "El documento o el beneficiario no coincide con el registro ficticio.",
  );
  check(
    profile.origins.includes(data.origin) && data.declared === "on",
    "Confirma el origen de los fondos.",
  );
  const recent = rows.filter(
    (x) => x.owner === "Luna" && now - x.date < 86400000,
  );
  const alerts = [];
  if (data.amount >= 200000) alerts.push("Monto individual alto");
  if (recent.length >= 2) alerts.push("Aportes repetidos en 24 horas");
  if (recent.reduce((n, x) => n + x.amount, data.amount) >= 300000)
    alerts.push("Acumulado diario elevado");
  if (recent.some((x) => x.profile !== profile.name))
    alerts.push("Perfiles relacionados por beneficiario final");
  if (profile.owner) alerts.push("Validar empresa y beneficiario final");
  return {
    id: randomUUID(),
    date: now,
    profile: profile.name,
    owner: "Luna",
    source: profile.source,
    origin: data.origin,
    amount: data.amount,
    alerts,
    status: alerts.length ? "Pendiente" : "Autorizado",
  };
}
// Solo el depósito conciliado puede respaldar un certificado. Nunca se
// toma el monto, el titular o la referencia de un formulario del cliente.
function certificate(p, r, d) {
  const deposit = p.log.find(
    (e) => e.donation && e.hash === r?.hash && e.amount === r.amount,
  );
  check(
    p.id && r?.status === "Enviado" && /^[a-f0-9]{64}$/.test(r.hash) && deposit,
    "Se necesita un aporte confirmado.",
  );
  const previous = r.certificate;
  if (d.action === "askCertificate") {
    const profile = registry.find((x) => x.name === r.profile);
    check(
      profile && profile.code === d.code,
      "Revisa el documento de prueba del donante.",
    );
    check(
      !previous || previous.status === "Devuelto",
      "El aporte ya tiene una solicitud o un certificado.",
    );
    check(
      !projects.some((x) =>
        x.requests?.some(
          (other) => other !== r && other.hash === r.hash && other.certificate,
        ),
      ),
      "Este depósito ya tiene una solicitud.",
    );
    r.certificate = {
      status: "Pendiente",
      requested: Date.now(),
      history: previous?.history || [],
    };
  } else {
    check(reviewer && d.pin === reviewer, "Clave de revisión incorrecta.");
    check(
      previous?.status === "Pendiente" && previous.requested === d.requested,
      "Actualiza el panel para revisar la solicitud vigente.",
    );
    const reviewed = Date.now();
    if (d.decision === "Devolver") {
      check(
        typeof d.reason === "string" &&
          d.reason.trim().length >= 8 &&
          d.reason.length <= 180,
        "Escribe un motivo de 8 a 180 caracteres.",
      );
      previous.status = "Devuelto";
      previous.history.push({
        requested: previous.requested,
        reviewed,
        reason: d.reason.trim(),
      });
    } else {
      check(d.decision === "Emitir", "Selecciona una decisión válida.");
      Object.assign(previous, {
        status: "Emitido",
        number: "RR-" + randomUUID().toUpperCase(),
        issued: reviewed,
        depositDate: deposit.date,
        hash: r.hash,
        amount: r.amount,
        profile: r.profile,
        title: p.title,
        organization: p.name,
        asset: p.asset || "XLM",
        contract: p.id,
      });
    }
  }
  persist();
  return p;
}
export async function gate(p, d) {
  const rows = (p.requests ??= []);
  const valid = (n) =>
    check(
      p.id && Number.isSafeInteger(n) && n > 0 && n <= p.goal - p.raised,
      "Revisa el saldo disponible de la campaña.",
    );
  if (d.action === "screen") {
    valid(d.amount);
    rows.unshift(
      assess(
        projects.flatMap((x) => x.requests || []),
        d,
      ),
    );
    persist();
    return p;
  }
  const r = rows.find((x) => x.id === d.request);
  if (["askCertificate", "reviewCertificate"].includes(d.action))
    return certificate(p, r, d);
  if (d.action === "decide") {
    check(reviewer && d.pin === reviewer, "Clave de revisión incorrecta.");
    check(
      r?.status === "Pendiente" &&
        ["Autorizado", "Rechazado"].includes(d.decision),
      "Solicitud ya resuelta o inválida.",
    );
    check(
      typeof d.reason === "string" &&
        d.reason.trim().length >= 8 &&
        d.reason.length <= 160,
      "Indica un motivo de 8 a 160 caracteres.",
    );
    Object.assign(r, {
      status: d.decision,
      reason: d.reason.trim(),
      reviewed: Date.now(),
    });
    persist();
    return p;
  }
  check(
    d.action === "donate" &&
      r?.status === "Autorizado" &&
      Date.now() - r.date < 86400000,
    "Se requiere una solicitud verificada y autorizada vigente.",
  );
  valid(r.amount);
  check(
    d.code === registry.find((x) => x.name === r.profile)?.code,
    "Confirma el documento de prueba.",
  );
  r.status = "Por conciliar";
  persist();
  await act(p, { action: "donate", amount: r.amount, source: r.source });
  r.status = "Enviado";
  r.hash = p.log[0].hash;
  persist();
  return p;
}
