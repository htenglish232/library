import { GoogleAuth, Impersonated } from 'google-auth-library';

export const serviceAccount = 'student-library-pilot@ht-english-library.iam.gserviceaccount.com';
const sheetsAccount = 'student-library-sheet@ht-english-library.iam.gserviceaccount.com';
const google = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const tab = "'Thông tin học sinh'";
const cell = value => String(value ?? '').normalize('NFC').trim();
let sheetsClient;

export function normalizeStudentId(value) {
  const id = typeof value === 'string' ? value.trim().toUpperCase() : '';
  return /^HT-\d{6}$/.test(id) ? id : '';
}

async function readValues(sheetId, ranges, valueRenderOption = 'FORMATTED_VALUE') {
  sheetsClient ??= new Impersonated({ sourceClient: await google.getClient(), targetPrincipal: sheetsAccount,
    targetScopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'], lifetime: 900 });
  const url = new URL(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values:batchGet`);
  for (const address of ranges) url.searchParams.append('ranges', `${tab}!${address}`);
  url.searchParams.set('valueRenderOption', valueRenderOption);
  const { data } = await sheetsClient.request({ url: url.href, timeout: 8000, retry: false });
  if (data.valueRanges?.length !== ranges.length) throw new Error('Incomplete Sheets response');
  return data.valueRanges.map(entry => entry.values ?? []);
}

async function readRoster(sheetId) {
  const [ids, names, classes, statuses] = await readValues(sheetId, ['D3:D', 'B3:B', 'H3:H', 'I3:I']);
  const length = Math.max(ids.length, statuses.length);
  return Array.from({ length }, (_, index) => ({ row: index + 3, id: ids[index]?.[0], name: names[index]?.[0],
    classes: classes[index]?.[0], status: statuses[index]?.[0] }));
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

export async function readStudent(sheetId, studentId) {
  return findStudent(await readRoster(sheetId), studentId);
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

export async function readEnrollment(sheetId, afterRow, studentId) {
  const roster = await readRoster(sheetId);
  const { candidates, skippedRows, nextRow } = studentId ? planSingleEnrollment(roster, studentId) : planEnrollment(roster, afterRow);
  if (!candidates.length) return { students: [], skippedRows, nextRow };
  const values = await readValues(sheetId, candidates.flatMap(({ row }) => [`C${row}:D${row}`, `I${row}`]), 'UNFORMATTED_VALUE');
  const students = candidates.flatMap(({ row, id }, index) => {
    const [phone, verifiedId] = values[index * 2][0] ?? [];
    const verifiedStatus = values[index * 2 + 1][0]?.[0];
    const studentId = normalizeStudentId(id);
    const password = normalizeParentPhone(phone);
    if (normalizeStudentId(verifiedId) !== studentId || cell(verifiedStatus) !== 'Đang học' || !password) {
      skippedRows.push(row);
      return [];
    }
    return [{ row, studentId, password }];
  });
  return { students, skippedRows, nextRow };
}
