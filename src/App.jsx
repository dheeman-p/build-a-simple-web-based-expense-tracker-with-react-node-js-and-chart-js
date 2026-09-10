import { useCallback, useEffect, useMemo, useState } from 'react';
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

function getTopCategory(expenses) {
  if (!expenses.length) {
    return 'None yet';
  }

  const totalsByCategory = expenses.reduce((totals, expense) => {
    const category = expense.category || 'Uncategorized';
    totals.set(category, (totals.get(category) || 0) + Number(expense.amount || 0));
    return totals;
  }, new Map());

  return Array.from(totalsByCategory.entries()).sort((first, second) => second[1] - first[1])[0][0];
}

function App() {
  const [expenses, setExpenses] = useState([]);
  const [monthlyTotals, setMonthlyTotals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const summaryMetrics = useMemo(() => {
    const totalSpend = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const transactionCount = expenses.length;
    const averageSpend = transactionCount ? totalSpend / transactionCount : 0;

    return [
      {
        label: 'Total spend',
        value: currencyFormatter.format(totalSpend),
        detail: 'Across every saved expense',
      },
      {
        label: 'Transactions',
        value: transactionCount.toLocaleString('en-US'),
        detail: transactionCount === 1 ? 'Tracked purchase' : 'Tracked purchases',
      },
      {
        label: 'Average spend',
        value: currencyFormatter.format(averageSpend),
        detail: 'Per transaction',
      },
      {
        label: 'Top category',
        value: getTopCategory(expenses),
        detail: 'Highest spend category',
      },
    ];
  }, [expenses]);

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

  return (
    <main className="app-shell">
      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow">Single-user local MVP</p>
          <h1 id="page-title">Expense Tracker</h1>
          <p>Record everyday spending, monitor cash flow, and spot spending patterns as monthly totals update.</p>
        </div>

        <section className="summary-grid" aria-label="Dashboard summary">
          {summaryMetrics.map((metric) => (
            <article className="summary-card" key={metric.label}>
              <p className="summary-label">{metric.label}</p>
              <p className="summary-value">{metric.value}</p>
              <p className="summary-detail">{metric.detail}</p>
            </article>
          ))}
        </section>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}
      {isLoading && <p className="status">Loading expenses…</p>}

      <div className="dashboard-grid">
        <section className="panel add-expense-panel" aria-labelledby="add-expense-title">
          <div className="panel-header">
            <p className="section-kicker">Capture</p>
            <h2 id="add-expense-title">Add expense</h2>
            <p>Log the purchase details now so your summary and trend stay accurate.</p>
          </div>
          <ExpenseForm onSubmit={handleCreateExpense} isSaving={isSaving} />
        </section>

        <section className="panel chart-panel" aria-labelledby="monthly-trend-title">
          <div className="panel-header">
            <p className="section-kicker">Trend</p>
            <h2 id="monthly-trend-title">Monthly trend</h2>
            <p>Compare total spend by month using the same data that powers the list.</p>
          </div>
          <MonthlyTotalsChart monthlyTotals={monthlyTotals} />
        </section>
      </div>

      <section className="panel recent-expenses-panel" aria-labelledby="recent-expenses-title">
        <div className="panel-header panel-header-inline">
          <div>
            <p className="section-kicker">Activity</p>
            <h2 id="recent-expenses-title">Recent expenses</h2>
          </div>
          <p>Review the latest saved transactions with category and payment context.</p>
        </div>
        <ExpenseList expenses={expenses} />
      </section>
    </main>
  );
}

export default App;
