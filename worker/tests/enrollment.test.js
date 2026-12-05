import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEnrollmentBatch, prepareEnrollment, runEnrollment } from '../src/enrollment.js';

const env = { PROJECT_ID: 'demo-ht-english-library' };
const rows = [[
  ['New pupil', 912345678, 'HT-999991'], ['Existing pupil', '0912 345 679', 'HT-999992'],
  ['Missing phone', '', 'HT-999993'], ['Invalid phone', '1234', 'HT-999994'],
  ['Former pupil', 912345680, 'HT-999995'], ['Duplicate active', 912345681, 'HT-999996'],
  ['Duplicate inactive', 912345682, 'ht-999996']
], Array.from({ length: 7 }, (_, i) => ['NC_Grade 8', [4, 6].includes(i) ? 'Đã nghỉ' : 'Đang học'])];

test('processes a single roster snapshot and reports invalid phones and duplicate rows without personal data', () => {
  const { candidates, ...summary } = prepareEnrollment(rows);
  assert.deepEqual(candidates.map(x => [x.studentId, x.password]), [['HT-999991', '0912345678'], ['HT-999992', '0912345679']]);
  assert.deepEqual(summary, { scanned: 7, ineligible: 5, duplicateIds: 1, duplicateRows: [8, 9],
    rowsToReview: [{ row: 5, reason: 'missing-phone' }, { row: 6, reason: 'invalid-phone' }, { row: 8, reason: 'duplicate-id' }] });
});

test('daily retries create only the missing credential and preserve the existing password', async () => {
  const saved = new Map([['library-student-ht-999992', 'original-password']]);
  let reads = 0;
  let creates = 0;
  const request = async (url, { body, token }) => {
    assert.equal(token, 'short-lived-test-token');
    if (url.endsWith(':lookup')) return { ok: true, data: { users: body.localId.filter(uid => saved.has(uid)).map(localId => ({ localId })) } };
    creates++;
    assert.ok(!saved.has(body.localId));
    saved.set(body.localId, body.password);
    return { ok: true, data: { localId: body.localId } };
  };
  const services = { read: async () => { reads++; return rows; }, authorize: async () => 'short-lived-test-token',
    create: (students, token) => createEnrollmentBatch(env, token, students, request) };
  const first = await runEnrollment(services);
  const again = await runEnrollment(services);
  assert.deepEqual([first.status, first.created, first.existing, again.created, again.existing, reads, creates], ['success', 1, 1, 0, 2, 2, 1]);
  assert.equal(saved.get('library-student-ht-999992'), 'original-password');
  assert.ok(!/0912345678|HT-99999|short-lived-test-token/i.test(JSON.stringify(first)));
});

test('a Sheets or Firebase failure is never stored as a successful outcome', async () => {
  const missing = await runEnrollment({ read: async () => { throw new Error('unavailable'); }, authorize: assert.fail, create: assert.fail });
  assert.equal(missing.status, 'failed');
  assert.equal(missing.errorStage, 'sheets');
  const denied = await runEnrollment({ read: async () => rows, authorize: async () => 'token',
    create: async () => { throw new Error('unavailable'); } });
  assert.equal(denied.status, 'incomplete');
  assert.equal(denied.created, 0);
  assert.deepEqual(denied.failedRows, [3, 4]);
  assert.equal(denied.nextOffset, 0);
});
