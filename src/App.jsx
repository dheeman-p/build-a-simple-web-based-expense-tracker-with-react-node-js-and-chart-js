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
    <main className="mx-auto max-w-[1120px] p-4 md:p-8">
      <section className="mb-6 rounded-3xl bg-gradient-to-br from-gray-900 to-blue-700 p-8 text-white">
        <p className="m-0 text-xs font-extrabold uppercase tracking-[0.12em] text-blue-200">Single-user local MVP</p>
        <h1 className="my-[0.35rem] text-[clamp(2.25rem,6vw,4rem)] font-bold leading-none">Expense Tracker</h1>
        <p className="m-0 text-blue-50">Record everyday spending and watch monthly totals update as you go.</p>
      </section>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-red-800" role="alert">
          {error}
        </div>
      )}
      {isLoading && <p className="text-gray-500">Loading expenses…</p>}

      <div className="mb-5 grid gap-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-[1.25rem] border border-gray-200 bg-white p-6 shadow-[0_18px_45px_rgb(15_23_42_/_0.08)]">
          <h2 className="mb-5 text-2xl font-bold text-gray-900">Add expense</h2>
          <ExpenseForm onSubmit={handleCreateExpense} isSaving={isSaving} />
        </section>

        <section className="min-h-[360px] rounded-[1.25rem] border border-gray-200 bg-white p-6 shadow-[0_18px_45px_rgb(15_23_42_/_0.08)]">
          <h2 className="mb-5 text-2xl font-bold text-gray-900">Monthly trend</h2>
          <MonthlyTotalsChart monthlyTotals={monthlyTotals} />
        </section>
      </div>

      <section className="rounded-[1.25rem] border border-gray-200 bg-white p-6 shadow-[0_18px_45px_rgb(15_23_42_/_0.08)]">
        <h2 className="mb-5 text-2xl font-bold text-gray-900">Recent expenses</h2>
        <ExpenseList expenses={expenses} />
      </section>
    </main>
  );
}

export default App;
