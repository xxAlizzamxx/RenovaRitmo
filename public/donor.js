export const categories = [
  "Economía circular",
  "Conservación",
  "Turismo sostenible",
  "Desarrollo territorial",
];
export const category = (x) => x.org?.line || categories[0];
export const percent = (amount, goal) =>
  goal ? Math.floor((100 * amount) / goal) : 0;
export const donors = ["Luna · Persona", "Sol · Empresa"];
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
export function searchCatalog(
  projects,
  { line = "", status = "", query = "" } = {},
) {
  return projects.filter(
    (x) =>
      x.id &&
      (!line || category(x) === line) &&
      (!status ||
        (status === "open" ? x.raised < x.goal : x.raised === x.goal)) &&
      norm(
        [
          x.name,
          x.title,
          x.org?.town || "Barranquilla",
          x.story,
          category(x),
        ].join(" "),
      ).includes(norm(query.trim())),
  );
}
export function contributions(projects, profile) {
  const list = [],
    seen = new Set();
  for (const project of projects) {
    if (!project.id) continue;
    for (const row of project.requests || []) {
      if (row.profile !== profile) continue;
      const index =
        row.status === "Enviado" && row.hash
          ? project.log.findIndex(
              (e) =>
                e.donation && e.hash === row.hash && e.amount === row.amount,
            )
          : -1;
      if (index >= 0) {
        if (seen.has(row.hash)) continue;
        seen.add(row.hash);
      }
      list.push({ project, row, index });
    }
  }
  return list.sort((a, b) => b.row.date - a.row.date);
}

// Escala ilustrativa del ensayo. Las cuentas se hacen en unidades enteras
// del activo de Testnet antes de presentar el equivalente en COP.
export function payout(gross) {
  if (!Number.isSafeInteger(gross) || gross < 0 || gross > 10000000)
    throw RangeError("Monto fuera del presupuesto de prueba.");
  const grossStroops = gross * 1000;
  const feeStroops = gross * 3;
  const netStroops = grossStroops - feeStroops;
  return {
    grossStroops,
    feeStroops,
    netStroops,
    fee: feeStroops / 1000,
    net: netStroops / 1000,
    grossForNet: Math.ceil(grossStroops / 997),
  };
}
