import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { fork } from "node:child_process";
import { createServer } from "node:net";
import { randomBytes } from "node:crypto";
import { reserve } from "../lib/limits.js";

test("La cuota se mantiene en disco y cambia de día en UTC", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "renova-usage-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "test.json");
  const today = new Date("2026-12-19T23:59:59Z");
  for (let i = 0; i < 12; i++) reserve("gemini", today, file);
  assert.throws(() => reserve("gemini", today, file), /diario/);
  reserve("trustless", today, file);
  reserve("gemini", new Date("2026-12-20T00:00:00Z"), file);
});

test(
  "Dos invitaciones aíslan sus expedientes y permiten practicar hasta el sello sin llamadas externas",
  { timeout: 30000 },
  async (t) => {
    const data = mkdtempSync(join(tmpdir(), "renova-jury-"));
    const probe = createServer().listen(0, "127.0.0.1");
    await once(probe, "listening");
    const port = probe.address().port;
    await new Promise((done) => probe.close(done));
    const origin = "http://127.0.0.1:" + port;
    const codes = [
      randomBytes(24).toString("hex"),
      randomBytes(24).toString("hex"),
    ];
    const server = fork(
      new URL("../scripts/invitados.js", import.meta.url),
      [],
      {
        silent: true,
        execArgv: [],
        env: {
          ...process.env,
          RENOVA_ORIGIN: origin,
          PORT: String(port),
          RENOVA_DATA: data,
          RENOVA_INVITES: codes.join(","),
          GEMINI_API_KEY: "",
          TRUSTLESS_WORK_API_KEY: "",
        },
      },
    );
    t.after(async () => {
      if (server.exitCode === null) {
        server.kill();
        await once(server, "exit");
      }
      rmSync(data, { recursive: true, force: true, maxRetries: 5 });
    });
    await once(server.stdout, "data");
    const call = (path, cookie = "", body, from = origin) =>
      fetch(origin + path, {
        redirect: "manual",
        method: body ? "POST" : "GET",
        body,
        headers: {
          cookie,
          origin: from,
          "content-type":
            path === "/api"
              ? "application/json"
              : "application/x-www-form-urlencoded",
        },
      });
    assert.equal((await call("/api")).status, 401);
    assert.equal((await call("/entrar", "", "code=invalid")).status, 401);
    const login = async (code) => {
      const r = await call("/entrar", "", "code=" + code);
      assert.equal(r.status, 303);
      const cookie = r.headers.get("set-cookie");
      assert.match(cookie, /HttpOnly; SameSite=Strict/);
      return cookie.split(";")[0];
    };
    const a = await login(codes[0]),
      b = await login(codes[1]);
    const api = (cookie, d) => call("/api", cookie, JSON.stringify(d));
    const first = await (await call("/api", a)).json();
    assert.equal(first.vision, false);
    assert.equal(
      (await call("/api", a, "{}", "https://example.org")).status,
      403,
    );
    const p = await (
      await api(a, {
        action: "create",
        name: "Tamboras",
        town: "Soledad",
        line: "Economía circular",
        mission: "Cuidamos el río con jornadas musicales.",
        experience: "Tres jornadas comunitarias.",
      })
    ).json();
    assert.ok(p.key);
    assert.deepEqual((await (await call("/api", b)).json()).projects, []);
    assert.equal(
      (await api(b, { key: p.key, action: "plan", ...first.sample })).status,
      400,
    );
    const run = async (d) => {
      const r = await api(a, { key: p.key, ...d });
      const value = await r.json();
      assert.equal(r.status, 200, value.error);
      return value;
    };
    await run({ action: "plan", ...first.sample });
    for (const slot of ["rut", "camara", "aval"]) {
      const file = Buffer.from(
        await (await call("/ejemplos/" + slot + ".pdf", a)).arrayBuffer(),
      ).toString("base64");
      await run({ action: "document", slot, file });
    }
    await run({
      action: "lesson",
      id: 0,
      audience: "Vecinos",
      message: "Ayúdanos a recoger residuos al ritmo de la música.",
    });
    await run({
      action: "lesson",
      id: 1,
      step: 1,
      proof: "Acta de entrega y evidencia del equipo.",
    });
    await run({
      action: "lesson",
      id: 2,
      balance: 500000,
      record: "Archivo de facturas y recibos.",
    });
    assert.ok((await run({ action: "coach", consent: false })).coach);
    await run({ action: "requestSeal" });
    assert.equal((await api(a, { key: p.key, action: "seal" })).status, 400);
    assert.ok((await run({ action: "seal", practice: "on" })).sealed);
    await call("/salir", a, "exit");
    assert.equal((await call("/api", a)).status, 401);
    const back = await login(codes[0]);
    assert.equal(
      (await (await call("/api", back)).json()).projects[0].key,
      p.key,
    );
  },
);
