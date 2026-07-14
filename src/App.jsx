import { useCallback, useEffect, useState } from 'react';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import MonthlyTotalsChart from './components/MonthlyTotalsChart.jsx';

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

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Single-user local MVP</p>
        <h1>Expense Tracker</h1>
        <p>Record everyday spending and watch monthly totals update as you go.</p>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}
      {isLoading && <p className="status">Loading expenses…</p>}

      <div className="dashboard-grid">
        <section className="panel">
          <h2>Add expense</h2>
          <ExpenseForm onSubmit={handleCreateExpense} isSaving={isSaving} />
        </section>

        <section className="panel chart-panel">
          <h2>Monthly trend</h2>
          <MonthlyTotalsChart monthlyTotals={monthlyTotals} />
        </section>
      </div>

      <section className="panel">
        <h2>Recent expenses</h2>
        <ExpenseList expenses={expenses} />
      </section>
    </main>
  );
}

export default App;
