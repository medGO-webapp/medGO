import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, TrendingUp, DollarSign, Users, Loader2, PieChart } from 'lucide-react';
import RevenueChart from '../components/RevenueChart';

const AdminStats = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = "http://localhost:5000";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, statsRes] = await Promise.all([
          axios.get(`${API_BASE}/api/orders/admin/all`),
          axios.get(`${API_BASE}/api/products/admin-stats`)
        ]);
        setOrders(ordersRes.data);
        setStats(statsRes.data);
        setLoading(false);
      } catch (err) {
        console.error("Stats Fetch Error:", err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
      <Loader2 className="animate-spin" size={40} color="#2563eb" />
    </div>
  );

  return (
    <div style={container}>
      <header style={{ marginBottom: '40px' }}>
        <h1 style={{ color: '#1e3a8a', fontWeight: '900', fontSize: '32px', margin: 0 }}>Analytics Dashboard</h1>
        <p style={{ color: '#64748b', marginTop: '5px' }}>Operational Insights for medGO Mumbai</p>
      </header>

      {/* Top Level Numeric Stats */}
      <div style={topStatsGrid}>
        <div style={smallStatCard}>
          <div style={iconBox('#eff6ff', '#2563eb')}><DollarSign size={20}/></div>
          <div>
            <p style={statLabel}>Total Revenue</p>
            <h2 style={statValue}>₹{stats?.currentSales.toLocaleString('en-IN')}</h2>
          </div>
        </div>
        <div style={smallStatCard}>
          <div style={iconBox('#ecfdf5', '#059669')}><Users size={20}/></div>
          <div>
            <p style={statLabel}>Active Users</p>
            <h2 style={statValue}>{stats?.totalUsers}</h2>
          </div>
        </div>
      </div>

      <div style={statsWrapper}>
        {/* Real Revenue Chart */}
        <div style={chartContainer}>
          <RevenueChart orders={orders} />
        </div>

        {/* Category Distribution Logic Placeholder */}
        <div style={chartPlaceholder}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <PieChart size={48} color="#7c3aed" style={{ marginBottom: '15px' }} />
            <h3 style={{ color: '#1e3a8a', margin: '0 0 10px 0' }}>Inventory Mix</h3>
            <p style={{ color: '#64748b', fontSize: '14px' }}>
              Currently managing <b>{stats?.totalMeds}</b> individual medicine types across Mumbai hubs.
            </p>
            <div style={categoryList}>
               <span style={catTag}>Tablets</span>
               <span style={catTag}>Syrups</span>
               <span style={catTag}>Children's Care</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- STYLES ---
const container = { padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Inter, sans-serif' };
const topStatsGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' };
const smallStatCard = { backgroundColor: 'white', padding: '20px', borderRadius: '20px', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '15px' };
const iconBox = (bg, color) => ({ backgroundColor: bg, color: color, padding: '12px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
const statLabel = { margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' };
const statValue = { margin: 0, fontSize: '24px', fontWeight: '900', color: '#1e3a8a' };

const statsWrapper = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '30px' };
const chartContainer = { minHeight: '400px' };
const chartPlaceholder = { 
  backgroundColor: 'white', 
  borderRadius: '24px', 
  display: 'flex', 
  alignItems: 'center', 
  justifyContent: 'center', 
  border: '1px solid #f1f5f9',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
};

const categoryList = { display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' };
const catTag = { backgroundColor: '#f8fafc', color: '#475569', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', border: '1px solid #e2e8f0' };

export default AdminStats;