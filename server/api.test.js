import test from 'node:test';
import assert from 'node:assert/strict';
import app from './index.js';

test('demo auth and core API flow', async () => {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const login = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'demo@karyakita.co', password: 'demo123' }) });
    assert.equal(login.status, 200);
    const auth = await login.json();
    const headers = { authorization: `Bearer ${auth.token}`, 'content-type': 'application/json' };

    const briefRes = await fetch(`${base}/api/briefs`, { method: 'POST', headers, body: JSON.stringify({
      market: 'Malaysia', businessType: 'Nasi lemak shop', designType: 'Social post', channel: 'WhatsApp',
      style: 'Warm & welcoming', language: 'Bahasa Malaysia', details: 'Breakfast set, RM8.90, weekday mornings', projectName: 'API Test Project'
    }) });
    assert.equal(briefRes.status, 201);
    const brief = await briefRes.json();
    const generateRes = await fetch(`${base}/api/projects/${brief.id}/generate`, { method: 'POST', headers });
    assert.equal(generateRes.status, 201);
    const generated = await generateRes.json();
    assert.equal(generated.project.generations.length, 3);

    const gen = generated.project.generations[0];
    const refine = await fetch(`${base}/api/generations/${gen.id}/refine`, { method: 'POST', headers, body: JSON.stringify({ instruction: 'Make it more premium' }) });
    assert.equal(refine.status, 200);
    const save = await fetch(`${base}/api/generations/${gen.id}/save`, { method: 'POST', headers });
    assert.equal(save.status, 200);
  } finally { server.close(); }
});
