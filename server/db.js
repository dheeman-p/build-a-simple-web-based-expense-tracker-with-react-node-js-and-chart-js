import initSqlJs from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_DB_PATH = path.join(process.cwd(), 'data', 'expenses.sqlite');
let sqlitePromise;

async function getSqlite() {
  if (!sqlitePromise) {
    sqlitePromise = initSqlJs({
      locateFile: (file) => path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', file),
    });
  }

  return sqlitePromise;
}

export async function initDb(dbPath = process.env.DATABASE_PATH || DEFAULT_DB_PATH) {
  const SQL = await getSqlite();
  const hasFile = dbPath !== ':memory:' && fs.existsSync(dbPath);
  const database = hasFile ? new SQL.Database(fs.readFileSync(dbPath)) : new SQL.Database();

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  database.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  const db = {
    database,
    dbPath,
    persist() {
      if (dbPath !== ':memory:') {
        fs.writeFileSync(dbPath, Buffer.from(database.export()));
      }
    },
    close() {
      this.persist();
      database.close();
    },
  };

  db.persist();
  return db;
}

function all(db, sql, params = []) {
  const statement = db.database.prepare(sql);
  try {
    statement.bind(params);
    const rows = [];
    while (statement.step()) {
      rows.push(statement.getAsObject());
    }
    return rows;
  } finally {
    statement.free();
  }
}

function get(db, sql, params = []) {
  return all(db, sql, params)[0];
}

function mapExpense(row) {
  return {
    id: row.id,
    amount: row.amount,
    date: row.date,
    description: row.description,
    category: row.category,
    paymentMethod: row.payment_method,
    createdAt: row.created_at,
  };
}

export function insertExpense(db, expense) {
  db.database.run(
    `
      INSERT INTO expenses (amount, date, description, category, payment_method)
      VALUES (?, ?, ?, ?, ?)
    `,
    [expense.amount, expense.date, expense.description, expense.category, expense.paymentMethod],
  );
  const { id } = get(db, 'SELECT last_insert_rowid() AS id');
  db.persist();

  return mapExpense(get(db, 'SELECT * FROM expenses WHERE id = ?', [id]));
}

export function listExpenses(db) {
  return all(db, 'SELECT * FROM expenses ORDER BY date DESC, id DESC').map(mapExpense);
}

export function listMonthlyTotals(db) {
  return all(db, `
    SELECT strftime('%Y-%m', date) AS month, ROUND(SUM(amount), 2) AS total
    FROM expenses
    GROUP BY month
    ORDER BY month ASC
  `);
}
