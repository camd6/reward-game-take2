// Basic protection tests for host routes
const request = require('supertest');
const app = require('../src/index');

test('GET /host-panel is protected', async () => {
  const res = await request(app).get('/host-panel');
  expect([302, 401, 403]).toContain(res.status);
});
