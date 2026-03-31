import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Phone, ShieldCheck, Truck, ChevronRight, Loader2 } from 'lucide-react';

const Register = ({ setUser }) => {
  const [formData, setFormData] = useState({ 
    name: '', email: '', password: '', role: 'customer', phone: '', vehicleType: 'Bike' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const API_BASE = "http://localhost:5000";

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.phone.length < 10) return alert("Please enter a valid 10-digit phone number.");

    setIsSubmitting(true);
    try {
      const payload = { ...formData };
      if (formData.role !== 'delivery') delete payload.vehicleType;

      const res = await axios.post(`${API_BASE}/api/auth/register`, payload);
      const newUser = res.data.user;

      localStorage.setItem('userInfo', JSON.stringify(newUser));
      localStorage.setItem('token', res.data.token);
      setUser(newUser);
      
      alert(`Welcome to medGO, ${newUser.name.split(' ')[0]}! 🎉`);
      
      if (newUser.role === 'admin') navigate('/admin');
      else if (newUser.role === 'delivery') navigate('/delivery');
      else navigate('/'); 

    } catch (err) {
      alert(err.response?.data?.error || "Registration failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div style={splitLayout}>
      {/* LEFT PANEL: RESTORED IMAGE, LOGO & FIXED GAP */}
      <div style={leftPanel}>
        <div style={overlay}>
          <div style={logoWrapper}>
             <img src="/logo.png" alt="medGO" style={logoStyle} />
             <span style={logoText}>med<span style={{color:'#60a5fa'}}>GO</span></span>
          </div>
          <h1 style={heroText}>Join the <br/> Healthcare <br/> <span style={{color:'#60a5fa'}}>Revolution.</span></h1>
          <p style={subHero}>Mumbai's fastest medicine delivery network. Choose your role and join thousands of verified users.</p>
          
          <div style={featureList}>
            <div style={fItem}><ShieldCheck size={18} color="#60a5fa"/> 100% Genuine Medicine Guarantee</div>
            <div style={fItem}><Truck size={18} color="#60a5fa"/> Rapid Mumbai-wide Delivery</div>
          </div>
        </div>
        {/* MODEL IMAGE STRETCHED TO EDGES */}
        <img src="/model.png" alt="Health Professional" style={sideImg} />
        <div style={bgOverlayGradient}></div>
      </div>

      {/* RIGHT PANEL: FIXED INVISIBLE TEXT */}
      <div style={rightPanel}>
        <div style={formContainer}>
          <h2 style={formTitle}>Create Account</h2>
          <p style={formSub}>Select your portal to begin</p>

          <div style={tabGroup}>
            {['customer', 'delivery', 'admin'].map((r) => (
              <button 
                key={r}
                type="button"
                onClick={() => setFormData({...formData, role: r})}
                style={formData.role === r ? activeTab : tab}
              >
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleRegister} style={mainForm}>
            <div style={inputBox}>
              <User size={18} style={icon} />
              <input name="name" type="text" placeholder="Full Name" style={input} onChange={handleChange} required />
            </div>
            
            <div style={inputBox}>
              <Mail size={18} style={icon} />
              <input name="email" type="email" placeholder="Email Address" style={input} onChange={handleChange} required />
            </div>

            <div style={inputBox}>
              <Phone size={18} style={icon} />
              <input name="phone" type="text" placeholder="Phone (Mumbai local)" style={input} onChange={handleChange} required />
            </div>

            <div style={inputBox}>
              <Lock size={18} style={icon} />
              <input name="password" type="password" placeholder="Create Password" style={input} onChange={handleChange} required />
            </div>

            {formData.role === 'delivery' && (
              <div style={inputBox}>
                <Truck size={18} style={icon} />
                <select name="vehicleType" style={input} onChange={handleChange}>
                  <option value="Bike">Bike Delivery</option>
                  <option value="Scooter">Scooter Delivery</option>
                </select>
              </div>
            )}

            <button type="submit" style={primaryBtn} disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>Register as {formData.role} <ChevronRight size={18} /></>
              )}
            </button>
          </form>

          <p style={footerLink}>Already a member? <Link to="/login" style={blueLink}>Login here</Link></p>
        </div>
      </div>
    </div>
  );
};

// --- STYLES: FIXED VISIBILITY, GAP & SCALING ---
const splitLayout = { display: 'flex', height: '100vh', width: '100vw', margin: 0, padding: 0, overflow: 'hidden', fontFamily: 'Inter, sans-serif' };
const leftPanel = { flex: '1.2', position: 'relative', backgroundColor: '#1e3a8a', overflow: 'hidden' };
const sideImg = { width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0, display: 'block' };
const bgOverlayGradient = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, rgba(30, 58, 138, 0.85), rgba(30, 58, 138, 0.65))', zIndex: 1 };
const overlay = { position: 'relative', zIndex: 2, color: 'white', padding: '60px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' };
const logoWrapper = { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px' };
const logoStyle = { height: '40px', objectFit: 'contain' };
const logoText = { fontSize: '28px', fontWeight: '900' };
const heroText = { fontSize: '52px', fontWeight: '900', lineHeight: '1.1', marginBottom: '20px' };
const subHero = { fontSize: '18px', opacity: '0.9', marginBottom: '30px', lineHeight: '1.6', maxWidth: '450px' };
const featureList = { display: 'flex', flexDirection: 'column', gap: '15px' };
const fItem = { display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', fontWeight: '600' };

const rightPanel = { flex: '1', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' };
const formContainer = { width: '100%', maxWidth: '380px' };
const formTitle = { fontSize: '32px', fontWeight: '800', color: '#1e3a8a', margin: 0 };
const formSub = { color: '#64748b', marginTop: '5px', marginBottom: '30px' };
const tabGroup = { display: 'flex', gap: '5px', marginBottom: '25px', backgroundColor: '#f1f5f9', padding: '5px', borderRadius: '15px' };
const tab = { flex: 1, padding: '12px', border: 'none', background: 'none', cursor: 'pointer', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold', color: '#64748b' };
const activeTab = { ...tab, backgroundColor: 'white', color: '#2563eb', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' };
const mainForm = { display: 'flex', flexDirection: 'column', gap: '18px' };
const inputBox = { position: 'relative' };
const icon = { position: 'absolute', left: '16px', top: '18px', color: '#94a3b8' };

// INVISIBLE TEXT FIX
const input = { 
  width: '100%', padding: '18px 15px 18px 50px', 
  borderRadius: '16px', border: '1px solid #e2e8f0', 
  outline: 'none', fontSize: '15px', boxSizing: 'border-box', 
  backgroundColor: '#f8fafc', color: '#1e293b' 
};

const primaryBtn = { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '18px', borderRadius: '16px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: '10px' };
const footerLink = { marginTop: '25px', textAlign: 'center', fontSize: '14px', color: '#64748b' };
const blueLink = { color: '#2563eb', fontWeight: 'bold', textDecoration: 'none' };

export default Register;