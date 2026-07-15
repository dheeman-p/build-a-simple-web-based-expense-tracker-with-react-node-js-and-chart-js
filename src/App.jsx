import { useCallback, useEffect, useState } from 'react';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import MonthlyTotalsChart from './components/MonthlyTotalsChart.jsx';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || 'Something went wrong');
  }

  return payload;
}

function App() {
  const [expenses, setExpenses] = useState([]);
  const [monthlyTotals, setMonthlyTotals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [expensesData, totalsData] = await Promise.all([
        fetchJson('/api/expenses'),
        fetchJson('/api/expenses/monthly-totals'),
      ]);
      setExpenses(expensesData.expenses);
      setMonthlyTotals(totalsData.monthlyTotals);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateExpense(expense) {
    setIsSaving(true);
    setError('');

    try {
      await fetchJson('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(expense),
      });
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  const totalTracked = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const highestMonth = monthlyTotals.reduce((highest, total) => Math.max(highest, Number(total.total || 0)), 0);

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">Single-user local MVP</p>
          <h1>Expense Tracker</h1>
          <p>Record everyday spending and watch monthly totals update as you go.</p>
        </div>
        <div className="hero-card" aria-label="Dashboard focus">
          <span>Today’s focus</span>
          <strong>Spend clearly</strong>
          <p>Log purchases, spot patterns, and keep the month in view.</p>
        </div>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}
      {isLoading && <p className="status">Loading expenses…</p>}

      <section className="summary-grid" aria-label="Expense summary">
        <article className="summary-card">
          <span>Total tracked</span>
          <strong>{currencyFormatter.format(totalTracked)}</strong>
          <p>Across {expenses.length} saved {expenses.length === 1 ? 'expense' : 'expenses'}</p>
        </article>
        <article className="summary-card">
          <span>Months charted</span>
          <strong>{monthlyTotals.length}</strong>
          <p>{monthlyTotals.length ? 'Monthly trend is ready' : 'Add expenses to build a trend'}</p>
        </article>
        <article className="summary-card">
          <span>Highest month</span>
          <strong>{currencyFormatter.format(highestMonth)}</strong>
          <p>Your largest monthly total so far</p>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="panel form-panel">
          <div className="panel-header">
            <p className="section-kicker">Quick capture</p>
            <h2>Add expense</h2>
            <p>Save a purchase with category and payment details.</p>
          </div>
          <ExpenseForm onSubmit={handleCreateExpense} isSaving={isSaving} />
        </section>

        <section className="panel chart-panel">
          <div className="panel-header">
            <p className="section-kicker">Spending pattern</p>
            <h2>Monthly trend</h2>
            <p>Compare total spend by month as your history grows.</p>
          </div>
          <MonthlyTotalsChart monthlyTotals={monthlyTotals} />
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-header panel-header-row">
          <div>
            <p className="section-kicker">Latest activity</p>
            <h2>Recent expenses</h2>
          </div>
          <p>Review the most recent transactions in your tracker.</p>
        </div>
        <ExpenseList expenses={expenses} />
      </section>
    </main>
  );
}

export default App;
