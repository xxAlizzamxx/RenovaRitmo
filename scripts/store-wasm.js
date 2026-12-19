import { copyFileSync } from "node:fs";
copyFileSync(
  "contract/target/wasm32v1-none/release/renova_ritmo.wasm",
  "contract/renova_ritmo.wasm",
);
