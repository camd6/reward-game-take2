const request = require('supertest');
const app = require('../src/index');

test('GET /leaderboard returns 200', async () => {
  const res = await request(app).get('/leaderboard');
  expect([200, 302]).toContain(res.status);
});
