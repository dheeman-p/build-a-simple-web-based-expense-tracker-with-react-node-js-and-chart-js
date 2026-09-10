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
    return <p className="empty-state">No monthly totals yet. Saved expenses will appear here.</p>;
  }

  const data = {
    labels: monthlyTotals.map((total) => formatMonth(total.month)),
    datasets: [
      {
        label: 'Monthly spending',
        data: monthlyTotals.map((total) => total.total),
        backgroundColor: '#14b8a6',
        borderColor: '#0f766e',
        borderWidth: 1,
        borderRadius: 14,
        borderSkipped: false,
        hoverBackgroundColor: '#0f766e',
        maxBarThickness: 56,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Monthly spending totals',
        align: 'start',
        color: '#0f172a',
        font: {
          size: 16,
          weight: '700',
        },
        padding: {
          bottom: 18,
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        displayColors: false,
        padding: 12,
        callbacks: {
          label: (context) => currencyFormatter.format(context.parsed.y),
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            weight: '600',
          },
        },
      },
      y: {
        beginAtZero: true,
        border: {
          display: false,
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.22)',
          drawTicks: false,
        },
        ticks: {
          color: '#64748b',
          padding: 10,
          callback: (value) => currencyFormatter.format(value),
        },
      },
    },
  };

  return (
    <div className="chart-wrapper" aria-label="Monthly spending chart">
      <Bar data={data} options={options} />
    </div>
  );
}

export default MonthlyTotalsChart;
