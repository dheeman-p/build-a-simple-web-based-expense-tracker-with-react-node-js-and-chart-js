import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

vi.mock('react-chartjs-2', () => ({
  Bar: ({ data }) => (
    <div data-testid="mock-chart">
      {data.labels.join(',')} — {data.datasets[0].data.join(',')}
    </div>
  ),
}));

const initialExpenses = [
  {
    id: 1,
    amount: 12.5,
    date: '2026-03-05',
    description: 'Coffee beans',
    category: 'Groceries',
    paymentMethod: 'Credit card',
  },
];

const initialTotals = [{ month: '2026-03', total: 12.5 }];
const refreshedExpenses = [
  {
    id: 2,
    amount: 30,
    date: '2026-04-01',
    description: 'Train pass',
    category: 'Travel',
    paymentMethod: 'Cash',
  },
  ...initialExpenses,
];
const refreshedTotals = [
  { month: '2026-03', total: 12.5 },
  { month: '2026-04', total: 30 },
];

function expectSummaryMetric(label, value) {
  const summary = screen.getByRole('region', { name: /dashboard summary/i });
  const card = within(summary).getByText(label).closest('.summary-card');

  expect(card).not.toBeNull();
  expect(within(card).getByText(value)).toBeInTheDocument();
}

function jsonResponse(body, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(body),
  });
}

beforeEach(() => {
  global.fetch = vi.fn((url, options = {}) => {
    if (url === '/api/expenses' && options.method === 'POST') {
      return jsonResponse({ expense: { id: 2, ...JSON.parse(options.body) } }, true, 201);
    }

    if (url === '/api/expenses') {
      const listCallCount = global.fetch.mock.calls.filter(([calledUrl]) => calledUrl === '/api/expenses').length;
      return jsonResponse({ expenses: listCallCount > 1 ? refreshedExpenses : initialExpenses });
    }

    if (url === '/api/expenses/monthly-totals') {
      const totalsCallCount = global.fetch.mock.calls.filter(([calledUrl]) => calledUrl === '/api/expenses/monthly-totals').length;
      return jsonResponse({ monthlyTotals: totalsCallCount > 1 ? refreshedTotals : initialTotals });
    }

    return jsonResponse({ error: 'Not found' }, false, 404);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('loads expenses, monthly totals, summary cards, and the chart section', async () => {
    render(<App />);

    expect(await screen.findByText('Coffee beans')).toBeInTheDocument();
    const expenseList = screen.getByRole('list', { name: /expense list/i });
    expect(within(expenseList).getByText('$12.50')).toBeInTheDocument();

    expectSummaryMetric('Total spend', '$12.50');
    expectSummaryMetric('Transactions', '1');
    expectSummaryMetric('Average spend', '$12.50');
    expectSummaryMetric('Top category', 'Groceries');

    expect(screen.getByRole('heading', { name: /monthly trend/i })).toBeInTheDocument();
    expect(screen.getByTestId('mock-chart')).toHaveTextContent('Mar 2026');
    expect(screen.getByTestId('mock-chart')).toHaveTextContent('12.5');
  });

  it('submits a complete expense payload and refreshes data after save', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Coffee beans');

    await user.clear(screen.getByLabelText(/amount/i));
    await user.type(screen.getByLabelText(/amount/i), '30');
    await user.clear(screen.getByLabelText(/date/i));
    await user.type(screen.getByLabelText(/date/i), '2026-04-01');
    await user.type(screen.getByLabelText(/description/i), 'Train pass');
    await user.type(screen.getByLabelText(/category/i), 'Travel');
    await user.selectOptions(screen.getByLabelText(/payment method/i), 'Cash');
    await user.click(screen.getByRole('button', { name: /save expense/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/expenses', expect.objectContaining({ method: 'POST' }));
    });

    const postCall = global.fetch.mock.calls.find(([url, options]) => url === '/api/expenses' && options?.method === 'POST');
    expect(JSON.parse(postCall[1].body)).toEqual({
      amount: '30',
      date: '2026-04-01',
      description: 'Train pass',
      category: 'Travel',
      paymentMethod: 'Cash',
    });

    expect(await screen.findByText('Train pass')).toBeInTheDocument();
    const expenseList = screen.getByRole('list', { name: /expense list/i });
    expect(within(expenseList).getByText('$30.00')).toBeInTheDocument();
    expectSummaryMetric('Total spend', '$42.50');
    expectSummaryMetric('Transactions', '2');
    expectSummaryMetric('Average spend', '$21.25');
    expectSummaryMetric('Top category', 'Travel');
    expect(screen.getByTestId('mock-chart')).toHaveTextContent('Apr 2026');
    expect(screen.getByTestId('mock-chart')).toHaveTextContent('30');
  });
});
