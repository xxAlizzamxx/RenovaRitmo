import { existsSync } from "node:fs";
import { restEnabled } from "../lib/relay.js";
if (existsSync(".env")) process.loadEnvFile(".env");
import { fork } from "node:child_process";
import { createServer } from "node:http";
import { presentation } from "../lib/jury.js";

const origin = "http://127.0.0.1:4287";
let runner,
  state = { stage: 0, busy: false };
function advance() {
  state.busy = true;
  if (runner) return runner.send("next");
  runner = fork("scripts/testnet.js", [], {
    env: { ...process.env, RENOVA_GUIDED: "1", GEMINI_API_KEY: "" },
  });
  runner.on("message", (snapshot) => {
    if (snapshot.stage === state.stage + 1)
      state = { ...snapshot, busy: false };
  });
  function stopped() {
    if (state.stage !== 14) state = { ...state, busy: false, failed: true };
  }
  runner.on("error", stopped);
  runner.on("exit", stopped);
}
createServer((req, res) => {
  const reply = (code, data, type = "application/json") => {
    res.writeHead(code, {
      "Content-Type": type,
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(typeof data === "string" ? data : JSON.stringify(data));
  };
  if (req.headers.host !== "127.0.0.1:4287") return reply(403, {});
  if (req.method === "GET") {
    if (req.url === "/")
      return reply(
        200,
        presentation(true, "", restEnabled()),
        "text/html; charset=utf-8",
      );
    if (req.url === "/estado") return reply(200, state);
  }
  if (
    req.method === "POST" &&
    req.headers.origin === origin &&
    req.headers["x-renova"] === "jurado" &&
    req.url === "/avanzar/" + state.stage
  ) {
    if (state.busy || state.failed || state.stage === 14)
      return reply(409, state);
    advance();
    return reply(202, state);
  }
  reply(404, {});
}).listen(4287, "127.0.0.1", () => console.log("Demo guiada · " + origin));
