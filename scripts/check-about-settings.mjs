import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";

let allowed = true;
let writes = 0;
let stored = { siteTitle: "Existing title", footerKo: "기존 문구", footerEn: "Existing footer", aboutKo: "기존 소개", aboutEn: "Existing bio", contactEmail: "existing@example.test", resumeEntries: "[]", profileLinks: "[]" };
const dependencies = {
  zod: { z },
  "@/lib/admin-auth": { requireAdminResponse: async () => allowed ? null : Response.json({}, { status: 403 }) },
  "cloudflare:workers": { env: { DB: { prepare(sql) {
    return {
      first: async () => structuredClone(stored),
      bind: (...values) => ({ run: async () => {
        assert.ok(sql.startsWith("INSERT INTO site_settings"));
        const keys = ["aboutKo", "aboutEn", "contactEmail", "siteTitle", "footerKo", "footerEn", "resumeEntries", "profileLinks"];
        stored = Object.fromEntries(keys.map((key, i) => [key, values[i]])); writes++;
      } }),
    };
  } } } },
};
function load(relativePath) {
  const filename = fileURLToPath(new URL(`../${relativePath}`, import.meta.url));
  const code = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(code, { module, exports: module.exports, Response, URL, require: (name) => {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`); return dependencies[name];
  } }, { filename });
  return module.exports;
}
dependencies["@/lib/site-defaults"] = load("lib/site-defaults.ts");
dependencies["@/lib/about-content"] = load("lib/about-content.ts");
const { POST } = load("app/api/admin/settings/route.ts");
const post = (input) => POST({ json: async () => input });
const entry = { id: "cv-1", section: "education", period: "2020–2024", titleKo: "로컬 검증용 학력", titleEn: "Local test education", descriptionKo: "상세 내용", descriptionEn: "Details" };
const link = { id: "link-1", label: "Profile", url: "https://example.com/profile" };
assert.equal((await post({ resumeEntries: [entry], profileLinks: [link] })).status, 200);
assert.equal(stored.aboutKo, "기존 소개");
assert.equal(stored.contactEmail, "existing@example.test");
assert.deepEqual(JSON.parse(stored.resumeEntries), [entry]);
assert.deepEqual(JSON.parse(stored.profileLinks), [link]);
assert.equal((await post({ siteTitle: "New title" })).status, 200);
assert.deepEqual(JSON.parse(stored.resumeEntries), [entry]);
assert.deepEqual(JSON.parse(stored.profileLinks), [link]);
const secondEntry = { ...entry, id: "cv-2", section: "experience", titleKo: "로컬 검증용 경력", titleEn: "" };
assert.equal((await post({ resumeEntries: [secondEntry, { ...entry, period: "2025" }] })).status, 200);
assert.deepEqual(JSON.parse(stored.resumeEntries).map((item) => item.id), ["cv-2", "cv-1"]);
assert.equal(JSON.parse(stored.resumeEntries)[1].period, "2025");
const writesBeforeInvalid = writes;
for (const url of ["javascript:alert(1)", "data:text/html,test", "http://example.com", "https://name:password@example.com", "not-a-url"]) {
  assert.equal((await post({ profileLinks: [{ ...link, url }] })).status, 400);
}
for (const input of [null, [], { resumeEntries: [{ ...entry, titleKo: "", titleEn: "" }] }, { resumeEntries: [entry, entry] }, { profileLinks: [{ ...link, label: "" }] }, { profileLinks: [link, link] }, { profileLinks: Array.from({ length: 21 }, (_, i) => ({ ...link, id: String(i) })) }]) {
  assert.equal((await post(input)).status, 400);
}
assert.equal(writes, writesBeforeInvalid);
allowed = false;
assert.equal((await post({ resumeEntries: [], profileLinks: [] })).status, 403);
assert.equal(writes, writesBeforeInvalid);
allowed = true;
assert.equal((await post({ resumeEntries: [], profileLinks: [] })).status, 200);
assert.deepEqual(JSON.parse(stored.resumeEntries), []);
assert.deepEqual(JSON.parse(stored.profileLinks), []);
assert.equal(stored.aboutKo, "기존 소개");
console.log("PASS: CV and links save/edit/reorder/remove; existing content and older partial updates preserved; invalid URLs and unauthorized writes rejected.");
