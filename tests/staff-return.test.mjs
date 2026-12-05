import assert from 'node:assert/strict';
import { test } from 'node:test';
import { staffLoginUrl, staffReturnUrl } from '../assets/staff-return.js';

const root = new URL('https://htenglish232.github.io/library/');

test('teacher links round-trip the exact path, query and hash', () => {
  const original = new URL('grade-7/THCS%20Example.html?mode=exam&name=A%2BB#part%202', root);
  const login = staffLoginUrl(original.href, root);
  assert.equal(login.pathname, '/library/index.html');
  assert.equal(staffReturnUrl(login.searchParams.get('returnTo'), root).href, original.href);
  assert.ok(staffReturnUrl('/library/Apps%20for%20IELTS/Lesson.html#start', root));
});

test('rejects external URLs, traversal and non-exercise pages', () => {
  for (const value of [null, '//attacker.example/library/grade-7/a.html', '/\\attacker.example/a.html',
    'https://attacker.example/library/grade-7/a.html', '/outside/grade-7/a.html', '/library/admin.html',
    '/library/index.html', '/library/../grade-7/a.html', '/library/grade-7/%2e%2e%2findex.html',
    '/library/grade-7/%5c%5cattacker.example/a.html', '/library/grade-7/a.js']) {
    assert.equal(staffReturnUrl(value, root), null, value);
  }
});
