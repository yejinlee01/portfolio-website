import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";

// Exercise the actual server modules with a simulated platform identity and no database.
let currentUser = null;
let ownerEmail = "owner@example.test";
let draftReads = 0;
const user = (email) => ({ userId: "site-test-user", email });
const env = {
  get ARCHIVE_ADMIN_EMAIL() { return ownerEmail; },
  get DB() { throw new Error("Unauthorized database access"); },
  get BUCKET() { throw new Error("Unauthorized image access"); },
};
const signInPath = (path) => `/signin-with-chatgpt?return_to=${encodeURIComponent(path)}`;
const dependencies = {
  zod: { z },
  "cloudflare:workers": { env },
  "@/app/chatgpt-auth": {
    getChatGPTUser: async () => currentUser,
    chatGPTSignInPath: signInPath,
    chatGPTSignOutPath: () => "/signout-with-chatgpt?return_to=%2Fadmin",
  },
  "next/navigation": { redirect: (url) => { throw Object.assign(new Error("redirect"), { url }); } },
  "react/jsx-runtime": { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) },
  "@/lib/archive": { readArchive: async (drafts) => { assert.equal(drafts, true); draftReads++; return { projects: [{ id: "fixture" }], categories: [] }; } },
  "./admin-client": { __esModule: true, default: "AdminClient" },
  "@/lib/site-defaults": { siteDefaults: {} },
};

function loadModule(relativePath) {
  const filename = fileURLToPath(new URL(`../${relativePath}`, import.meta.url));
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, {
    module, exports: module.exports, Response, URL,
    process: { env: { NODE_ENV: "development" } },
    require: (name) => { assert.ok(name in dependencies, `Unexpected dependency: ${name}`); return dependencies[name]; },
  }, { filename });
  return module.exports;
}

const auth = loadModule("lib/admin-auth.ts");
dependencies["@/lib/admin-auth"] = auth;
dependencies["@/lib/about-content"] = loadModule("lib/about-content.ts");
const page = loadModule("app/admin/page.tsx");
const routes = ["projects", "categories", "settings", "upload", "order"].map((name) => loadModule(`app/api/admin/${name}/route.ts`));
routes.push(loadModule("app/api/import-archive/route.ts"));
const unreadableRequest = { json() { throw new Error("Unauthorized body read"); }, formData() { throw new Error("Unauthorized upload read"); } };

for (const identity of [null, user("visitor@example.test"), user("seedy@sites.test")]) {
  currentUser = identity;
  assert.equal(await auth.isArchiveAdmin(), false);
  for (const route of routes) {
    const response = await route.POST(unreadableRequest);
    assert.equal(response.status, 403);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  if (identity) {
    const result = await page.default();
    assert.equal(JSON.stringify(result).includes("AdminClient"), false);
  } else {
    await assert.rejects(page.default, (error) => error.url === signInPath("/admin"));
  }
  assert.equal(draftReads, 0);
}

currentUser = user("OWNER@example.test");
assert.equal(await auth.isArchiveAdmin(), true);
assert.equal(await auth.requireAdminResponse(), null);
assert.equal((await page.default()).type, "AdminClient");
assert.equal(draftReads, 1);

for (const configured of [undefined, "", "   "]) {
  ownerEmail = configured;
  for (const identity of [user("owner@example.test"), user("seedy@sites.test")]) {
    currentUser = identity;
    assert.equal(await auth.isArchiveAdmin(), false);
    assert.equal((await auth.requireAdminResponse()).status, 403);
  }
}
console.log("PASS: owner access; anonymous and other accounts denied on admin page and all write routes; missing configuration fails closed.");
