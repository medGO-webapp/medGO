import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { MapPin, Phone, Package, Navigation, CheckCircle, Loader2, Clock } from 'lucide-react';

const DeliveryPanel = ({ user }) => {
  const [availableOrders, setAvailableOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE = "http://localhost:5000";

  // --- REFINED FETCH LOGIC ---
  const fetchPackedOrders = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/orders/admin/all`);
      
      // LOGIC:
      // 1. Show 'Packed' (Available for anyone to pick up)
      // 2. Show 'Shipped' (ONLY if it belongs to this rider)
      const filtered = res.data.filter(order => 
        order.status === 'Packed' || 
        (order.status === 'Shipped' && (order.deliveryPartner?._id === user._id || order.deliveryPartner === user._id))
      );
      
      setAvailableOrders(filtered);
      setLoading(false);
    } catch (err) {
      console.error("Fetch failed", err);
      setLoading(false);
    }
  }, [user._id]);

  useEffect(() => {
    fetchPackedOrders();
    const interval = setInterval(fetchPackedOrders, 10000);
    return () => clearInterval(interval);
  }, [fetchPackedOrders]);

  const acceptOrder = async (orderId) => {
    const order = availableOrders.find(o => o._id === orderId);
    const currentRiderId = user._id || user.id;

    if (order.deliveryPartner && (order.deliveryPartner._id || order.deliveryPartner).toString() !== currentRiderId?.toString()) {
      alert("Someone else might have picked this up!");
      return;
    }

    try {
      await axios.put(`${API_BASE}/api/orders/pickup/${orderId}`, { 
        riderId: currentRiderId 
      });
      
      alert("Pickup Confirmed! Drive safe. 🛵");
      fetchPackedOrders();
    } catch (err) {
      console.error("Pickup Error:", err);
      alert(err.response?.data?.error || "Pickup failed");
    }
  };

  const completeDelivery = async (orderId) => {
    if (!window.confirm("Confirm delivery to customer?")) return;
    
    try {
      await axios.put(`${API_BASE}/api/orders/update-status/${orderId}`, { 
        status: 'Delivered' 
      });
      alert("Delivery Successful! ✅");
      fetchPackedOrders();
    } catch (err) {
      alert("Update failed. Check your internet.");
    }
  };

  const openMaps = (address) => {
    const encodedAddress = encodeURIComponent(address + ", Mumbai");
    const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
    window.open(url, '_blank');
  };

  if (loading) return <div style={center}><Loader2 className="animate-spin" /></div>;

  return (
    <div style={container}>
      <header style={header}>
        <h1 style={title}>Rider Dashboard</h1>
        <p style={sub}>Mumbai Hub • Online: {user.name}</p>
      </header>
      
      {availableOrders.length === 0 ? (
        <div style={emptyState}>
          <Clock size={40} color="#cbd5e1" />
          <p style={{ marginTop: '15px' }}>No orders ready for pickup at the moment.</p>
        </div>
      ) : (
        <div style={list}>
          {availableOrders.map(order => (
            <div key={order._id} style={order.status === 'Shipped' ? activeCard : card}>
              <div style={statusHeader}>
                 <span style={badge(order.status)}>{order.status === 'Packed' ? 'READY FOR PICKUP' : 'IN DELIVERY'}</span>
                 <b style={{ color: '#1e3a8a' }}>#{order._id.slice(-6).toUpperCase()}</b>
              </div>

              <div style={infoBox}>
                <div style={row}><Package size={16} color="#94a3b8"/> <span>{order.items.length} Medicines in bag</span></div>
                <div style={row}><MapPin size={16} color="#ef4444"/> <b>{order.deliveryAddress}</b></div>
                <div style={row}><Phone size={16} color="#2563eb"/> <span>Customer: {order.user?.name || 'Customer'}</span></div>
              </div>
              
              <div style={btnGroup}>
                {order.status === 'Packed' ? (
                  <button onClick={() => acceptOrder(order._id)} style={primaryBtn}>
                    Pickup from Hub <Navigation size={18} />
                  </button>
                ) : (
                  <>
                    <button onClick={() => openMaps(order.deliveryAddress)} style={mapBtn}>
                      Navigate to Customer <Navigation size={18} />
                    </button>
                    <button onClick={() => completeDelivery(order._id)} style={doneBtn}>
                      Confirm Delivery <CheckCircle size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- STYLES ---
const container = { padding: '30px 20px', maxWidth: '500px', margin: '0 auto', fontFamily: 'Inter, sans-serif', backgroundColor: '#f9fafb', minHeight: '100vh' };
const header = { marginBottom: '30px', textAlign: 'left' };
const title = { color: '#1e3a8a', fontSize: '24px', fontWeight: '900', margin: 0 };
const sub = { color: '#64748b', fontSize: '14px', marginTop: '5px' };
const emptyState = { textAlign: 'center', padding: '80px 20px', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '25px', backgroundColor: 'white' };
const list = { display: 'flex', flexDirection: 'column', gap: '15px' };
const card = { backgroundColor: 'white', padding: '20px', borderRadius: '20px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' };
const activeCard = { ...card, border: '2px solid #2563eb', backgroundColor: '#fff' };
const statusHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' };
const badge = (s) => ({ fontSize: '10px', fontWeight: '900', color: s === 'Shipped' ? '#1e40af' : '#92400e', backgroundColor: s === 'Shipped' ? '#eff6ff' : '#fef3c7', padding: '4px 8px', borderRadius: '6px' });
const infoBox = { display: 'flex', flexDirection: 'column', gap: '10px' };
const row = { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' };
const btnGroup = { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' };
const btnBase = { width: '100%', border: 'none', padding: '16px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', fontSize: '15px', transition: '0.2s' };
const primaryBtn = { ...btnBase, backgroundColor: '#2563eb', color: 'white' };
const mapBtn = { ...btnBase, backgroundColor: '#f8fafc', color: '#1e3a8a', border: '1px solid #e2e8f0' };
const doneBtn = { ...btnBase, backgroundColor: '#10b981', color: 'white' };
const center = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' };

export default DeliveryPanel;