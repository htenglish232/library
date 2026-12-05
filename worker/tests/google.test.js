import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exportPKCS8, generateKeyPair, jwtVerify } from 'jose';
import { customToken } from '../src/google.js';

test('signs the passwordless UID for Firebase token exchange', async () => {
  const { privateKey, publicKey } = await generateKeyPair('RS256', { extractable: true });
  const clientEmail = 'worker@demo.iam.gserviceaccount.com';
  const env = { GOOGLE_SERVICE_ACCOUNT: JSON.stringify({ client_email: clientEmail,
    private_key: await exportPKCS8(privateKey), private_key_id: 'test-key' }) };
  const uid = 'library-student-session-ht-999999';
  const token = await customToken(env, uid);
  const { payload } = await jwtVerify(token, publicKey, { issuer: clientEmail, subject: clientEmail,
    audience: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit' });
  assert.equal(payload.uid, uid);
  assert.equal(payload.exp - payload.iat, 300);
});
