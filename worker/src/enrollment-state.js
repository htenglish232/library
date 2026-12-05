import { DurableObject } from 'cloudflare:workers';
import { cloudScope, readValues, serviceAccountToken } from './google.js';
import { createEnrollmentBatch, runEnrollment } from './enrollment.js';

export const enrollmentCron = '0 19 * * *';
const runKey = 'latest-run';

export function enrollmentRequest(stub, action, data) {
  return stub.fetch(`https://daily-enrollment.internal/${action}`, {
    method: 'POST', body: JSON.stringify(data)
  });
}

export class EnrollmentState extends DurableObject {
  async fetch(request) {
    const action = new URL(request.url).pathname;
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    const data = await request.json();
    if (action === '/batch') {
      // Only the internal binding reaches this handler. Credentials and phones are never stored.
      try { return Response.json(await createEnrollmentBatch(this.env, data.token, data.students)); }
      catch { return new Response(null, { status: 503 }); }
    }
    if (action !== '/run' || !Number.isSafeInteger(data.scheduledTime)) return new Response(null, { status: 404 });
    return this.run(data.scheduledTime);
  }

  async run(scheduledTime) {
    const startedAt = new Date().toISOString();
    const claim = await this.ctx.storage.transaction(async tx => {
      const previous = await tx.get(runKey);
      if (previous?.scheduledTime >= scheduledTime) return null;
      if (previous?.status === 'running' && Date.now() - Date.parse(previous.startedAt) < 30 * 60000) return null;
      await tx.put(runKey, { status: 'running', scheduledTime, startedAt, lastSuccessfulAt: previous?.lastSuccessfulAt ?? null });
      return { offset: previous?.nextOffset ?? 0, lastSuccessfulAt: previous?.lastSuccessfulAt ?? null };
    });
    if (!claim) return Response.json({ status: 'already-claimed' });

    let batchNumber = 0;
    const report = await runEnrollment({
      read: () => readValues(this.env, ['B3:D', 'H3:I'], 'UNFORMATTED_VALUE'),
      authorize: async () => (await serviceAccountToken(this.env, this.env.ENROLLMENT_SERVICE_ACCOUNT_EMAIL, cloudScope)).token,
      create: async (students, token) => {
        const stub = this.env.ENROLLMENT_SYNC.getByName(`batch-${batchNumber++}`);
        const response = await enrollmentRequest(stub, 'batch', { students, token });
        if (!response.ok) throw new Error('Firebase batch failed');
        return response.json();
      }
    }, claim.offset);
    const finishedAt = new Date().toISOString();
    const result = { ...report, scheduledTime, startedAt, finishedAt,
      lastSuccessfulAt: report.status === 'success' ? finishedAt : claim.lastSuccessfulAt };
    await this.ctx.storage.put(runKey, result);
    // Row numbers and fixed reasons help Admin locate issues without exposing student data.
    const { rowsToReview, duplicateRows, failedRows, ...summary } = result;
    console.info('daily-student-enrollment', JSON.stringify(summary));
    for (const [kind, rows] of Object.entries({ rowsToReview, duplicateRows, failedRows })) {
      for (let i = 0; i < rows.length; i += 50) console.info('daily-student-enrollment-rows', JSON.stringify({ kind, rows: rows.slice(i, i + 50) }));
    }
    return Response.json({ status: report.status });
  }
}
