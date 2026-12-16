import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');

test('M4: all five portfolio sections exist with semantic h1 -> h2 heading hierarchy', () => {
  const introSrc = fs.readFileSync(
    path.join(rootDir, 'src/components/sections/IntroHeader.tsx'),
    'utf8'
  );
  assert.ok(introSrc.includes('01 // INTRODUCTION'));
  assert.ok(introSrc.includes('<h1'));

  const secondarySections = [
    { file: 'AboutSection.tsx', marker: '02 // ABOUT ME', id: 'id="about"' },
    { file: 'SkillsSection.tsx', marker: '03 // SKILLS', id: 'id="skills"' },
    { file: 'ProjectsSection.tsx', marker: '04 // PROJECTS', id: 'id="projects"' },
    { file: 'ContactSection.tsx', marker: '05 // CONTACT', id: 'id="contact"' },
  ];

  for (const sec of secondarySections) {
    const src = fs.readFileSync(
      path.join(rootDir, 'src/components/sections', sec.file),
      'utf8'
    );
    assert.ok(src.includes(sec.marker), `Missing index ${sec.marker} in ${sec.file}`);
    assert.ok(src.includes(sec.id), `Missing anchor ${sec.id} in ${sec.file}`);
    assert.ok(src.includes('<h2'), `Missing semantic <h2> in ${sec.file}`);
    assert.equal(src.includes('<h1'), false, `Unexpected <h1> in ${sec.file}`);
  }
});

test('M4: section components contain zero hardcoded personal emails or URLs outside src/data', () => {
  const sectionsDir = path.join(rootDir, 'src/components/sections');
  for (const file of fs.readdirSync(sectionsDir)) {
    const src = fs.readFileSync(path.join(sectionsDir, file), 'utf8');
    assert.equal(/mailto:/i.test(src), false, `Hardcoded mailto in ${file}`);
    assert.equal(/https?:\/\//i.test(src), false, `Hardcoded URL in ${file}`);
  }
});
