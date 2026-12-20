import { existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";

// Cada proceso de jurado escribe en su propia carpeta. Reservar antes de la
// llamada también contabiliza intentos fallidos y evita reinicios de cuota.
const caps = { gemini: 12, trustless: 100, write: 180, check: 60 };
export function reserve(kind, now = new Date(), file = ".local/usage.json") {
  const day = now.toISOString().slice(0, 10);
  let usage = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  if (usage.day !== day) usage = { day };
  if (!Object.hasOwn(caps, kind) || (usage[kind] || 0) >= caps[kind])
    throw Object.assign(
      Error("Límite diario de prueba alcanzado. Vuelve mañana (UTC)."),
      { expected: true },
    );
  usage[kind] = (usage[kind] || 0) + 1;
  writeFileSync(file + ".tmp", JSON.stringify(usage), { mode: 0o600 });
  renameSync(file + ".tmp", file);
}
export function limit(kind) {
  if (process.env.RENOVA_WORKER) reserve(kind);
}
