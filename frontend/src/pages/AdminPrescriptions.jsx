import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, X, Eye, User, ShieldAlert, Loader2 } from 'lucide-react';

const AdminPrescriptions = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_BASE = "http://localhost:5000";

  const fetchPrescriptions = async () => {
    try {
      // Fixed endpoint to match backend: /api/uploads/
      const res = await axios.get(`${API_BASE}/api/uploads/admin/prescriptions`);
      setList(res.data);
      setLoading(false);
    } catch (err) { 
      console.error("Fetch Error:", err); 
      setLoading(false); 
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      // Logic: Update the prescription status in the DB
      await axios.put(`${API_BASE}/api/uploads/admin/prescriptions/${id}`, { status });
      
      // Feedback for the Admin
      const emoji = status === 'Approved' ? '✅' : '❌';
      alert(`Prescription ${status} ${emoji}`);
      
      fetchPrescriptions(); 
    } catch (err) { 
      alert("Update failed. Please check your connection."); 
    }
  };

  if (loading) return (
    <div style={center}>
      <Loader2 size={40} className="animate-spin" color="#2563eb" />
      <p style={{ marginTop: '10px', color: '#64748b' }}>Loading Mumbai Database...</p>
    </div>
  );

  return (
    <div style={container}>
      <header style={header}>
        <h1 style={title}>Prescription Verification</h1>
        <p style={sub}>Pharmacist Review Panel • medGO Mumbai</p>
      </header>

      <div style={grid}>
        {list.length > 0 ? list.map((item) => {
          // Normalize the URL for the image
          const fullImgUrl = item.imageUrl.startsWith('http') 
            ? item.imageUrl 
            : `${API_BASE}${item.imageUrl}`;

          return (
            <div key={item._id} style={card}>
              <div style={statusRow}>
                <span style={statusBadge(item.status)}>{item.status}</span>
                <span style={dateText}>{new Date(item.createdAt).toLocaleDateString('en-IN')}</span>
              </div>

              <div style={imgWrapper}>
                <img 
                  src={fullImgUrl} 
                  alt="Doctor Prescription" 
                  style={prescImg} 
                  onError={(e) => e.target.src = "https://via.placeholder.com/300x200?text=Image+Not+Found"}
                />
                <a href={fullImgUrl} target="_blank" rel="noreferrer" style={viewBtn}>
                  <Eye size={16}/> View Full
                </a>
              </div>

              <div style={userInfo}>
                <p style={userName}><User size={14}/> {item.user?.name || "Patient Unknown"}</p>
                <p style={userContact}>{item.user?.phone || "No contact provided"}</p>
                {item.notes && (
                  <div style={userNote}>
                    <p style={{ margin: 0 }}><b>Note:</b> {item.notes}</p>
                  </div>
                )}
              </div>

              {item.status === 'Pending' ? (
                <div style={actionRow}>
                  <button onClick={() => updateStatus(item._id, 'Approved')} style={approveBtn}>
                    <Check size={18}/> Approve
                  </button>
                  <button onClick={() => updateStatus(item._id, 'Rejected')} style={rejectBtn}>
                    <X size={18}/> Reject
                  </button>
                </div>
              ) : (
                <p style={finalizedText}>Verification {item.status}</p>
              )}
            </div>
          );
        }) : (
          <div style={emptyBox}>
            <ShieldAlert size={48} color="#cbd5e1" />
            <p style={{ marginTop: '15px' }}>All caught up! No pending prescriptions.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- STYLES (Added/Refined) ---
const finalizedText = { textAlign: 'center', fontSize: '13px', fontWeight: 'bold', color: '#94a3b8', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '10px' };

// ... (Rest of your styles from the previous block are great)

const container = { padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Inter, sans-serif' };
const header = { marginBottom: '40px' };
const title = { color: '#1e3a8a', fontSize: '28px', fontWeight: '900', margin: 0 };
const sub = { color: '#64748b', marginTop: '5px' };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' };
const card = { backgroundColor: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' };
const statusRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' };
const statusBadge = (s) => ({
  fontSize: '11px', fontWeight: 'bold', padding: '5px 12px', borderRadius: '10px',
  backgroundColor: s === 'Approved' ? '#ecfdf5' : s === 'Rejected' ? '#fef2f2' : '#eff6ff',
  color: s === 'Approved' ? '#059669' : s === 'Rejected' ? '#ef4444' : '#2563eb'
});
const dateText = { fontSize: '12px', color: '#94a3b8' };
const imgWrapper = { position: 'relative', marginBottom: '15px', overflow: 'hidden', borderRadius: '15px' };
const prescImg = { width: '100%', height: '220px', objectFit: 'cover', transition: '0.3s' };
const viewBtn = { position: 'absolute', bottom: '10px', right: '10px', backgroundColor: 'rgba(255,255,255,0.95)', padding: '8px 14px', borderRadius: '10px', textDecoration: 'none', color: '#1e3a8a', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };
const userInfo = { marginBottom: '20px' };
const userName = { margin: 0, color: '#1e3a8a', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' };
const userContact = { margin: '2px 0 10px 0', fontSize: '13px', color: '#64748b' };
const userNote = { fontSize: '12px', color: '#475569', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '12px', border: '1px solid #f1f5f9' };
const actionRow = { display: 'flex', gap: '10px' };
const approveBtn = { flex: 1, backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' };
const rejectBtn = { flex: 1, backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' };
const emptyBox = { gridColumn: '1/-1', textAlign: 'center', padding: '100px', color: '#cbd5e1', display: 'flex', flexDirection: 'column', alignItems: 'center' };
const center = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh' };

export default AdminPrescriptions;