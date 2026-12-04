import { cell, normalizeStudentId, findStudent, planEnrollment, planSingleEnrollment, normalizeParentPhone } from './roster-policy.js';
export * from './roster-policy.js';
import { GoogleAuth, Impersonated } from 'google-auth-library';

export const serviceAccount = 'student-library-pilot@ht-english-library.iam.gserviceaccount.com';
const sheetsAccount = 'student-library-sheet@ht-english-library.iam.gserviceaccount.com';
const google = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const tab = "'Thông tin học sinh'";
let sheetsClient;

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

export async function readStudent(sheetId, studentId) {
  return findStudent(await readRoster(sheetId), studentId);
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
