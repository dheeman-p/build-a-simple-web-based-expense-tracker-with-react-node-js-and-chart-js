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
    return <p className="empty-state chart-empty-state">No monthly totals yet. Saved expenses will appear here.</p>;
  }

  const data = {
    labels: monthlyTotals.map((total) => formatMonth(total.month)),
    datasets: [
      {
        label: 'Monthly spending',
        data: monthlyTotals.map((total) => total.total),
        backgroundColor: '#f97316',
        hoverBackgroundColor: '#fb923c',
        borderColor: '#fed7aa',
        borderWidth: 2,
        borderRadius: 14,
        borderSkipped: false,
        barPercentage: 0.72,
        categoryPercentage: 0.62,
        maxBarThickness: 54,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 700,
      easing: 'easeOutQuart',
    },
    layout: {
      padding: {
        top: 12,
        right: 8,
        bottom: 0,
        left: 0,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#111827',
        borderColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        bodyColor: '#f9fafb',
        bodyFont: {
          family: 'Inter, ui-sans-serif, system-ui, sans-serif',
          size: 13,
          weight: '700',
        },
        cornerRadius: 12,
        displayColors: false,
        padding: 12,
        titleColor: '#fed7aa',
        titleFont: {
          family: 'Inter, ui-sans-serif, system-ui, sans-serif',
          size: 12,
          weight: '700',
        },
        callbacks: {
          label: (context) => currencyFormatter.format(context.parsed.y),
        },
      },
    },
    scales: {
      x: {
        border: {
          display: false,
        },
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            family: 'Inter, ui-sans-serif, system-ui, sans-serif',
            size: 12,
            weight: '700',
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
          font: {
            family: 'Inter, ui-sans-serif, system-ui, sans-serif',
            size: 12,
            weight: '600',
          },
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
