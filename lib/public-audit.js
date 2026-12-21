import { Address } from "@stellar/stellar-sdk";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { report } from "../public/report.js";

const { pitch, replay } = JSON.parse(
  readFileSync(new URL("../demo/audit.json", import.meta.url), "utf8"),
);

export function auditPage(project, creation = {}) {
  const target = Address.fromString(project.id).toScVal().toXDR("base64");
  return report(project, { ...creation, target });
}

export function pitchPage() {
  return auditPage({
    ...pitch,
    name: "EcoRitmo · Caso del video",
    title: "Tambores para el cambio",
    story: "Auditoría del pitch · 11 operaciones en Stellar Testnet. Se pagó primero el sonido, después los tambores y al final la jornada.",
    asset: "USDC",
    provider: "trustless-work-v1",
    raised: 1000000,
    paid: 1000000,
  }, pitch);
}

export function replayPage(project) {
  return auditPage({ ...project, ...replay });
}

// Permitir únicamente el código del verificador, también en páginas por invitación.
export function auditPolicy(html) {
  const script = html.slice(html.lastIndexOf("<script>") + 8, html.lastIndexOf("</script>"));
  const hash = createHash("sha256").update(script.replace(/\r\n/g, "\n")).digest("base64");
  return `default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; connect-src https://horizon-testnet.stellar.org; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`;
}
