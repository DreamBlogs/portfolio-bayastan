import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');

test('M6: all preloaded assets in index.html and @font-face URLs in fonts.css exist in public/', () => {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const hrefMatches = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefMatches.length >= 3, 'Expected favicon + preloaded WOFF2 links');

  for (const href of hrefMatches) {
    if (!href) continue;
    const diskPath = path.join(rootDir, 'public', href);
    assert.equal(fs.existsSync(diskPath), true, `Missing public asset: ${href}`);
    assert.ok(fs.statSync(diskPath).size > 100, `Empty public asset: ${href}`);
  }

  const fontsCss = fs.readFileSync(
    path.join(rootDir, 'src/styles/fonts.css'),
    'utf8'
  );
  const fontUrls = [...fontsCss.matchAll(/url\('(\/fonts\/[^']+)'\)/g)].map(
    (m) => m[1]
  );
  assert.equal(fontUrls.length, 8, 'Expected 8 subsetted WOFF2 @font-face rules');

  for (const fontUrl of fontUrls) {
    if (!fontUrl) continue;
    const diskPath = path.join(rootDir, 'public', fontUrl);
    assert.equal(fs.existsSync(diskPath), true, `Missing font file: ${fontUrl}`);
    assert.ok(fs.statSync(diskPath).size > 1000, `Corrupt font file: ${fontUrl}`);
  }
});

test('M6: App.tsx composes LilyStage, Terminal, and all remaining portfolio sections', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'src/App.tsx'), 'utf8');
  const expectedComponents = [
    '<LilyStage',
    '<Terminal',
    '<AboutSection',
    '<SkillsSection',
    '<ProjectsSection',
    '<ContactSection',
  ];

  let lastIndex = -1;
  for (const comp of expectedComponents) {
    const idx = appSrc.indexOf(comp);
    assert.ok(idx > lastIndex, `Expected ${comp} in sequential order in App.tsx`);
    lastIndex = idx;
  }
});

test('M6: responsive (<768px) and reduced-motion CSS adaptations are present', () => {
  const appCss = fs.readFileSync(
    path.join(rootDir, 'src/styles/app.css'),
    'utf8'
  );
  assert.ok(appCss.includes('@media (max-width: 767px)'));
  assert.ok(appCss.includes('@media (prefers-reduced-motion: reduce)'));
});
