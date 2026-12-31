import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../lib/project-details.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, context);
const { projectDetails } = context.exports;
const project = { titleKo: '알뜨르: 기억이 흐르는 뜰', titleEn: 'Altteureu: Flowing Memories', year: '2026', typeKo: '졸업설계', typeEn: 'Graduation project', locationKo: '제주', locationEn: 'Jeju', scaleKo: '메모리얼, 지상 1층', scaleEn: 'Memorial, one floor', roleKo: '개인 작업', roleEn: 'Individual work', awardKo: '우수상', awardEn: 'Excellence Award', bodyKo: '상세 설명입니다.', bodyEn: 'Detailed description.' };
const labels = { ko: ['유형', '위치', '규모', '역할', '수상'], en: ['Type', 'Location', 'Scale', 'Role', 'Award'] };
for (const language of ['ko', 'en']) {
  const result = projectDetails(project, language);
  assert.equal(result.metadata.map(([label]) => label).join(), labels[language].join());
  assert.ok(result.metadata[0][1].endsWith(', 2026'));
  assert.equal(`${result.name}: ${result.subtitle}`, language === 'ko' ? project.titleKo : project.titleEn);
}
assert.equal(projectDetails({ ...project, awardKo: '', awardEn: '' }, 'ko').metadata.length, 4);
assert.equal(projectDetails({ ...project, typeKo: '', typeEn: '' }, 'ko').metadata[0].join(), '연도,2026');
assert.equal(projectDetails({ ...project, bodyKo: '' }, 'ko').body, project.bodyEn);
console.log('Project details passed: five labelled rows, empty rows hidden, title split and language fallback.');
