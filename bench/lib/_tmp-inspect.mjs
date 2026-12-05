import Database from "better-sqlite3";
const db = new Database("C:/Users/ratin/Desktop/murmur-mcp/.murmur/murmur.db", { readonly: true });
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log("TABLES:", tables.map(t=>t.name).join(", "));
for (const t of tables) {
  if (!/world|task|persona|seed|entity/i.test(t.name)) continue;
  const cols = db.prepare(`PRAGMA table_info(${t.name})`).all().map(c=>c.name);
  console.log("\n==", t.name, "cols:", cols.join(","));
  try {
    const rows = db.prepare(`SELECT * FROM ${t.name} LIMIT 200`).all();
    for (const r of rows.slice(0,80)) console.log(JSON.stringify(r).slice(0,500));
  } catch(e){ console.log("ERR", e.message); }
}
