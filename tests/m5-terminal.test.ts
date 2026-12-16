import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { portfolioData } from '../src/data/index.ts';
import {
  autocompleteCommand,
  executeCommand,
  TERMINAL_COMMANDS,
} from '../src/components/terminal/commands.ts';

const rootDir = path.resolve(import.meta.dirname, '..');

test('M5: executeCommand handles help, about, skills, projects, contact, and clear accurately', () => {
  for (const cmd of TERMINAL_COMMANDS) {
    const res = executeCommand(cmd, portfolioData);
    if (cmd === 'clear') {
      assert.equal(res.type, 'clear');
    } else {
      assert.equal(res.type, 'output');
      assert.equal(res.isError, false);
      assert.ok(res.lines.length >= 2, `Expected multiple lines for ${cmd}`);
    }
  }

  // Verify data fidelity across commands
  const aboutRes = executeCommand('  AbOuT ', portfolioData);
  assert.equal(aboutRes.type, 'output');
  assert.ok(
    aboutRes.lines.some((l) => l.text.includes(portfolioData.profile.ownerName))
  );

  const projectsRes = executeCommand('PROJECTS', portfolioData);
  assert.equal(projectsRes.type, 'output');
  assert.ok(
    projectsRes.lines.some((l) =>
      l.text.includes(portfolioData.projects[0]?.title ?? '')
    )
  );

  const skillsRes = executeCommand('skills', portfolioData);
  assert.equal(skillsRes.type, 'output');
  assert.ok(
    skillsRes.lines.some((l) =>
      l.text.includes(portfolioData.skills[0]?.category ?? '')
    )
  );

  const contactRes = executeCommand('contact', portfolioData);
  assert.equal(contactRes.type, 'output');
  assert.ok(
    contactRes.lines.some(
      (l) => l.link?.href === portfolioData.profile.contacts[0]?.href
    )
  );
});

test('M5: executeCommand handles empty input and unknown commands gracefully', () => {
  assert.deepEqual(executeCommand('   ', portfolioData), { type: 'noop' });

  const unknown = executeCommand('sudo rm -rf /', portfolioData);
  assert.equal(unknown.type, 'output');
  assert.equal(unknown.isError, true);
  assert.ok(unknown.lines[0]?.text.includes('command not found'));
});

test('M5: autocompleteCommand completes unique prefixes without trapping completed or empty input', () => {
  assert.equal(autocompleteCommand(''), null);
  assert.equal(autocompleteCommand('he'), 'help');
  assert.equal(autocompleteCommand('pr'), 'projects');
  assert.equal(autocompleteCommand('sk'), 'skills');
  assert.equal(autocompleteCommand('ab'), 'about');
  assert.equal(autocompleteCommand('co'), 'contact');
  assert.equal(autocompleteCommand('cl'), 'clear');
  // Ambiguous prefix 'c' (contact vs clear) returns null
  assert.equal(autocompleteCommand('c'), null);
  // Already complete command returns null so Tab key advances focus naturally
  assert.equal(autocompleteCommand('help'), null);
});

test('M5: commands.ts is pure and Terminal.tsx enforces accessible no-autofocus UX', () => {
  const cmdSrc = fs.readFileSync(
    path.join(rootDir, 'src/components/terminal/commands.ts'),
    'utf8'
  );
  assert.equal(/from ['"]react['"]/.test(cmdSrc), false);
  assert.equal(/document\.|window\./.test(cmdSrc), false);

  const termSrc = fs.readFileSync(
    path.join(rootDir, 'src/components/terminal/Terminal.tsx'),
    'utf8'
  );
  assert.equal(/\bautoFocus\b/.test(termSrc), false, 'Forbidden autoFocus on input');
  assert.ok(termSrc.includes('aria-live="polite"'));
  assert.ok(termSrc.includes('role="log"'));
});
