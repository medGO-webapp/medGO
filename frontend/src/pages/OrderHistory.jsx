import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Package, MapPin } from 'lucide-react';

const OrderHistory = ({ user }) => {
  const [orders, setOrders] = useState([]);
  const API_BASE = "http://localhost:5000";

  // --- 1. FETCH ORDERS FROM DATABASE ---
  useEffect(() => {
    if (user?._id) {
      const fetchOrders = async () => {
        try {
          const res = await axios.get(`${API_BASE}/api/orders/user/${user._id}`);
          setOrders(res.data); 
        } catch (err) {
          console.error("Error fetching order history:", err);
        }
      };
      fetchOrders();
    }
  }, [user?._id]);

  // --- 2. INVOICE GENERATOR ---
  const handleDownloadInvoice = (order) => {
    const invoiceContent = `
      <html>
        <head>
          <title>medGO Receipt - #${order._id.slice(-6)}</title>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
            .details { margin: 20px 0; line-height: 1.6; }
            .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .table th, .table td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
            .table th { background-color: #f8fafc; }
            .total { text-align: right; margin-top: 20px; font-size: 20px; font-weight: bold; color: #1e3a8a; }
            .footer { margin-top: 50px; font-size: 12px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin:0; color: #1e3a8a;">medGO Mumbai</h1>
            <p>Official Purchase Receipt</p>
          </div>
          <div class="details">
            <p><strong>Order ID:</strong> #${order._id}</p>
            <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Delivery Address:</strong> ${order.deliveryAddress}</p>
            <p><strong>Status:</strong> Delivered ✅</p>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Medicine Name</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${order.items?.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity || item.qty}</td>
                  <td>₹${item.price}</td>
                  <td>₹${(item.quantity || item.qty) * item.price}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total">Total Paid: ₹${order.totalAmount}</div>
          <div class="footer">
            <p>Thank you for choosing medGO Mumbai. This is a computer-generated receipt.</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(invoiceContent);
    printWindow.document.close();
    printWindow.onload = () => { printWindow.print(); };
  };

  // --- 3. RENDERING ---
  return (
    <div style={container}>
      <h2 style={title}>Your Orders</h2>
      <div style={orderList}>
        {orders && orders.length > 0 ? (
          orders.map((order) => (
            <div key={order._id} style={orderCard}>
              <div style={cardHeader}>
                <span style={dateText}>{new Date(order.createdAt).toLocaleDateString()}</span>
                <span style={statusBadge(order.status)}>{order.status}</span>
              </div>
              <div style={cardBody}>
                <p style={addressText}><MapPin size={14} /> {order.deliveryAddress}</p>
                <div style={itemSummary}>
                  {order.items?.map((item, i) => (
                    <span key={i} style={itemTag}>{item.name} x{item.quantity || item.qty}</span>
                  ))}
                </div>
              </div>
              <div style={cardFooter}>
                <b style={totalText}>₹{order.totalAmount}</b>
                {order.status === 'Delivered' ? (
                  <button onClick={() => handleDownloadInvoice(order)} style={downloadBtn}>
                    <FileText size={16} /> Receipt
                  </button>
                ) : (
                  <span style={pendingText}><Package size={16} /> Track Order</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div style={emptyContainer}>
            <Package size={40} color="#cbd5e1" />
            <p style={emptyText}>No orders found in your history.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- STYLES ---
const container = { padding: '40px 20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Inter, sans-serif' };
const title = { color: '#1e3a8a', marginBottom: '30px', fontWeight: '900', textAlign: 'center' };
const orderList = { display: 'flex', flexDirection: 'column', gap: '20px' };
const orderCard = { backgroundColor: 'white', padding: '20px', borderRadius: '18px', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' };
const cardHeader = { display: 'flex', justifyContent: 'space-between', marginBottom: '15px' };
const dateText = { fontSize: '14px', color: '#64748b', fontWeight: 'bold' };

// Fixed Missing Styles:
const cardBody = { marginBottom: '15px' }; 
const addressText = { fontSize: '13px', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' };
const itemSummary = { display: 'flex', flexWrap: 'wrap', gap: '8px' };
const itemTag = { backgroundColor: '#f8fafc', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', color: '#475569', border: '1px solid #f1f5f9' };
const cardFooter = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '15px' };
const totalText = { fontSize: '20px', color: '#1e3a8a', fontWeight: '900' };

const statusBadge = (s) => ({
  backgroundColor: s === 'Delivered' ? '#dcfce7' : '#eff6ff',
  color: s === 'Delivered' ? '#166534' : '#1e40af',
  padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold'
});

const downloadBtn = {
  display: 'flex', alignItems: 'center', gap: '8px',
  backgroundColor: '#2563eb', color: 'white', border: 'none',
  padding: '8px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px'
};

const pendingText = { display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '13px', fontWeight: 'bold' };
const emptyContainer = { textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '20px', border: '2px dashed #f1f5f9' };
const emptyText = { marginTop: '15px', color: '#94a3b8', fontWeight: 'bold' };

export default OrderHistory;