import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findStudent, normalizeParentPhone, normalizeStudentId, planEnrollment, planSingleEnrollment, selectProfile } from '../functions/roster.js';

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

test('targets only the requested active student during a single-account trial', () => {
  const another = { ...entry, row: 9, id: 'HT-888888' };
  assert.deepEqual(planSingleEnrollment([entry, another], studentId), { candidates: [entry], skippedRows: [], nextRow: null });
  assert.deepEqual(planSingleEnrollment([{ ...entry, status: 'Đã nghỉ' }, another], studentId).candidates, []);
  assert.deepEqual(planSingleEnrollment([entry, { ...entry, row: 10 }], studentId).skippedRows, [4, 10]);
});

test('normalizes domestic, truncated Sheets numbers and +84 forms to the same password', () => {
  for (const value of ['0912.345.678', 912345678, '912 345 678', '(+84) 912-345-678', '84912345678', '0084912345678']) {
    assert.equal(normalizeParentPhone(value), '0912345678');
  }
  assert.equal(normalizeParentPhone(841234567), '0841234567'); // 84 can also be the start of a national number.
  assert.equal(normalizeParentPhone('+84 24 1234 5678'), '02412345678');
  assert.equal(normalizeParentPhone(2412345678), '02412345678');
});

test('rejects unreadable, ambiguous and non-Vietnamese phone values', () => {
  for (const value of ['', null, '0912345678 / 0812345678', '91234567', '+66 912-345-678', '9.12345E+08', 912345678.5]) {
    assert.equal(normalizeParentPhone(value), '');
  }
});
