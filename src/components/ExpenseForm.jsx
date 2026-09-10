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
    <form className="grid gap-4" onSubmit={handleSubmit}>
      {validationError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-red-800" role="alert">
          {validationError}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-1.5">
          <label className="font-bold text-gray-700" htmlFor="amount">Amount</label>
          <input
            className="w-full rounded-xl border border-gray-300 bg-white p-3.5 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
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

        <div className="grid gap-1.5">
          <label className="font-bold text-gray-700" htmlFor="date">Date</label>
          <input
            className="w-full rounded-xl border border-gray-300 bg-white p-3.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            id="date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="grid gap-1.5">
        <label className="font-bold text-gray-700" htmlFor="description">Description</label>
        <input
          className="w-full rounded-xl border border-gray-300 bg-white p-3.5 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Coffee with client"
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-1.5">
          <label className="font-bold text-gray-700" htmlFor="category">Category</label>
          <input
            className="w-full rounded-xl border border-gray-300 bg-white p-3.5 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Meals"
            required
          />
        </div>

        <div className="grid gap-1.5">
          <label className="font-bold text-gray-700" htmlFor="paymentMethod">Payment method</label>
          <select
            className="w-full rounded-xl border border-gray-300 bg-white p-3.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            id="paymentMethod"
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
            required
          >
            <option value="">Select one</option>
            <option value="Cash">Cash</option>
            <option value="Credit card">Credit card</option>
            <option value="Debit card">Debit card</option>
            <option value="Bank transfer">Bank transfer</option>
            <option value="Digital wallet">Digital wallet</option>
          </select>
        </div>
      </div>

      <button
        className="cursor-pointer rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-300 disabled:hover:bg-blue-300"
        type="submit"
        disabled={isSaving}
      >
        {isSaving ? 'Saving…' : 'Save expense'}
      </button>
    </form>
  );
}

export default ExpenseForm;
