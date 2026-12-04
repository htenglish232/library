import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findStudent, initialPassword, normalizeStudentId, planEnrollment, selectProfile } from '../functions/roster.js';

const studentId = 'HT-999999';
const mainClass = 'NC_Grade 5 Example';
const entry = { row: 4, id: studentId, name: 'Học sinh mẫu', classes: `Speaking Example, ${mainClass}`, status: 'Đang học' };

test('requires a unique exact ID and ignores whitespace and letter case', () => {
  assert.equal(normalizeStudentId(' ht-999999 '), studentId);
  assert.equal(normalizeStudentId(`${studentId}1`), '');
  assert.equal(findStudent([entry, { ...entry, id: 'ht-999999', row: 5 }], studentId).status, 'unknown');
});

test('prefers a grade class even when listed second and supports students with only a supplemental class', () => {
  assert.deepEqual(selectProfile(entry), { status: 'active', name: entry.name, className: mainClass });
  assert.equal(selectProfile({ ...entry, classes: 'Speaking Example' }).className, 'Speaking Example');
});

test('denies inactive, unverified and missing records and grants access when active again', () => {
  assert.equal(findStudent([{ ...entry, status: 'Đã nghỉ' }], studentId).status, 'inactive');
  assert.equal(findStudent([{ ...entry, status: '' }], studentId).status, 'unknown');
  assert.equal(findStudent([{ ...entry, id: 'HT-999998' }], studentId).status, 'unknown');
  assert.equal(findStudent([entry], studentId).status, 'active');
});

test('paginates only active rows and rejects duplicates even if the duplicate is inactive', () => {
  const unique = { ...entry, row: 8, id: 'HT-888888' };
  const rows = [entry, { ...entry, row: 5, status: 'Đã nghỉ' }, { row: 6, status: 'Đã nghỉ' },
    { ...entry, row: 7, id: '' }, unique];
  const first = planEnrollment(rows, 2, 2);
  assert.deepEqual(first, { candidates: [], skippedRows: [4, 7], nextRow: 7 });
  assert.deepEqual(planEnrollment(rows, first.nextRow, 2), { candidates: [unique], skippedRows: [], nextRow: null });
});

test('normalizes the same formatted phone for enrollment and sign-in without guessing missing digits', () => {
  assert.equal(initialPassword('(+84) 123-456-789'), '+84123456789');
  assert.equal(initialPassword('0123.456.789'), '0123456789');
  assert.equal(initialPassword(''), '');
  assert.equal(initialPassword('0123 or 4567'), '');
});
