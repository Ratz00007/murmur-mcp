import Database from "better-sqlite3";
const db = new Database("C:/Users/ratin/Desktop/murmur-mcp/.murmur/murmur.db", { readonly: true });
const q = (sql, ...a) => db.prepare(sql).all(...a);
console.log("== BACKTEST-5 worlds ==");
for (const w of q("SELECT id,name,stage,round,created_at,updated_at FROM worlds WHERE description LIKE 'BACKTEST-5%' ORDER BY created_at")) {
  const ents = q("SELECT COUNT(*) c FROM entities WHERE world_id=?", w.id)[0].c;
  const ps = q("SELECT COUNT(*) c FROM personas WHERE world_id=?", w.id)[0].c;
  const ts = q("SELECT COUNT(*) c FROM generations WHERE world_id=?", w.id)[0].c;
  console.log(`${w.id} ${w.name} stage=${w.stage} round=${w.round} ents=${ents} personas=${ps} tasks=${ts}`);
}
console.log("\n== heroku w_48352344 entities ==");
for (const e of q("SELECT name,type,salience FROM entities WHERE world_id='w_48352344' ORDER BY salience DESC")) console.log(e.type, e.salience, e.name);
console.log("\n== heroku personas ==");
for (const p of q("SELECT id,name,handle,archetype,platform,stances FROM personas WHERE world_id='w_48352344'")) console.log(p.id, p.name, p.archetype, p.platform, p.stances);
console.log("\n== heroku generations/tasks ==");
for (const t of q("SELECT id,kind,round,status,created_at FROM generations WHERE world_id='w_48352344' ORDER BY created_at")) console.log(t.id, t.kind, "round="+t.round, t.status, t.created_at);
console.log("\n== t_12 row ==");
console.log(JSON.stringify(q("SELECT id,world_id,kind,round,status FROM generations WHERE id='t_12'")));
console.log("\n== broadcom w_e37fd991 entities count/sample ==");
console.log(q("SELECT COUNT(*) c FROM entities WHERE world_id='w_e37fd991'")[0].c);
for (const e of q("SELECT name,type FROM entities WHERE world_id='w_e37fd991' ORDER BY salience DESC LIMIT 25")) console.log(e.type, e.name);
console.log("\n== broadcom personas ==");
for (const p of q("SELECT id,name,handle,archetype FROM personas WHERE world_id='w_e37fd991'")) console.log(p.id, p.name, p.handle, p.archetype);
