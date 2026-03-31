import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import RevenueChart from '../components/RevenueChart';
import { 
  Users, Package, AlertTriangle, TrendingUp, ChevronRight, 
  PlusSquare, MapPin, FileText, Trash2, Search, Truck, CheckCircle, UserCheck 
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalMeds: 0, lowStock: 0, totalUsers: 0, totalDelivery: 0, currentSales: 0
  });
  const [orders, setOrders] = useState([]);
  const [verifiedOrders, setVerifiedOrders] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const API_BASE = "http://localhost:5000";

  // --- FETCH DATA ---
  const fetchData = useCallback(async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        axios.get(`${API_BASE}/api/products/admin-stats`),
        axios.get(`${API_BASE}/api/orders/admin/all`)
      ]);
      setStats(statsRes.data);
      setOrders(ordersRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Dashboard Fetch Error:", err);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000); 
    return () => clearInterval(interval);
  }, [fetchData]);

  // --- INVOICE GENERATOR ---
  const handlePrintInvoice = (order) => {
    const printContent = `
      <html>
        <head><title>medGO Invoice - #${order._id.slice(-6)}</title></head>
        <body style="font-family: sans-serif; padding: 40px;">
          <h1 style="color: #1e3a8a;">medGO Mumbai - Official Invoice</h1>
          <hr/>
          <p><strong>Order ID:</strong> ${order._id}</p>
          <p><strong>Customer:</strong> ${order.user?.name || 'Guest'}</p>
          <p><strong>Delivery Address:</strong> ${order.deliveryAddress}</p>
          <hr/>
          <h3>Items:</h3>
          <ul>
            ${order.items.map(item => `<li>${item.name} x ${item.quantity || item.qty} - ₹${item.price}</li>`).join('')}
          </ul>
          <h2 style="text-align: right;">Total Amount: ₹${order.totalAmount}</h2>
          <p style="margin-top: 50px; font-size: 12px; color: #64748b;">This is a computer generated invoice for medGO Healthcare Services, Mumbai.</p>
        </body>
      </html>
    `;
    const windowPrint = window.open('', '', 'width=900,height=650');
    windowPrint.document.write(printContent);
    windowPrint.document.close();
    windowPrint.focus();
    windowPrint.print();
    windowPrint.close();
  };

  const toggleVerify = (orderId) => {
    setVerifiedOrders(prev => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`${API_BASE}/api/orders/update-status/${id}`, { status: newStatus });
      fetchData(); 
    } catch (err) {
      alert("Status update failed.");
    }
  };

  const deleteOrder = async (id) => {
    if (window.confirm("Delete this order permanentally?")) {
      try {
        await axios.delete(`${API_BASE}/api/orders/delete/${id}`);
        fetchData(); 
      } catch (err) {
        alert("Delete failed.");
      }
    }
  };

  const filteredOrders = orders.filter(order => 
    order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.deliveryAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order._id?.includes(searchTerm)
  );

  return (
    <div style={container}>
      <header style={header}>
        <div>
          <h1 style={title}>Admin Command Center</h1>
          <p style={sub}>Mumbai Pharmacy Operations • Live Status</p>
        </div>
        <Link to="/inventory" style={addBtn}><PlusSquare size={18}/> New Entry</Link>
      </header>

      {/* STATS SECTION */}
      <div style={statGrid}>
        <div style={statCard}>
          <TrendingUp color="#2563eb" size={24}/>
          <h3 style={cardLabel}>Daily Sales</h3>
          <p style={cardVal}>₹{stats.currentSales.toLocaleString('en-IN')}</p>
        </div>
        <div style={statCard}>
          <Users color="#059669" size={24}/>
          <h3 style={cardLabel}>Customers</h3>
          <p style={cardVal}>{stats.totalUsers}</p>
        </div>
        <div style={statCard}>
          <Package color="#7c3aed" size={24}/>
          <h3 style={cardLabel}>Medicines</h3>
          <p style={cardVal}>{stats.totalMeds}</p>
        </div>
        <div style={lowStockCard(stats.lowStock)}>
          <AlertTriangle color={stats.lowStock > 0 ? "#ef4444" : "#94a3b8"} size={24}/>
          <h3 style={cardLabel}>Low Stock</h3>
          <p style={cardVal}>{stats.lowStock}</p>
        </div>
      </div>

      <div style={{ marginBottom: '40px' }}>
        <RevenueChart orders={orders} />
      </div>

      <div style={actionLayout}>
        {/* QUICK ACTIONS */}
        <div style={actionCard}>
          <h3 style={secTitle}>Quick Actions</h3>
          <div style={btnList}>
            <Link to="/inventory" style={actionBtn}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Package size={16}/> Stock Inventory
              </div>
              <ChevronRight size={14}/>
            </Link>
            <button style={actionBtn} onClick={() => alert("Partner module coming soon")}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Truck size={16}/> Delivery Partners
              </div>
              <ChevronRight size={14}/>
            </button>
          </div>
        </div>

        {/* ACTIVE ORDERS */}
        <div style={recentActivity}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
             <h3 style={{ ...secTitle, marginBottom: 0 }}>Active Orders</h3>
             <div style={searchBox}>
                <Search size={16} color="#94a3b8" />
                <input 
                  type="text" 
                  placeholder="Search orders..." 
                  style={searchInput}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
          </div>

          <div style={ordersList}>
            {filteredOrders.map((order) => (
              <div key={order._id} style={orderRow}>
                <div style={orderInfo}>
                  <p style={orderUser}>{order.user?.name || 'Guest'} • {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                  <p style={orderAddress}><MapPin size={12}/> {order.deliveryAddress}</p>
                  
                  {order.prescriptionImage && (
                    <div style={rxContainer}>
                      <button onClick={() => window.open(`${API_BASE}${order.prescriptionImage}`, '_blank')} style={rxBtn}>
                        <FileText size={14} /> View Rx
                      </button>
                      <label style={verifyLabel}>
                        <input type="checkbox" checked={!!verifiedOrders[order._id]} onChange={() => toggleVerify(order._id)} />
                        <span>Verified</span>
                      </label>
                    </div>
                  )}

                  <div style={itemBadges}>
                    {order.items.map((item, i) => (
                      <span key={i} style={itemBadge}>{item.qty || item.quantity}x {item.name}</span>
                    ))}
                  </div>
                </div>

                <div style={actionButtons}>
                  <span style={statusBadge(order.status)}>{order.status}</span>
                  
                  {/* DYNAMIC STATUS CONTROLS (Removed Ship, Added Pack) */}
                  {(order.status === 'Processing' || order.status === 'Prescription Review') && (
                    <button 
                      onClick={() => updateStatus(order._id, 'Packed')} 
                      style={{
                        ...btnPacked,
                        opacity: (order.prescriptionImage && !verifiedOrders[order._id]) ? 0.5 : 1,
                        cursor: (order.prescriptionImage && !verifiedOrders[order._id]) ? 'not-allowed' : 'pointer'
                      }}
                      disabled={order.prescriptionImage && !verifiedOrders[order._id]}
                    >
                      <CheckCircle size={14} /> Mark Packed
                    </button>
                  )}

                  <button style={btnAssign} onClick={() => alert("Assign Partner Logic Ready")}>
                    <UserCheck size={14} /> Assign Rider
                  </button>

                  <button onClick={() => handlePrintInvoice(order)} style={btnBill}>
                    <FileText size={14} /> Invoice
                  </button>

                  <button onClick={() => deleteOrder(order._id)} style={btnDelete}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- STYLES ---
const container = { padding: '40px', maxWidth: '1400px', margin: '0 auto', fontFamily: 'Inter, sans-serif' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' };
const title = { fontSize: '28px', fontWeight: '900', color: '#1e3a8a', margin: 0 };
const sub = { color: '#64748b', margin: '5px 0 0 0' };
const addBtn = { backgroundColor: '#2563eb', color: 'white', textDecoration: 'none', padding: '12px 20px', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' };
const statGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' };
const statCard = { backgroundColor: 'white', padding: '25px', borderRadius: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)', border: '1px solid #f1f5f9' };
const lowStockCard = (count) => ({ ...statCard, border: count > 0 ? '2px solid #fee2e2' : '1px solid #f1f5f9', backgroundColor: count > 0 ? '#fffafb' : 'white' });
const cardLabel = { fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', margin: '15px 0 5px 0', fontWeight: 'bold' };
const cardVal = { fontSize: '28px', fontWeight: '900', color: '#1e3a8a', margin: 0 };
const actionLayout = { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' };
const actionCard = { backgroundColor: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)', height: 'fit-content' };
const secTitle = { color: '#1e3a8a', fontSize: '18px', fontWeight: '800', marginBottom: '20px' };
const btnList = { display: 'flex', flexDirection: 'column', gap: '10px' };
const actionBtn = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px', borderRadius: '12px', backgroundColor: '#f8fafc', color: '#475569', textDecoration: 'none', fontSize: '13px', fontWeight: 'bold', border: 'none', cursor: 'pointer' };
const recentActivity = { backgroundColor: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' };
const ordersList = { display: 'flex', flexDirection: 'column', gap: '15px' };
const orderRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', borderRadius: '15px', backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' };
const orderInfo = { flex: 1 };
const orderUser = { margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#1e3a8a' };
const orderAddress = { margin: '4px 0', fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' };
const itemBadges = { display: 'flex', gap: '5px', marginTop: '8px' };
const itemBadge = { fontSize: '10px', backgroundColor: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: '5px', fontWeight: 'bold' };
const searchBox = { display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #e2e8f0', padding: '8px 15px', borderRadius: '12px', width: '250px' };
const rxContainer = { display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' };
const searchInput = { border: 'none', outline: 'none', fontSize: '13px', width: '100%' };
const actionButtons = { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', minWidth: '140px' };
const statusBadge = (s) => ({
  fontSize: '10px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '10px', 
  backgroundColor: s === 'Processing' ? '#fef3c7' : s === 'Shipped' ? '#dcfce7' : '#eff6ff',
  color: s === 'Processing' ? '#92400e' : s === 'Shipped' ? '#166534' : '#1e40af',
});
const statusBtn = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px 15px', border: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', width: '100%' };
const btnPacked = { ...statusBtn, backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #dbeafe' };
const btnAssign = { ...statusBtn, backgroundColor: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', marginTop: '5px' };
const rxBtn = { display: 'flex', alignItems: 'center', gap: '5px', backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '5px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', marginTop: '8px', width: 'fit-content' };
const verifyLabel = { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f0fdf4', padding: '5px 12px', borderRadius: '8px', border: '1px solid #bbf7d0', cursor: 'pointer', fontSize: '11px' };
const btnDelete = { marginTop: '5px', backgroundColor: 'transparent', color: '#ef4444', border: '1px solid #fecaca', padding: '5px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', width: '100%', justifyContent: 'center' };
const btnBill = { marginTop: '5px', backgroundColor: '#f8fafc', color: '#1e3a8a', border: '1px solid #e2e8f0', padding: '8px 15px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', width: '100%', justifyContent: 'center', cursor: 'pointer' };

export default AdminDashboard;