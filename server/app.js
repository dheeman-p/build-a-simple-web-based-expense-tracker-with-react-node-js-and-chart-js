import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { initDb, insertExpense, listExpenses, listMonthlyTotals } from './db.js';

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value) {
  if (!isoDatePattern.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateExpense(body) {
  const amount = Number(body.amount);
  const date = String(body.date || '').trim();
  const description = String(body.description || '').trim();
  const category = String(body.category || '').trim();
  const paymentMethod = String(body.paymentMethod || '').trim();

  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: 'Amount must be a positive number.' };
  }

  if (!isValidIsoDate(date)) {
    return { error: 'Date must be a valid ISO date in YYYY-MM-DD format.' };
  }

  if (!description || !category || !paymentMethod) {
    return { error: 'Description, category, and payment method are required.' };
  }

  return {
    expense: {
      amount: Math.round(amount * 100) / 100,
      date,
      description,
      category,
      paymentMethod,
    },
  };
}

export async function createApp({ db } = {}) {
  const app = express();
  const database = db || await initDb();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/expenses', (_req, res) => {
    res.json({ expenses: listExpenses(database) });
  });

  app.post('/api/expenses', (req, res) => {
    const validation = validateExpense(req.body || {});

    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const expense = insertExpense(database, validation.expense);
    return res.status(201).json({ expense });
  });

  app.get('/api/expenses/monthly-totals', (_req, res) => {
    res.json({ monthlyTotals: listMonthlyTotals(database) });
  });

  const distPath = path.join(process.cwd(), 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get(/.*/, (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  return app;
}

export { validateExpense };
