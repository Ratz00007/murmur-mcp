import Database from "better-sqlite3";
const db = new Database("C:/Users/ratin/Desktop/murmur-mcp/.murmur/murmur.db", { readonly: true });
console.log(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(t=>t.name).join("\n"));
console.log("--- generations cols:", db.prepare("PRAGMA table_info(generations)").all().map(c=>c.name).join(","));
console.log("--- generations sample:");
for (const r of db.prepare("SELECT * FROM generations LIMIT 5").all()) console.log(JSON.stringify(r).slice(0,600));
