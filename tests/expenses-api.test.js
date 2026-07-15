import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../server/app.js';
import { initDb } from '../server/db.js';

let db;
let app;
let tempDir;

beforeEach(async () => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'expenses-api-'));
  db = await initDb(path.join(tempDir, 'test.sqlite'));
  app = await createApp({ db });
});

afterEach(() => {
  db.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe('expenses API', () => {
  it('persists all required fields when creating an expense', async () => {
    const response = await request(app)
      .post('/api/expenses')
      .send({
        amount: 18.75,
        date: '2026-02-03',
        description: 'Team lunch',
        category: 'Meals',
        paymentMethod: 'Credit card',
      })
      .expect(201);

    expect(response.body.expense).toMatchObject({
      id: expect.any(Number),
      amount: 18.75,
      date: '2026-02-03',
      description: 'Team lunch',
      category: 'Meals',
      paymentMethod: 'Credit card',
      createdAt: expect.any(String),
    });
  });

  it('returns saved expenses', async () => {
    await request(app).post('/api/expenses').send({
      amount: 9.5,
      date: '2026-01-10',
      description: 'Parking',
      category: 'Travel',
      paymentMethod: 'Cash',
    });

    const response = await request(app).get('/api/expenses').expect(200);

    expect(response.body.expenses).toHaveLength(1);
    expect(response.body.expenses[0]).toMatchObject({
      amount: 9.5,
      date: '2026-01-10',
      description: 'Parking',
      category: 'Travel',
      paymentMethod: 'Cash',
    });
  });

  it('groups multiple expenses by month', async () => {
    await request(app).post('/api/expenses').send({
      amount: 10,
      date: '2026-01-05',
      description: 'Coffee',
      category: 'Meals',
      paymentMethod: 'Debit card',
    });
    await request(app).post('/api/expenses').send({
      amount: 15.25,
      date: '2026-01-20',
      description: 'Groceries',
      category: 'Food',
      paymentMethod: 'Credit card',
    });
    await request(app).post('/api/expenses').send({
      amount: 30,
      date: '2026-02-01',
      description: 'Train pass',
      category: 'Travel',
      paymentMethod: 'Bank transfer',
    });

    const response = await request(app).get('/api/expenses/monthly-totals').expect(200);

    expect(response.body.monthlyTotals).toEqual([
      { month: '2026-01', total: 25.25 },
      { month: '2026-02', total: 30 },
    ]);
  });

  it('rejects invalid create requests', async () => {
    await request(app)
      .post('/api/expenses')
      .send({
        amount: -1,
        date: '2026-99-99',
        description: '',
        category: 'Meals',
        paymentMethod: 'Cash',
      })
      .expect(400);

    const response = await request(app).get('/api/expenses').expect(200);
    expect(response.body.expenses).toEqual([]);
  });
});
