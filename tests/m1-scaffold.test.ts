import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { portfolioData } from '../src/data/index.ts';

const rootDir = path.resolve(import.meta.dirname, '..');

test('M1: package.json runtime dependencies strictly limited to react and react-dom', () => {
  const pkgRaw = fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8');
  const pkg = JSON.parse(pkgRaw) as { dependencies?: Record<string, string> };
  const depKeys = Object.keys(pkg.dependencies ?? {}).sort();
  assert.deepEqual(depKeys, ['react', 'react-dom']);
});

test('M1: CSS stylesheets forbid gradients and box-shadows and enforce 5-color palette', () => {
  const stylesDir = path.join(rootDir, 'src', 'styles');
  const cssFiles = fs.readdirSync(stylesDir).filter((f) => f.endsWith('.css'));
  assert.ok(cssFiles.length >= 3, 'Expected tokens.css, reset.css, and app.css');

  const approvedHex = new Set(['#000000', '#F2A0C5', '#FF69B4', '#FFFFFF', '#777777']);

  for (const file of cssFiles) {
    const content = fs.readFileSync(path.join(stylesDir, file), 'utf8');
    assert.equal(/gradient/i.test(content), false, `Forbidden gradient in ${file}`);
    assert.equal(/box-shadow/i.test(content), false, `Forbidden box-shadow in ${file}`);

    const hexMatches = content.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    for (const hex of hexMatches) {
      assert.equal(
        approvedHex.has(hex.toUpperCase()),
        true,
        `Unapproved hex token ${hex} found in ${file}`
      );
    }
  }
});

test('M1: typed placeholder data loads with valid quote scroll ranges', () => {
  assert.ok(portfolioData.profile.ownerName.includes('['));
  assert.ok(portfolioData.skills.length >= 3);
  assert.ok(portfolioData.projects.length >= 3);
  assert.ok(portfolioData.quotes.length >= 4);

  for (const q of portfolioData.quotes) {
    assert.ok(q.start >= 0 && q.start < q.end && q.end <= 1, `Invalid range for ${q.id}`);
  }
});
