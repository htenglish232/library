export const cell = value => String(value ?? '').normalize('NFC').trim();

export function normalizeStudentId(value) {
  const id = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return /^HT-\d{6}$/.test(id) ? id : '';
}

export function selectProfile({ name, classes, status }) {
  const state = cell(status);
  if (state === 'Đã nghỉ') return { status: 'inactive' };
  if (state !== 'Đang học') return { status: 'unknown' };
  const studentName = cell(name);
  const listed = cell(classes).split(/[,;\n]/).map(value => value.trim()).filter(Boolean);
  const className = listed.find(value => /_Grade\s*\d/i.test(value)) ?? listed[0];
  if (!studentName || !className) return { status: 'unknown' };
  return { status: 'active', name: studentName, className };
}

export function findStudent(rows, studentId) {
  if (!studentId) return { status: 'unknown' };
  const matches = rows.filter(row => normalizeStudentId(row.id) === studentId);
  return matches.length === 1 ? selectProfile(matches[0]) : { status: 'unknown' };
}

export function planEnrollment(rows, afterRow, batchSize = 20) {
  const occurrences = new Map();
  for (const row of rows) {
    const id = normalizeStudentId(row.id);
    if (id) occurrences.set(id, (occurrences.get(id) ?? 0) + 1);
  }
  const active = rows.filter(row => row.row > afterRow && cell(row.status) === 'Đang học');
  const batch = active.slice(0, batchSize);
  const candidates = batch.filter(row => occurrences.get(normalizeStudentId(row.id)) === 1 && selectProfile(row).status === 'active');
  const rowNumbers = new Set(candidates.map(row => row.row));
  return { candidates, skippedRows: batch.filter(row => !rowNumbers.has(row.row)).map(row => row.row),
    nextRow: active.length > batch.length ? batch.at(-1).row : null };
}

export function normalizeParentPhone(value) {
  if (typeof value !== 'string' && !Number.isSafeInteger(value)) return '';
  const cleaned = cell(value).replace(/[\s.()\u2010-\u2015-]/g, '');
  const nationalNumber = /^(?:[35789]\d{8}|2\d{9})$/;
  if (cleaned.startsWith('0') && nationalNumber.test(cleaned.slice(1))) return cleaned;
  if (nationalNumber.test(cleaned)) return `0${cleaned}`;
  const international = /^(?:\+84|0084|84)(\d+)$/.exec(cleaned);
  return international && nationalNumber.test(international[1]) ? `0${international[1]}` : '';
}
export function planSingleEnrollment(rows, studentId) {
  const matches = rows.filter(row => normalizeStudentId(row.id) === studentId);
  if (matches.length === 1 && selectProfile(matches[0]).status === 'active') {
    return { candidates: matches, skippedRows: [], nextRow: null };
  }
  return { candidates: [], skippedRows: matches.map(row => row.row), nextRow: null };
}
