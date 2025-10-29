// Placeholder tests for dashboard endpoint protection
const request = require('supertest');
const app = require('../src/index');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

beforeAll(async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/rank_leaderboard_app_test';
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});

test('GET /dashboard requires auth', async () => {
  const res = await request(app).get('/dashboard');
  expect([302, 401]).toContain(res.status);
});
