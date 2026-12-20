import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { presentation } from "../lib/jury.js";

test("La demo predeterminada empaqueta el ensayo y sus soportes sin depender del servidor", () => {
  const html = presentation();
  const receipt = JSON.parse(readFileSync("demo/ensayo-completo.json"));
  assert.match(html, /const live=false/);
  assert.match(html, /data:image\/png;base64/);
  assert.doesNotMatch(html, /<script src=|<link rel="stylesheet"/);
  assert.ok(html.includes(receipt.id));
  for (const step of receipt.steps) {
    for (const tx of [step.submitted, step.approved, step.released])
      assert.ok(html.includes(tx));
    assert.ok(
      html.includes(createHash("sha256").update(step.proof).digest("hex")),
    );
  }
});
test("El presentador en vivo requiere activación explícita", () => {
  const html = presentation(true);
  assert.match(html, /const live=true/);
  assert.ok(html.includes("Volver al vivo"));
  assert.ok(html.includes("Ver ensayo guardado"));
});
