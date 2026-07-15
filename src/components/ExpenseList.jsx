const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function ExpenseList({ expenses }) {
  if (!expenses.length) {
    return <p className="empty-state">No expenses yet. Add one to start tracking your spending.</p>;
  }

  return (
    <ul className="expense-list" aria-label="Expense list">
      {expenses.map((expense) => (
        <li className="expense-item" key={expense.id}>
          <div className="expense-main">
            <span className="category-pill">{expense.category}</span>
            <div>
              <strong>{expense.description}</strong>
              <div className="expense-meta">
                <span>{expense.date}</span>
                <span>{expense.paymentMethod}</span>
              </div>
            </div>
          </div>
          <div className="expense-amount">{currencyFormatter.format(expense.amount)}</div>
        </li>
      ))}
    </ul>
  );
}

export default ExpenseList;
