import { SignJWT, importPKCS8 } from 'jose';

const tokenUrl = 'https://oauth2.googleapis.com/token';
export const cloudScope = 'https://www.googleapis.com/auth/cloud-platform';
const sheetScope = 'https://www.googleapis.com/auth/spreadsheets.readonly';
const tab = "'Thông tin học sinh'";
let keyPromise;
let keySource;
let oauth;
let viewer;

export async function googleJson(url, options = {}) {
  const { token, body, method = body === undefined ? 'GET' : 'POST' } = options;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000) });
  return { status: response.status, ok: response.ok, data: await response.json() };
}

async function withKey(env, payload, audience, subject, seconds) {
  if (env.GOOGLE_SERVICE_ACCOUNT !== keySource) {
    keySource = env.GOOGLE_SERVICE_ACCOUNT;
    const account = JSON.parse(keySource);
    keyPromise = importPKCS8(account.private_key, 'RS256').then(key => ({ account, key }));
    oauth = undefined;
    viewer = undefined;
  }
  const { account, key } = await keyPromise;
  const jwt = new SignJWT(payload).setProtectedHeader({ alg: 'RS256', typ: 'JWT', kid: account.private_key_id })
    .setIssuer(account.client_email).setAudience(audience).setIssuedAt().setExpirationTime(`${seconds}s`);
  if (subject) jwt.setSubject(account.client_email);
  return jwt.sign(key);
}

export async function customToken(env, uid) {
  return withKey(env, { uid }, 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit', true, 300);
}

export async function googleToken(env) {
  if (env.GOOGLE_SERVICE_ACCOUNT !== keySource || !oauth || oauth.expires < Date.now()) {
    const assertion = await withKey(env, { scope: cloudScope }, tokenUrl, false, 300);
    const response = await fetch(tokenUrl, { method: 'POST', body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }), signal: AbortSignal.timeout(10000) });
    const data = await response.json();
    if (!response.ok || !data.access_token) throw new Error('Google access token unavailable');
    oauth = { token: data.access_token, expires: Date.now() + (data.expires_in - 60) * 1000 };
  }
  return oauth.token;
}

export async function serviceAccountToken(env, email, scope) {
  if (!email) throw new Error('Missing service account');
  const result = await googleJson(`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(email)}:generateAccessToken`,
    { token: await googleToken(env), body: { scope: [scope], lifetime: '900s' } });
  if (!result.ok || !result.data.accessToken) throw new Error('Google service account token unavailable');
  return { token: result.data.accessToken, expires: Date.parse(result.data.expireTime) - 60000 };
}

async function viewerToken(env) {
  if (env.GOOGLE_SERVICE_ACCOUNT !== keySource || !viewer || viewer.expires < Date.now()) {
    viewer = await serviceAccountToken(env, `student-library-sheet@${env.PROJECT_ID}.iam.gserviceaccount.com`, sheetScope);
  }
  return viewer.token;
}

export async function readValues(env, ranges, format = 'FORMATTED_VALUE') {
  const url = new URL(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(env.STUDENT_SHEET_ID)}/values:batchGet`);
  for (const range of ranges) url.searchParams.append('ranges', `${tab}!${range}`);
  url.searchParams.set('valueRenderOption', format);
  const result = await googleJson(url, { token: await viewerToken(env) });
  if (!result.ok || result.data.valueRanges?.length !== ranges.length) throw new Error('Sheets data unavailable');
  return result.data.valueRanges.map(range => range.values ?? []);
}

export async function readRoster(env) {
  const [ids, names, classes, statuses] = await readValues(env, ['D3:D', 'B3:B', 'H3:H', 'I3:I']);
  return Array.from({ length: Math.max(ids.length, statuses.length) }, (_, index) => ({ row: index + 3,
    id: ids[index]?.[0], name: names[index]?.[0], classes: classes[index]?.[0], status: statuses[index]?.[0] }));
}
