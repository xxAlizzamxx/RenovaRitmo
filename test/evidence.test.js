import test from "node:test";
import assert from "node:assert/strict";
import { analyze, grade, inspectText } from "../lib/evidence.js";
const h = {
  title: "Compra de tambores",
  deliverable: "Dos tambores",
  code: "RENOVA-T1-ABC",
  amount: 500000,
  start: "2025-03-10T15:00:00Z",
  kind: "invoice",
};
test("La lectura local cruza monto y fecha sin certificar calidad visual", async () => {
  const r = await analyze(
    Buffer.from("Tambores Total: $500.000 10/03/2025"),
    h,
    false,
  );
  assert.equal(r.level, "yellow");
  assert.equal(r.good.length, 3);
});
test("Marca factura antigua y monto distinto", () => {
  const r = grade(
    h,
    inspectText("Tambores Total: $100.000 2024-01-01", h),
    "local",
  );
  assert.equal(r.level, "red");
  assert.equal(r.alerts.length, 3);
});
test("El código por sí solo no acredita objetos ni escritura manual", () => {
  const photo = { ...h, kind: "photo" };
  const f = { concept: "yes", code: h.code, paper: "yes", quality: "clear" };
  assert.equal(grade(photo, f, "Gemini").level, "green");
  assert.equal(grade(photo, { ...f, concept: "no" }, "Gemini").level, "red");
  assert.equal(grade(photo, { ...f, code: "DISTINTO" }, "Gemini").level, "red");
  assert.equal(grade(photo, { ...f, code: null }, "Gemini").level, "yellow");
});
test("La imagen se procesa con OCR local sin envío externo", async () => {
  const { createCanvas } = await import("@napi-rs/canvas");
  const c = createCanvas(950, 190);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 950, 190);
  ctx.fillStyle = "black";
  ctx.font = "45px Arial";
  ctx.fillText("Tambores", 30, 60);
  ctx.fillText("Total: 500000", 30, 130);
  const r = await analyze(c.toBuffer("image/png"), h, false);
  assert.equal(r.engine, "OCR local en español");
  assert.ok(r.good.length >= 1);
});
