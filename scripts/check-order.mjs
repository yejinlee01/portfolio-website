import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import vm from "node:vm";
import ts from "typescript";

const sqlite = new DatabaseSync(":memory:");
for (const file of ["0000_slim_amazoness.sql", "0001_peaceful_bloodstorm.sql", "0002_careless_trish_tilby.sql"]) sqlite.exec(readFileSync(new URL(`../drizzle/${file}`, import.meta.url), "utf8"));
sqlite.exec("INSERT INTO categories VALUES ('c1','건축','Architecture',0),('c2','글','Writing',1),('c3','사진','Photography',2); INSERT INTO projects(id,title_ko,status,sort_order,created_at,updated_at) VALUES ('p1','작품1','published',0,'2026-01-01','2026-01-01'),('p2','초안2','draft',1,'2026-01-02','2026-01-02'),('p3','작품3','published',2,'2026-01-03','2026-01-03');");
let failBatch = false, authorized = true;
const database = {
  prepare(sql) {
    let params = [];
    const statement = { sql, get params() { return params; }, bind(...values) { params = values; return statement; }, async all() { return { results: sqlite.prepare(sql).all(...params) }; }, async first() { return sqlite.prepare(sql).get(...params) ?? null; }, async run() { return sqlite.prepare(sql).run(...params); } };
    return statement;
  },
  async batch(statements) {
    sqlite.exec("BEGIN");
    try {
      for (const [index, statement] of statements.entries()) {
        sqlite.prepare(statement.sql).run(...statement.params);
        if (failBatch && index === 0) throw new Error("Simulated database failure");
      }
      sqlite.exec("COMMIT");
    } catch (error) { sqlite.exec("ROLLBACK"); throw error; }
  },
};
const env = { DB: database };
function load(path) {
  const filename = new URL(`../${path}`, import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const module = { exports: {} };
  vm.runInNewContext(outputText, { module, exports: module.exports, Response, crypto, require: (name) => {
    if (name === "cloudflare:workers") return { env };
    if (name === "@/lib/admin-auth") return { requireAdminResponse: async () => authorized ? null : Response.json({ error: "Forbidden" }, { status: 403 }) };
    throw new Error(name);
  } });
  return module.exports;
}
const order = load("app/api/admin/order/route.ts");
const projects = load("app/api/admin/projects/route.ts");
const categories = load("app/api/admin/categories/route.ts");
const request = (payload) => new Request("https://example.test/api/admin/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
const rows = (table) => sqlite.prepare(`SELECT * FROM ${table} ORDER BY sort_order`).all();
const before = rows("projects");
assert.equal((await order.POST(request({ type: "projects", ids: ["p3", "p1", "p2"], previousIds: ["p1", "p2", "p3"] }))).status, 200);
assert.deepEqual(rows("projects").map((p) => p.id), ["p3", "p1", "p2"]);
for (const original of before) { const changed = rows("projects").find((p) => p.id === original.id); assert.deepEqual({ ...changed, sort_order: original.sort_order }, { ...original }); }
assert.equal((await order.POST(request({ type: "categories", ids: ["c2", "c3", "c1"], previousIds: ["c1", "c2", "c3"] }))).status, 200);
assert.deepEqual(rows("categories").map((c) => c.id), ["c2", "c3", "c1"]);
for (const payload of [null, {}, { type: "projects;DROP TABLE projects", ids: ["p1"], previousIds: ["p1"] }, { type: "projects", ids: ["p1", "p1", "p3"], previousIds: ["p3", "p1", "p2"] }]) assert.equal((await order.POST(request(payload))).status, 400);
for (const ids of [["p1"], ["p3", "p1", "unknown"]]) assert.equal((await order.POST(request({ type: "projects", ids, previousIds: ["p3", "p1", "p2"] }))).status, 409);
assert.equal((await order.POST(request({ type: "projects", ids: ["p1", "p2", "p3"], previousIds: ["p1", "p2", "p3"] }))).status, 409);
failBatch = true;
assert.equal((await order.POST(request({ type: "projects", ids: ["p1", "p2", "p3"], previousIds: ["p3", "p1", "p2"] }))).status, 500);
assert.deepEqual(rows("projects").map((p) => p.id), ["p3", "p1", "p2"]);
failBatch = false;
// A stale editor save cannot undo the independently saved display order.
assert.equal((await projects.POST(request({ id: "p1", titleKo: "수정한 제목", status: "draft", sortOrder: 99 }))).status, 200);
assert.equal(rows("projects").find((p) => p.id === "p1").sort_order, 1);
assert.equal((await categories.POST(request({ id: "c1", nameKo: "공간", nameEn: "Space", sortOrder: 99 }))).status, 200);
assert.equal(rows("categories").find((c) => c.id === "c1").sort_order, 2);
assert.equal((await projects.POST(request({ id: "p4", titleKo: "새 작품", status: "draft", sortOrder: 0 }))).status, 200);
assert.equal(rows("projects").at(-1).id, "p4");
assert.equal((await categories.POST(request({ id: "c4", nameKo: "기타", nameEn: "Other", sortOrder: 0 }))).status, 200);
assert.equal(rows("categories").at(-1).id, "c4");
authorized = false;
assert.equal((await order.POST({ json() { throw new Error("Must reject before reading body"); } })).status, 403);
sqlite.close();
console.log("PASS: project/category reorder; draft and content preservation; invalid/stale lists rejected; atomic failure; editor saves preserve order; new items append; unauthorized request denied.");
