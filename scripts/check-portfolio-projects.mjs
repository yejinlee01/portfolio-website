import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = readFileSync(new URL('../lib/portfolio-projects.ts', import.meta.url), 'utf8');
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, context);
const { portfolioProjectCopy, applyPortfolioProjectCopy } = context.exports;
const preview = JSON.parse(readFileSync(new URL('../lib/portfolio-preview.json', import.meta.url), 'utf8'));
assert.equal(Object.keys(portfolioProjectCopy).length, 5);
for (const [id, copy] of Object.entries(portfolioProjectCopy)) {
 const original = preview.projects.find(project => project.id === id);
 assert.ok(original, `Unknown project ${id}`);
 const result = applyPortfolioProjectCopy(original);
 assert.ok(result.summaryKo.length > 30 && result.summaryEn.length > 30);
 assert.ok(result.bodyKo.length > 200 && result.bodyEn.length > 200);
 assert.ok(result.locationKo && result.locationEn && /^202\d$/.test(result.year));
 assert.equal(result.images, original.images);
 assert.equal(result.status, original.status);
 assert.equal(result.sortOrder, original.sortOrder);
 const edited = { ...result, bodyKo: '사용자가 저장한 새 설명', locationKo: '' };
 assert.equal(applyPortfolioProjectCopy(edited), edited);
 const partiallyEdited = { ...original, bodyKo: '기존 작성된 설명' };
 assert.equal(applyPortfolioProjectCopy(partiallyEdited).bodyKo, '기존 작성된 설명');
 assert.equal(applyPortfolioProjectCopy(result), result);
}
const unmatched = preview.projects.filter(project => !portfolioProjectCopy[project.id]);
for (const project of unmatched) assert.equal(applyPortfolioProjectCopy(project), project);
console.log('Portfolio copy passed: five matched projects, bilingual copy, source metadata, unchanged images/status/order, preserved edits, idempotence, unmatched projects.');
