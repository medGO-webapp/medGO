import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const RevenueChart = ({ orders = [] }) => {
  // 1. Month Order Reference for Sorting
  const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // 2. Logic to group DELIVERED orders by month
  const monthlyData = orders
    .filter(order => order.status === 'Delivered') // Only count real revenue
    .reduce((acc, order) => {
      const month = new Date(order.createdAt).toLocaleString('default', { month: 'short' });
      acc[month] = (acc[month] || 0) + (order.totalAmount || 0);
      return acc;
    }, {});

  // 3. Sort labels chronologically
  const sortedLabels = Object.keys(monthlyData).sort((a, b) => 
    monthOrder.indexOf(a) - monthOrder.indexOf(b)
  );

  const data = {
    labels: sortedLabels,
    datasets: [
      {
        label: 'Revenue (₹)',
        data: sortedLabels.map(label => monthlyData[label]),
        backgroundColor: '#2563eb', // medGO Blue
        hoverBackgroundColor: '#1e40af',
        borderRadius: 6,
        barThickness: 30,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // Allows the container to control height
    plugins: {
      legend: { display: false },
      title: { 
        display: true, 
        text: 'Monthly Revenue (Mumbai Region)',
        font: { size: 16, weight: 'bold', family: 'Inter' },
        color: '#1e3a8a',
        padding: { bottom: 20 }
      },
      tooltip: {
        callbacks: {
          label: (context) => ` ₹${context.raw.toLocaleString('en-IN')}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#f1f5f9' },
        ticks: {
          callback: (value) => '₹' + value
        }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  return (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '24px', 
      borderRadius: '24px', 
      border: '1px solid #f1f5f9',
      height: '350px', // Fixed height for dashboard consistency
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
    }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default RevenueChart;