import React from 'react';
import { X, Download, Printer } from 'lucide-react';
import { generateReceipt } from '../utils/generateReceipt';

const BillModal = ({ order, onClose }) => {
  if (!order) return null;

  // Print function that targets only the invoice
  const handlePrint = () => {
    const printContent = document.getElementById('bill-preview');
    const WindowPrt = window.open('', '', 'left=0,top=0,width=800,height=900,toolbar=0,scrollbars=0,status=0');
    WindowPrt.document.write(`
      <html>
        <head>
          <title>medGO Invoice - ${order._id}</title>
          <style>
            body { font-family: sans-serif; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border-bottom: 1px solid #eee; padding: 10px; text-align: left; }
            .header { display: flex; justify-content: space-between; }
            .total { text-align: right; font-weight: bold; font-size: 1.2em; margin-top: 20px; }
          </style>
        </head>
        <body>${printContent.innerHTML}</body>
      </html>
    `);
    WindowPrt.document.close();
    WindowPrt.focus();
    WindowPrt.print();
    WindowPrt.close();
  };

  return (
    <div style={modalOverlay} onClick={onClose}>
      {/* StopPropagation prevents closing when clicking inside the white area */}
      <div style={modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={modalHeader}>
          <h2 style={{ margin: 0, color: '#1e3a8a', fontSize: '20px' }}>Invoice Preview</h2>
          <button onClick={onClose} style={closeBtn}><X size={20} /></button>
        </div>

        <div id="bill-preview" style={previewArea}>
          <div style={billHeader}>
            <div>
              <h3 style={{ color: '#2563eb', margin: '0 0 5px 0' }}>medGO Pharmacy</h3>
              <p style={billSub}>GSTIN: 27AAAAA0000A1Z5</p>
              <p style={billSub}>Borivali West, Mumbai - 400103</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={billSub}><b>ID:</b> #{order._id.slice(-6).toUpperCase()}</p>
              <p style={billSub}><b>Date:</b> {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
            </div>
          </div>

          <hr style={divider} />

          <div style={clientInfo}>
            <p style={billSub}><b>Customer:</b> {order.user?.name || 'Customer'}</p>
            <p style={billSub}><b>Address:</b> {order.deliveryAddress}</p>
          </div>

          <table style={billTable}>
            <thead>
              <tr style={tableHeader}>
                <th style={th}>Medicine</th>
                <th style={th}>Qty</th>
                <th style={th}>Price</th>
                <th style={th}>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i} style={tableRow}>
                  <td style={td}>{item.name}</td>
                  {/* Ensuring we use 'qty' as per your Cart state */}
                  <td style={td}>{item.qty || item.quantity}</td>
                  <td style={td}>₹{item.price}</td>
                  <td style={td}>₹{(item.qty || item.quantity) * item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={totalSection}>
            <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e3a8a' }}>
              Total Amount: ₹{order.totalAmount}
            </p>
            <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '5px' }}>Inclusive of all taxes</p>
          </div>
        </div>

        <div style={modalActions}>
          <button onClick={handlePrint} style={printBtn}>
            <Printer size={16} /> Print
          </button>
          <button onClick={() => generateReceipt(order)} style={downloadBtn}>
            <Download size={16} /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
};

// ... (Styles from your previous block are correct)
const modalOverlay = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 };
const modalContent = { backgroundColor: 'white', padding: '30px', borderRadius: '24px', width: '500px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' };
const modalHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const closeBtn = { background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' };
const previewArea = { border: '1px solid #f1f5f9', padding: '20px', borderRadius: '16px', backgroundColor: '#fff' };
const billHeader = { display: 'flex', justifyContent: 'space-between', marginBottom: '15px' };
const billSub = { margin: '2px 0', fontSize: '12px', color: '#64748b' };
const divider = { border: '0', borderTop: '1px solid #f1f5f9', margin: '15px 0' };
const clientInfo = { marginBottom: '20px' };
const billTable = { width: '100%', borderCollapse: 'collapse', fontSize: '13px' };
const tableHeader = { backgroundColor: '#f8fafc', textAlign: 'left' };
const th = { padding: '10px', color: '#475569', fontWeight: '600' };
const td = { padding: '10px', borderBottom: '1px solid #f1f5f9' };
const tableRow = { color: '#1e293b' };
const totalSection = { textAlign: 'right', marginTop: '20px' };
const modalActions = { display: 'flex', gap: '10px', marginTop: '25px' };
const actionBtn = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', borderRadius: '12px', border: 'none', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' };
const printBtn = { ...actionBtn, backgroundColor: '#f1f5f9', color: '#475569' };
const downloadBtn = { ...actionBtn, backgroundColor: '#2563eb', color: 'white' };

export default BillModal;