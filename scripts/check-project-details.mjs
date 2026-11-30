import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../lib/project-details.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, context);
const { projectDetails } = context.exports;
const project = { year: '2026', locationKo: '제주', locationEn: 'Jeju', roleKo: '', roleEn: '', mediumKo: '', mediumEn: '', bodyKo: '상세 설명입니다.\n\n유형: 졸업설계\n프로그램: 메모리얼\n층수: 지상 1층', bodyEn: 'Detailed description.\n\nType: Graduation project\nProgram: Memorial\nFloors: One above ground' };
for (const language of ['ko', 'en']) {
 const result = projectDetails(project, language);
 assert.equal(result.metadata.length, 5);
 assert.equal(result.metadata[0][1], '2026');
 assert.ok(!result.body.includes('프로그램:') && !result.body.includes('Program:'));
 assert.ok(result.body.includes(language === 'ko' ? '상세 설명' : 'Detailed description'));
}
assert.equal(projectDetails({ ...project, bodyKo: '유형에 관한 일반적인 문장입니다.' }, 'ko').body, '유형에 관한 일반적인 문장입니다.');
assert.equal(projectDetails({ ...project, bodyKo: '' }, 'ko').metadata.length, 5);
console.log('Project details passed: bilingual metadata, unchanged narrative, no duplicate information and language fallback.');
