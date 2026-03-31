import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle, Camera, X, Loader2 } from 'lucide-react';

const Prescription = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const API_BASE = "http://localhost:5000";
  const user = JSON.parse(localStorage.getItem('userInfo'));

  // Handle image preview
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!user?._id) return alert("Please login to upload prescriptions.");
    if (!file) return alert("Please select an image first!");

    const formData = new FormData();
    formData.append('image', file);
    formData.append('userId', user._id);
    formData.append('notes', notes);

    setUploading(true);
    try {
      // Fixed URL to match backend /api/uploads/
      await axios.post(`${API_BASE}/api/uploads/prescription`, formData);
      alert("Prescription sent to medGO pharmacists! ✅ We will notify you once reviewed.");
      setFile(null);
      setNotes('');
      navigate('/orders'); // Redirect to history to see the status
    } catch (err) {
      console.error("Upload Error:", err);
      alert("Upload failed. Please ensure the image is under 5MB.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={container}>
      <div style={card}>
        <div style={iconBox}><FileText size={32} color="#2563eb"/></div>
        <h2 style={title}>Upload Prescription</h2>
        <p style={sub}>Our Mumbai pharmacists will review your Rx and prepare your order.</p>

        <form onSubmit={handleUpload} style={form}>
          <div style={dropZone}>
            {!preview ? (
              <>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => setFile(e.target.files[0])} 
                  style={fileInput} 
                />
                <Camera size={40} color="#cbd5e1" />
                <p style={{margin: '10px 0', color: '#64748b', fontSize: '14px'}}>
                  Tap to capture or upload photo
                </p>
              </>
            ) : (
              <div style={previewWrapper}>
                <img src={preview} alt="Preview" style={previewImg} />
                <button onClick={() => setFile(null)} style={removeBtn}><X size={16}/></button>
              </div>
            )}
          </div>

          <div style={inputGroup}>
            <label style={labelStyle}>Special Instructions (Optional)</label>
            <textarea 
              placeholder="e.g. Please send Generic version if available..." 
              style={textArea}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button type="submit" style={uploading ? btnDisabled : btn} disabled={uploading}>
            {uploading ? (
              <><Loader2 size={18} className="animate-spin"/> Processing...</>
            ) : (
              <><Upload size={18}/> Submit to Pharmacist</>
            )}
          </button>
        </form>

        <div style={infoBox}>
          <CheckCircle size={14} color="#059669" />
          <span>Valid prescriptions are mandatory for scheduled medicines.</span>
        </div>
      </div>
    </div>
  );
};

// --- STYLES (Refined) ---
const container = { padding: '40px 20px', backgroundColor: '#f9fafb', minHeight: '90vh', fontFamily: 'Inter, sans-serif' };
const card = { maxWidth: '450px', margin: '0 auto', backgroundColor: 'white', padding: '40px', borderRadius: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.04)', textAlign: 'center', border: '1px solid #f1f5f9' };
const iconBox = { width: '64px', height: '64px', backgroundColor: '#eff6ff', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' };
const title = { color: '#1e3a8a', margin: 0, fontWeight: '900', fontSize: '24px' };
const sub = { color: '#64748b', fontSize: '14px', marginBottom: '30px', lineHeight: '1.5' };
const form = { display: 'flex', flexDirection: 'column', gap: '20px' };
const dropZone = { border: '2px dashed #e2e8f0', borderRadius: '24px', padding: '30px', position: 'relative', minHeight: '180px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' };
const fileInput = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 };
const previewWrapper = { position: 'relative', width: '100%' };
const previewImg = { width: '100%', maxHeight: '200px', objectFit: 'contain', borderRadius: '15px' };
const removeBtn = { position: 'absolute', top: '-10px', right: '-10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 };
const inputGroup = { textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '8px' };
const labelStyle = { fontSize: '12px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' };
const textArea = { padding: '15px', borderRadius: '15px', border: '1px solid #e2e8f0', outline: 'none', height: '100px', fontSize: '14px', backgroundColor: '#fcfcfc', resize: 'none' };
const btn = { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '18px', borderRadius: '16px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', fontSize: '16px', transition: '0.2s' };
const btnDisabled = { ...btn, backgroundColor: '#94a3b8', cursor: 'not-allowed' };
const infoBox = { marginTop: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' };

export default Prescription;