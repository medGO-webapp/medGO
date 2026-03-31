import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; 
import { Trash2, Plus, Minus, Info, Banknote, ShieldCheck, ArrowRight, MapPin, Upload, FileCheck, X, Loader2 } from 'lucide-react';

const Cart = ({ cart, setCart }) => {
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [prescriptionPath, setPrescriptionPath] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // --- UPDATED DISCOUNT & DELIVERY LOGIC ---
  const rawSubtotal = cart.reduce((acc, item) => acc + item.price * (item.qty || 1), 0);

  // Apply 20% Discount
  const discountAmount = rawSubtotal * 0.20;
  const subtotalAfterDiscount = rawSubtotal - discountAmount;

  // Flat Delivery Fee
  const deliveryFee = 40; 

  const total = subtotalAfterDiscount + deliveryFee;

  const API_BASE = "http://localhost:5000";

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      return alert("Please upload an image file (JPG/PNG).");
    }

    const formData = new FormData();
    formData.append('prescription', file);
    setIsUploading(true);

    try {
      const res = await axios.post(`${API_BASE}/api/orders/upload-prescription`, formData);
      setPrescriptionPath(res.data.filePath); 
    } catch (err) {
      console.error("Upload Error:", err);
      alert("Upload failed. Ensure the server is running and the file is under 5MB.");
    } finally {
      setIsUploading(false);
    }
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(item => 
      item._id === id ? { ...item, qty: Math.max(1, (item.qty || 1) + delta) } : item
    ));
  };

  const removeItem = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return alert("Your cart is empty!");
    if (!address.trim()) return alert("Please enter a valid Mumbai delivery address.");

    const rawData = localStorage.getItem('userInfo');
    if (!rawData) {
      alert("Please login to complete your order.");
      return navigate('/login');
    }

    const userInfo = JSON.parse(rawData);
    
    const formattedItems = cart.map(item => ({
      productId: item._id,
      name: item.name,
      quantity: item.qty || 1,
      price: item.price
    }));

    const orderData = {
      userId: userInfo._id, 
      items: formattedItems,
      totalAmount: total,
      deliveryAddress: address,
      prescriptionImage: prescriptionPath || null,
      locationType: "Manual"
    };

    try {
      const res = await axios.post(`${API_BASE}/api/orders/checkout`, orderData);
      alert("Order Placed! Redirecting to tracking... 🛵");
      setCart([]); 
      localStorage.removeItem('cartItems'); 
      navigate(`/order-tracking/${res.data.order._id}`); 
    } catch (err) {
      console.error("Checkout Error:", err.response?.data);
      alert(err.response?.data?.error || "Checkout failed. Please try again.");
    }
  };

  if (cart.length === 0) {
    return (
      <div style={emptyContainer}>
        <img src="https://cdn-icons-png.flaticon.com/512/11329/11329060.png" style={{width:'150px'}} alt="Empty Cart" />
        <h2 style={{color:'#1e3a8a', marginTop: '20px'}}>Your cart is empty</h2>
        <p style={{color: '#64748b', marginBottom: '20px'}}>Add some medicines to get started.</p>
        <button onClick={() => navigate('/')} style={shopBtn}>Browse Medicines</button>
      </div>
    );
  }

  return (
    <div style={container}>
      <h1 style={title}>Review Your Order</h1>

      <div style={layout}>
        {/* LEFT SIDE: ITEMS SECTION */}
        <div style={itemsSection}>
          {cart.map((item) => (
            <div key={item._id} style={cartCard}>
              <img src={item.imageUrl} alt={item.name} style={itemImg} onError={(e) => e.target.src="/logo.png"} />
              <div style={itemInfo}>
                <h3 style={itemName}>{item.name}</h3>
                <p style={itemCat}>{item.category} • {item.manufacturer}</p>
                <div style={substituteBox}>
                  <Info size={14} color="#059669" />
                  <span style={subText}>Generic substitute available</span>
                  <button style={applySubBtn}>View</button>
                </div>
              </div>
              <div style={qtySection}>
                <button onClick={() => updateQty(item._id, -1)} style={qtyBtn}><Minus size={14}/></button>
                <span style={qtyText}>{item.qty || 1}</span>
                <button onClick={() => updateQty(item._id, 1)} style={qtyBtn}><Plus size={14}/></button>
              </div>
              <div style={priceSection}>
                <p style={priceText}>₹{item.price * (item.qty || 1)}</p>
                <button onClick={() => removeItem(item._id)} style={removeBtn}><Trash2 size={16}/></button>
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT SIDE: SUMMARY CARD */}
        <div style={summaryCard}>
          <h3 style={summaryTitle}>Checkout</h3>
          
          <div style={addressBox}>
            <label style={label}><MapPin size={14} /> Delivery Address</label>
            <textarea 
              placeholder="e.g. A-402, Sunshine Apts, Juhu, Mumbai - 400049"
              style={textArea}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div style={uploadBox}>
            <label style={label}><ShieldCheck size={14} /> Doctor's Prescription</label>
            <div style={{...uploadContainer, borderColor: prescriptionPath ? '#059669' : '#e2e8f0'}}>
              {!prescriptionPath ? (
                <label style={uploadInner}>
                  {isUploading ? <Loader2 size={24} className="animate-spin" color="#2563eb" /> : <Upload size={24} color="#2563eb" />}
                  <span style={uploadText}>{isUploading ? "Processing..." : "Upload Rx"}</span>
                  <input type="file" onChange={handleFileChange} style={{display:'none'}} accept="image/*" disabled={isUploading} />
                </label>
              ) : (
                <div style={successUpload}>
                  <div style={{display:'flex', alignItems:'center', gap: '10px'}}>
                    <FileCheck size={20} color="#059669" />
                    <span style={successText}>Rx Uploaded</span>
                  </div>
                  <X size={18} color="#ef4444" style={{cursor:'pointer'}} onClick={() => setPrescriptionPath('')} />
                </div>
              )}
            </div>
          </div>

          {/* BILLING SECTION WITH 20% DISCOUNT */}
          <div style={billRow}><span>Items Subtotal</span><span>₹{rawSubtotal}</span></div>
          <div style={{...billRow, color: '#059669', fontWeight: 'bold'}}>
            <span>20% Discount</span>
            <span>-₹{discountAmount.toFixed(0)}</span>
          </div>
          <div style={billRow}>
            <span>Delivery Charges</span>
            <span>₹{deliveryFee}</span>
          </div>
          
          <hr style={divider} />
          <div style={totalRow}><span>Total</span><span>₹{total.toFixed(0)}</span></div>

          <div style={paymentMethodCard}>
            <div style={paymentHeader}>
              <Banknote size={20} color="#059669" />
              <div>
                <p style={paymentTitle}>Cash on Delivery</p>
                <p style={paymentSub}>Mumbai-wide Doorstep Service</p>
              </div>
            </div>
          </div>

          <button onClick={handlePlaceOrder} style={checkoutBtn} disabled={isUploading}>
            {isUploading ? "Processing..." : "Confirm Order"} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- UPDATED RESPONSIVE STYLES ---
const container = { 
  padding: 'clamp(15px, 3vw, 40px)', 
  maxWidth: '1200px', 
  margin: '0 auto', 
  fontFamily: 'Inter, sans-serif' 
};

const title = { fontSize: '28px', fontWeight: '900', color: '#1e3a8a', marginBottom: '30px' };

const layout = { 
  display: 'flex', 
  flexDirection: 'row', 
  flexWrap: 'wrap', 
  gap: '30px', 
  alignItems: 'start' 
};

const itemsSection = { 
  flex: '1 1 500px', 
  display: 'flex', 
  flexDirection: 'column', 
  gap: '15px' 
};

const cartCard = { 
  display: 'flex', 
  flexDirection: 'row', 
  flexWrap: 'wrap', 
  alignItems: 'center', 
  gap: '15px', 
  padding: '20px', 
  backgroundColor: 'white', 
  borderRadius: '24px', 
  border: '1px solid #f1f5f9' 
};

const itemImg = { 
  width: 'clamp(60px, 10vw, 80px)', 
  height: 'auto', 
  objectFit: 'contain' 
};

const itemInfo = { flex: 1, minWidth: '150px' };
const itemName = { margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#1e3a8a' };
const itemCat = { fontSize: '12px', color: '#94a3b8', margin: '5px 0' };
const substituteBox = { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' };
const subText = { fontSize: '11px', color: '#059669', fontWeight: '600' };
const applySubBtn = { border: 'none', background: 'none', color: '#2563eb', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' };
const qtySection = { display: 'flex', alignItems: 'center', gap: '15px', backgroundColor: '#f8fafc', padding: '8px 15px', borderRadius: '12px' };
const qtyBtn = { border: 'none', background: 'none', cursor: 'pointer', color: '#1e3a8a' };
const qtyText = { fontWeight: 'bold', minWidth: '20px', textAlign: 'center' };
const priceSection = { textAlign: 'right', minWidth: '100px' };
const priceText = { fontSize: '18px', fontWeight: '900', color: '#1e3a8a', margin: 0 };
const removeBtn = { border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', marginTop: '10px' };

const summaryCard = { 
  flex: '1 1 350px', 
  backgroundColor: 'white', 
  padding: '30px', 
  borderRadius: '30px', 
  boxShadow: '0 10px 30px rgba(0,0,0,0.05)', 
  position: 'sticky', 
  top: '20px',
  boxSizing: 'border-box' 
};

const summaryTitle = { fontSize: '20px', fontWeight: '800', color: '#1e3a8a', marginBottom: '25px' };
const addressBox = { marginBottom: '20px' };
const label = { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 'bold', color: '#475569', marginBottom: '10px' };

const textArea = { 
  width: '100%', 
  padding: '15px', 
  borderRadius: '15px', 
  border: '1px solid #e2e8f0', 
  backgroundColor: '#f8fafc', 
  color: '#1e293b', 
  fontSize: '13px', 
  outline: 'none', 
  resize: 'none', 
  height: '80px', 
  boxSizing: 'border-box' 
};

const uploadBox = { marginBottom: '25px' };
const uploadContainer = { border: '2px dashed #e2e8f0', borderRadius: '15px', padding: '20px', textAlign: 'center' };
const uploadInner = { cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' };
const uploadText = { fontSize: '13px', fontWeight: 'bold', color: '#2563eb' };
const successUpload = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const successText = { fontSize: '13px', fontWeight: 'bold', color: '#059669' };

const billRow = { display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#64748b', marginBottom: '12px' };
const divider = { border: 'none', borderTop: '1px solid #f1f5f9', margin: '15px 0' };
const totalRow = { display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: '900', color: '#1e3a8a', marginBottom: '25px' };

const paymentMethodCard = { backgroundColor: '#f0fdf4', padding: '15px', borderRadius: '15px', border: '1px solid #bbf7d0', marginBottom: '25px' };
const paymentHeader = { display: 'flex', gap: '15px', alignItems: 'center' };
const paymentTitle = { margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#166534' };
const paymentSub = { margin: 0, fontSize: '11px', color: '#15803d' };

const checkoutBtn = { width: '100%', backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '20px', borderRadius: '18px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' };

const emptyContainer = { textAlign: 'center', padding: '100px 20px' };
const shopBtn = { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '15px 30px', borderRadius: '15px', fontWeight: 'bold', cursor: 'pointer' };

export default Cart;