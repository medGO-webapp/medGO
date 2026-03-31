import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, PlusCircle, Trash2, List, IndianRupee, Warehouse } from 'lucide-react';

const Inventory = () => {
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', category: 'Tablets', stock: '', manufacturer: '', imageUrl: ''
  });
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE = "http://localhost:5000";
  const categories = ['Tablets', 'Children', 'Syrup', 'Capsule', 'Oil', 'Others'];

  // Fetch current inventory
  const fetchInventory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/products/all`);
      setInventory(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Fetch Error:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/api/products/add`, formData);
      alert("Medicine added to medGO inventory! ✅");
      setFormData({ name: '', description: '', price: '', category: 'Tablets', stock: '', manufacturer: '', imageUrl: '' });
      fetchInventory(); // Refresh the list
    } catch (err) {
      console.error("Add Error:", err.response?.data);
      alert("Error adding product. Check fields.");
    }
  };

  const deleteProduct = async (id) => {
    if (window.confirm("Remove this medicine from the catalog?")) {
      try {
        await axios.delete(`${API_BASE}/api/products/delete/${id}`);
        fetchInventory();
      } catch (err) {
        alert("Delete failed.");
      }
    }
  };

  return (
    <div style={containerStyle}>
      <div style={layoutGrid}>
        
        {/* LEFT: ADD FORM */}
        <div style={cardStyle}>
          <div style={header}>
            <PlusCircle color="#2563eb" size={28} />
            <h2 style={{ color: '#1e3a8a', margin: 0 }}>Add New Medicine</h2>
          </div>

          <form onSubmit={handleSubmit} style={formStyle}>
            <input type="text" placeholder="Medicine Name (e.g. Dolo 650)" style={inputStyle} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            <textarea placeholder="Description & Usage" style={{...inputStyle, height: '80px', resize: 'none'}} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required />
            
            <div style={row}>
              <div style={inputGroup}>
                <label style={labelStyle}>Price (₹)</label>
                <input type="number" style={inputStyle} value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
              </div>
              <div style={inputGroup}>
                <label style={labelStyle}>Stock Qty</label>
                <input type="number" style={inputStyle} value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} required />
              </div>
            </div>

            <div style={inputGroup}>
                <label style={labelStyle}>Category</label>
                <select style={inputStyle} value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>

            <input type="text" placeholder="Manufacturer (e.g. Cipla, GSK)" style={inputStyle} value={formData.manufacturer} onChange={(e) => setFormData({...formData, manufacturer: e.target.value})} />
            <input type="text" placeholder="Image URL (Link to medicine photo)" style={inputStyle} value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} />
            
            <button type="submit" style={btnStyle}><Package size={18}/> Update Catalog</button>
          </form>
        </div>

        {/* RIGHT: INVENTORY LIST */}
        <div style={listCardStyle}>
          <div style={header}>
            <Warehouse color="#2563eb" size={28} />
            <h2 style={{ color: '#1e3a8a', margin: 0 }}>Current Stock</h2>
          </div>
          
          <div style={tableWrapper}>
            {loading ? <p>Loading Mumbai Hub...</p> : (
              <table style={tableStyle}>
                <thead>
                  <tr style={thRow}>
                    <th style={th}>Medicine</th>
                    <th style={th}>Stock</th>
                    <th style={th}>Price</th>
                    <th style={th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map(item => (
                    <tr key={item._id} style={tr}>
                      <td style={td}>
                        <div style={{fontWeight: 'bold'}}>{item.name}</div>
                        <div style={{fontSize: '10px', color: '#94a3b8'}}>{item.category}</div>
                      </td>
                      <td style={td}>
                        <span style={item.stock < 10 ? lowStockBadge : okStockBadge}>
                          {item.stock}
                        </span>
                      </td>
                      <td style={td}>₹{item.price}</td>
                      <td style={td}>
                        <button onClick={() => deleteProduct(item._id)} style={delBtn}>
                          <Trash2 size={16}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

// --- REFINED STYLES ---
const containerStyle = { padding: '40px 20px', backgroundColor: '#f9fafb', minHeight: '100vh', fontFamily: 'Inter, sans-serif' };
const layoutGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px', maxWidth: '1200px', margin: '0 auto' };
const cardStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', height: 'fit-content' };
const listCardStyle = { ...cardStyle, overflow: 'hidden' };
const header = { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' };
const formStyle = { display: 'flex', flexDirection: 'column', gap: '15px' };
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '5px', flex: 1 };
const labelStyle = { fontSize: '12px', fontWeight: 'bold', color: '#64748b' };
const inputStyle = { 
  padding: '12px', 
  borderRadius: '12px', 
  border: '1px solid #e2e8f0', 
  outline: 'none', 
  fontSize: '14px', 
  backgroundColor: '#ffffff', // Forced white background
  color: '#1e293b',           // Forced dark slate text color
  width: '100%',
  boxSizing: 'border-box'
};
const row = { display: 'flex', gap: '15px' };
const btnStyle = { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '16px', borderRadius: '14px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '10px' };

const tableWrapper = { maxHeight: '500px', overflowY: 'auto' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '13px' };
const thRow = { backgroundColor: '#f8fafc', textAlign: 'left' };
const th = { padding: '12px', color: '#475569', fontWeight: 'bold', borderBottom: '1px solid #f1f5f9' };
const td = { padding: '12px', borderBottom: '1px solid #f1f5f9' };
const tr = { transition: '0.2s' };
const delBtn = { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' };
const lowStockBadge = { color: '#ef4444', backgroundColor: '#fef2f2', padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold' };
const okStockBadge = { color: '#059669', backgroundColor: '#f0fdf4', padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold' };

export default Inventory;