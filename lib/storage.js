import pg from "pg";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";

const db = process.env.DATABASE_URL && new pg.Pool({
  connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 10000,
});
const key = Buffer.from(process.env.RENOVA_STORAGE_KEY || "", "base64");
if (db && key.length !== 32) throw Error("Falta la clave de almacenamiento");
if (db) {
  db.on("error", () => console.error("Conexión de almacenamiento interrumpida"));
  await db.query("CREATE TABLE IF NOT EXISTS renova_spaces (id text primary key, body bytea not null)");
}

export async function restore(id, cwd) {
  if (!db) return;
  const { rows } = await db.query("SELECT body FROM renova_spaces WHERE id=$1", [id]);
  if (!rows.length) return;
  const b = rows[0].body;
  const dec = createDecipheriv("aes-256-gcm", key, b.subarray(0,12));
  dec.setAAD(Buffer.from(id));
  dec.setAuthTag(b.subarray(12,28));
  const files = JSON.parse(Buffer.concat([dec.update(b.subarray(28)), dec.final()]));
  for (const [name, data] of files) {
    if (name.split(/[\\/]/).some(part => !part || part === ".." || part === ".")) throw Error("Ruta inválida");
    const path = join(cwd, ".local", name);
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    writeFileSync(path, Buffer.from(data,"base64"), {mode:0o600});
  }
}

const pending = new Map();
export async function checkpoint(id, cwd) {
  if (!db) return;
  const root = join(cwd, ".local");
  const files = readdirSync(root, {recursive:true, withFileTypes:true})
    .filter(e => e.isFile() && !e.name.endsWith(".tmp"))
    .map(e => {
      const path = join(e.parentPath, e.name);
      return [path.slice(root.length+1), readFileSync(path,"base64")];
    });
  const iv = randomBytes(12);
  const enc = createCipheriv("aes-256-gcm", key, iv);
  enc.setAAD(Buffer.from(id));
  const data = Buffer.concat([enc.update(JSON.stringify(files)),enc.final()]);
  const body = Buffer.concat([iv, enc.getAuthTag(), data]);
  const save = async () => db.query("INSERT INTO renova_spaces VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET body=excluded.body", [id,body]);
  const task = (pending.get(id) || Promise.resolve()).then(save,save);
  pending.set(id,task);
  try { await task; } finally { if (pending.get(id) === task) pending.delete(id); }
}
