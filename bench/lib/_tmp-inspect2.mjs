import Database from "better-sqlite3";
const db = new Database("C:/Users/ratin/Desktop/murmur-mcp/.murmur/murmur.db", { readonly: true });
const q = (sql, ...a) => db.prepare(sql).all(...a);
console.log("== BACKTEST-5 worlds ==");
for (const w of q("SELECT id,name,slug,stage,round,created_at,updated_at FROM worlds WHERE description LIKE 'BACKTEST-5%' ORDER BY created_at")) {
  const ents = q("SELECT COUNT(*) c FROM entities WHERE world_id=?", w.id)[0].c;
  const ps = q("SELECT COUNT(*) c FROM personas WHERE world_id=?", w.id)[0].c;
  const ts = q("SELECT COUNT(*) c FROM tasks WHERE world_id=?", w.id)[0].c;
  const seeds = q("SELECT title FROM seeds WHERE world_id=?", w.id).map(r=>r.title).join("|");
  console.log(`${w.id} ${w.name} stage=${w.stage} round=${w.round} ents=${ents} personas=${ps} tasks=${ts} seed="${seeds}"`);
}
console.log("\n== heroku w_48352344 entities ==");
for (const e of q("SELECT name,type,salience FROM entities WHERE world_id='w_48352344' ORDER BY salience DESC")) console.log(e.type, e.salience, e.name);
console.log("\n== heroku personas ==");
for (const p of q("SELECT id,name,handle,archetype,platform,stances FROM personas WHERE world_id='w_48352344'")) console.log(p.id, p.name, p.archetype, p.platform, p.stances);
console.log("\n== tasks in heroku ==");
for (const t of q("SELECT id,kind,round,created_at FROM tasks WHERE world_id='w_48352344' ORDER BY created_at")) console.log(t.id, t.kind, "round="+t.round, t.created_at);
console.log("\n== task t_12 world ==");
console.log(JSON.stringify(q("SELECT id,world_id,kind,round FROM tasks WHERE id='t_12'")));
console.log("\n== broadcom w_e37fd991 entities (first 30) ==");
for (const e of q("SELECT name,type FROM entities WHERE world_id='w_e37fd991' ORDER BY salience DESC LIMIT 30")) console.log(e.type, e.name);
console.log("\n== broadcom personas ==");
for (const p of q("SELECT id,name,handle,archetype FROM personas WHERE world_id='w_e37fd991'")) console.log(p.id, p.name, p.handle, p.archetype);
