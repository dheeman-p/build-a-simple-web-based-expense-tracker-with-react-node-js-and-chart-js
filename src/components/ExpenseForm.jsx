import { useState } from 'react';

const initialFormState = () => ({
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  description: '',
  category: '',
  paymentMethod: '',
});

function ExpenseForm({ onSubmit, isSaving }) {
  const [form, setForm] = useState(initialFormState);
  const [validationError, setValidationError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    if (!form.amount || !form.date || !form.description.trim() || !form.category.trim() || !form.paymentMethod.trim()) {
      setValidationError('Fill out all fields before saving.');
      return;
    }

    const saved = await onSubmit({
      amount: form.amount,
      date: form.date,
      description: form.description.trim(),
      category: form.category.trim(),
      paymentMethod: form.paymentMethod.trim(),
    });

    if (saved) {
      setForm(initialFormState());
    }
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      {validationError && <div className="form-error" role="alert">{validationError}</div>}

      <div className="form-grid form-grid-two">
        <div className="form-row">
          <label htmlFor="amount">Amount</label>
          <div className="input-shell amount-input">
            <span aria-hidden="true">$</span>
            <input
              id="amount"
              name="amount"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              type="number"
              value={form.amount}
              onChange={handleChange}
              placeholder="42.50"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="date">Date</label>
          <input id="date" name="date" type="date" value={form.date} onChange={handleChange} required />
        </div>
      </div>

      <div className="form-row">
        <label htmlFor="description">Description</label>
        <input
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="e.g. Coffee with client"
          required
        />
      </div>

      <div className="form-grid form-grid-two">
        <div className="form-row">
          <label htmlFor="category">Category</label>
          <input id="category" name="category" value={form.category} onChange={handleChange} placeholder="e.g. Meals" required />
        </div>

        <div className="form-row">
          <label htmlFor="paymentMethod">Payment method</label>
          <select id="paymentMethod" name="paymentMethod" value={form.paymentMethod} onChange={handleChange} required>
            <option value="">Select one</option>
            <option value="Cash">Cash</option>
            <option value="Credit card">Credit card</option>
            <option value="Debit card">Debit card</option>
            <option value="Bank transfer">Bank transfer</option>
            <option value="Digital wallet">Digital wallet</option>
          </select>
        </div>
      </div>

      <div className="submit-row">
        <p>New entries refresh the dashboard immediately after saving.</p>
        <button type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save expense'}</button>
      </div>
    </form>
  );
}

export default ExpenseForm;
