import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function formatMonth(month) {
  const [year, monthIndex] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(new Date(year, monthIndex - 1, 1));
}

function MonthlyTotalsChart({ monthlyTotals }) {
  if (!monthlyTotals.length) {
    return <p className="text-gray-500">No monthly totals yet. Saved expenses will appear here.</p>;
  }

  const data = {
    labels: monthlyTotals.map((total) => formatMonth(total.month)),
    datasets: [
      {
        label: 'Monthly spending',
        data: monthlyTotals.map((total) => total.total),
        backgroundColor: '#2563eb',
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => currencyFormatter.format(context.parsed.y),
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => currencyFormatter.format(value),
        },
      },
    },
  };

  return (
    <div className="min-h-[280px]" aria-label="Monthly spending chart">
      <Bar data={data} options={options} />
    </div>
  );
}

export default MonthlyTotalsChart;
