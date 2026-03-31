import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck, LogOut, Phone, User as UserIcon, ArrowLeft } from 'lucide-react';

const Profile = ({ setUser, setCart }) => {
  const navigate = useNavigate();
  
  // 1. REHYDRATE USER DATA WITH FALLBACKS
  const storedUser = localStorage.getItem('userInfo');
  const user = storedUser ? JSON.parse(storedUser) : { name: "Guest User", email: "N/A", role: "customer" };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    localStorage.removeItem('cartItems');
    if (setCart) setCart([]);
    if (setUser) setUser(null);
    navigate('/login');
  };

  // Dynamic Banner Colors based on role
  const bannerColor = user.role === 'admin' ? '#4338ca' : user.role === 'delivery' ? '#059669' : '#1e3a8a';

  return (
    <div style={container}>
      <div style={profileCard}>
        {/* HEADER & BANNER */}
        <div style={{ ...banner, backgroundColor: bannerColor }}>
          <button onClick={() => navigate(-1)} style={backBtn}>
            <ArrowLeft size={18} color="white" />
          </button>
        </div>

        <div style={avatarSection}>
          <div style={largeAvatar}>
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <h2 style={userName}>{user.name}</h2>
          <div style={roleContainer}>
            <span style={roleBadge}>{user.role.toUpperCase()}</span>
          </div>
        </div>

        {/* INFO GRID */}
        <div style={infoGrid}>
          <div style={infoItem}>
            <div style={iconCircle}><Mail size={18} color="#2563eb" /></div>
            <div style={textGroup}>
              <p style={label}>Email Address</p>
              <p style={val}>{user.email}</p>
            </div>
          </div>

          <div style={infoItem}>
            <div style={iconCircle}><Phone size={18} color="#2563eb" /></div>
            <div style={textGroup}>
              <p style={label}>Contact Number</p>
              <p style={val}>{user.phone || "Not Provided"}</p>
            </div>
          </div>

          <div style={infoItem}>
            <div style={iconCircle}><MapPin size={18} color="#ef4444" /></div>
            <div style={textGroup}>
              <p style={label}>Registered Address</p>
              <p style={val}>{user.address || "Mumbai, Maharashtra"}</p>
            </div>
          </div>

          <div style={infoItem}>
            <div style={iconCircle}><ShieldCheck size={18} color="#10b981" /></div>
            <div style={textGroup}>
              <p style={label}>Security</p>
              <p style={val}>Verified medGO Profile</p>
            </div>
          </div>
        </div>

        <hr style={divider} />

        {/* ACTIONS */}
        <div style={actionSection}>
          <button onClick={() => alert("Settings coming soon!")} style={editBtn}>
            Update Profile
          </button>
          <button onClick={handleLogout} style={logoutBtn}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>
      <p style={footerText}>Member since {new Date().getFullYear()}</p>
    </div>
  );
};

// --- REFINED STYLES ---
const container = { padding: '40px 20px', backgroundColor: '#f9fafb', minHeight: '90vh', fontFamily: 'Inter, sans-serif' };
const profileCard = { maxWidth: '480px', margin: '0 auto', backgroundColor: 'white', borderRadius: '32px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9' };
const banner = { height: '120px', position: 'relative', display: 'flex', alignItems: 'flex-start', padding: '20px' };
const backBtn = { background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '10px', padding: '8px', cursor: 'pointer' };
const avatarSection = { textAlign: 'center', marginTop: '-50px', marginBottom: '30px' };
const largeAvatar = { width: '100px', height: '100px', borderRadius: '30px', backgroundColor: '#2563eb', color: 'white', fontSize: '36px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', border: '6px solid white', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' };
const userName = { margin: '15px 0 5px 0', color: '#1e3a8a', fontSize: '22px', fontWeight: '800' };
const roleContainer = { display: 'flex', justifyContent: 'center', gap: '5px' };
const roleBadge = { fontSize: '10px', fontWeight: '900', color: '#2563eb', backgroundColor: '#eff6ff', padding: '5px 12px', borderRadius: '10px', letterSpacing: '1px' };
const infoGrid = { padding: '0 30px', display: 'flex', flexDirection: 'column', gap: '22px' };
const infoItem = { display: 'flex', alignItems: 'center', gap: '15px' };
const iconCircle = { width: '40px', height: '40px', backgroundColor: '#f8fafc', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const textGroup = { textAlign: 'left' };
const label = { fontSize: '10px', color: '#94a3b8', margin: 0, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' };
const val = { fontSize: '14px', color: '#1e3a8a', margin: '2px 0 0 0', fontWeight: '600' };
const divider = { border: 'none', borderTop: '1px solid #f1f5f9', margin: '30px 30px 10px 30px' };
const actionSection = { padding: '20px 30px 40px 30px', display: 'flex', flexDirection: 'column', gap: '12px' };
const editBtn = { padding: '14px', borderRadius: '14px', border: 'none', backgroundColor: '#f1f5f9', color: '#475569', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' };
const logoutBtn = { padding: '14px', borderRadius: '14px', border: 'none', backgroundColor: '#fef2f2', color: '#ef4444', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' };
const footerText = { textAlign: 'center', color: '#cbd5e1', fontSize: '12px', marginTop: '20px', fontWeight: 'bold' };

export default Profile;