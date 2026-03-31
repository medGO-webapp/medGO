import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Package, Truck, Home, MapPin, ChevronLeft, Clock, ShieldAlert, Loader2 } from 'lucide-react';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = "http://localhost:5000";

  useEffect(() => {
    let interval;

    const fetchStatus = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/orders/status/${orderId}`);
        setOrder(res.data);
        setLoading(false);

        // Stop polling if the order is already delivered
        if (res.data.status === 'Delivered') {
          clearInterval(interval);
        }
      } catch (err) {
        console.error("Tracking Error:", err);
        setLoading(false);
      }
    };

    fetchStatus();
    interval = setInterval(fetchStatus, 10000); 
    return () => clearInterval(interval);
  }, [orderId]);

  if (loading) return (
    <div style={loader}>
      <Loader2 size={40} className="animate-spin" color="#2563eb" />
      <p style={{marginTop: '15px'}}>Locating your order in Mumbai...</p>
    </div>
  );
  
  if (!order) return <div style={loader}>Order not found.</div>;

  // Status mapping for the progress bar
  const statusSteps = [
    { label: 'Confirmed', status: ['Processing', 'Prescription Review'], icon: <CheckCircle size={22}/> },
    { label: 'Packed', status: ['Packed'], icon: <Package size={22}/> },
    { label: 'On the Way', status: ['Shipped'], icon: <Truck size={22}/> },
    { label: 'Delivered', status: ['Delivered'], icon: <Home size={22}/> }
  ];

  const currentStepIndex = statusSteps.findIndex(step => step.status.includes(order.status));

  return (
    <div style={container}>
      <Link to="/orders" style={backLink}><ChevronLeft size={18}/> View Order History</Link>

      <div style={card}>
        <div style={successHeader}>
           <div style={animatedCheck}>✓</div>
           <h2 style={title}>{order.status === 'Delivered' ? 'Package Delivered!' : 'Order is Live'}</h2>
           <p style={orderIdText}>ID: #{order._id.slice(-8).toUpperCase()}</p>
        </div>

        {/* --- LIVE PROGRESS BAR --- */}
        <div style={trackerWrapper}>
          {statusSteps.map((step, index) => {
            const isActive = index <= currentStepIndex;
            const isCompleted = index < currentStepIndex;
            
            return (
              <div key={index} style={stepContainer}>
                <div style={isActive ? activeIcon : inactiveIcon}>
                  {step.icon}
                </div>
                <p style={isActive ? activeLabel : inactiveLabel}>{step.label}</p>
                
                {/* Connector Line */}
                {index < statusSteps.length - 1 && (
                  <div style={{
                    ...lineBase,
                    backgroundColor: isCompleted ? '#2563eb' : '#f1f5f9'
                  }} />
                )}
              </div>
            );
          })}
        </div>

        {/* PRESCRIPTION REVIEW NOTICE */}
        {order.status === 'Prescription Review' && (
          <div style={rxNotice}>
            <ShieldAlert size={18} />
            <span>Our pharmacist is currently verifying your prescription.</span>
          </div>
        )}

        <div style={infoSection}>
          <div style={infoBox}>
            <MapPin size={20} color="#ef4444" />
            <div style={textGroup}>
              <p style={labelStyle}>Delivery to</p>
              <p style={valueStyle}>{order.deliveryAddress}</p>
            </div>
          </div>

          <div style={infoBox}>
            <Clock size={20} color="#2563eb" />
            <div style={textGroup}>
              <p style={labelStyle}>Estimated Time</p>
              <p style={valueStyle}>{order.status === 'Delivered' ? 'Arrived' : '20 - 30 Minutes'}</p>
            </div>
          </div>
        </div>

        <div style={summaryBox}>
          <h4 style={summaryTitle}>Items in this order</h4>
          <div style={itemsList}>
            {order.items.map((item, i) => (
              <div key={i} style={itemRow}>
                <span>{item.qty || item.quantity}x {item.name}</span>
                <span>₹{(item.qty || item.quantity) * item.price}</span>
              </div>
            ))}
          </div>
          <hr style={divider} />
          <div style={totalRow}>
            <span>Amount to pay (COD)</span>
            <span>₹{order.totalAmount}</span>
          </div>
        </div>
        
        {order.status === 'Delivered' && (
          <button onClick={() => window.print()} style={printBtn}>
            Download Invoice
          </button>
        )}
      </div>
    </div>
  );
};

// --- REFINED STYLES ---
const container = { padding: '40px 20px', maxWidth: '550px', margin: '0 auto', fontFamily: 'Inter, sans-serif' };
const backLink = { display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', textDecoration: 'none', marginBottom: '20px', fontSize: '13px', fontWeight: '600' };
const card = { backgroundColor: 'white', borderRadius: '32px', padding: '40px', boxShadow: '0 20px 50px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9' };
const successHeader = { textAlign: 'center', marginBottom: '40px' };
const animatedCheck = { width: '56px', height: '56px', backgroundColor: '#10b981', color: 'white', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', margin: '0 auto 15px', boxShadow: '0 8px 15px rgba(16, 185, 129, 0.2)' };
const title = { margin: 0, color: '#1e3a8a', fontWeight: '900', fontSize: '24px' };
const orderIdText = { color: '#94a3b8', fontSize: '12px', marginTop: '5px', fontWeight: 'bold', letterSpacing: '1px' };

const trackerWrapper = { display: 'flex', justifyContent: 'space-between', marginBottom: '40px', position: 'relative', padding: '0 10px' };
const stepContainer = { display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative' };
const activeIcon = { width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px', zIndex: 2 };
const inactiveIcon = { ...activeIcon, backgroundColor: '#f8fafc', color: '#cbd5e1' };
const activeLabel = { fontSize: '9px', fontWeight: '900', color: '#1e3a8a', textAlign: 'center', textTransform: 'uppercase' };
const inactiveLabel = { ...activeLabel, color: '#cbd5e1' };

const lineBase = { position: 'absolute', top: '21px', left: '50%', width: '100%', height: '2px', zIndex: 1 };

const rxNotice = { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#f5f3ff', color: '#5b21b6', padding: '12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', marginBottom: '25px', border: '1px solid #ddd6fe' };

const infoSection = { display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: '#f8fafc', padding: '20px', borderRadius: '20px', marginBottom: '30px', border: '1px solid #f1f5f9' };
const infoBox = { display: 'flex', gap: '12px', alignItems: 'flex-start' };
const textGroup = { textAlign: 'left' };
const labelStyle = { margin: 0, fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' };
const valueStyle = { margin: '2px 0 0 0', fontSize: '13px', color: '#1e3a8a', fontWeight: '600', lineHeight: '1.4' };

const summaryBox = { textAlign: 'left', backgroundColor: '#fff', border: '1px solid #f1f5f9', padding: '20px', borderRadius: '20px' };
const summaryTitle = { fontSize: '13px', fontWeight: '800', color: '#1e3a8a', marginBottom: '15px', textTransform: 'uppercase' };
const itemsList = { display: 'flex', flexDirection: 'column', gap: '8px' };
const itemRow = { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' };
const divider = { border: 'none', borderTop: '1px solid #f1f5f9', margin: '15px 0' };
const totalRow = { display: 'flex', justifyContent: 'space-between', fontWeight: '900', color: '#1e3a8a', fontSize: '15px' };
const printBtn = { width: '100%', marginTop: '20px', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: 'white', color: '#1e3a8a', fontWeight: 'bold', cursor: 'pointer' };
const loader = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', fontFamily: 'Inter' };

export default OrderTracking;