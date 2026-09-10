const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function ExpenseList({ expenses }) {
  if (!expenses.length) {
    return <p className="text-gray-500">No expenses yet. Add one to start tracking your spending.</p>;
  }

  return (
    <ul className="grid list-none gap-3 p-0" aria-label="Expense list">
      {expenses.map((expense) => (
        <li
          className="flex flex-col gap-4 rounded-2xl border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
          key={expense.id}
        >
          <div>
            <strong>{expense.description}</strong>
            <div className="mt-1 text-sm text-gray-500">
              {expense.date} · {expense.category} · {expense.paymentMethod}
            </div>
          </div>
          <div className="whitespace-nowrap text-xl font-extrabold text-teal-700">{currencyFormatter.format(expense.amount)}</div>
        </li>
      ))}
    </ul>
  );
}

export default ExpenseList;
