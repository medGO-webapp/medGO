import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, ShieldCheck, Loader2 } from 'lucide-react';

const Login = ({ setUser, setCart }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeRole, setActiveRole] = useState('customer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const API_BASE = "http://localhost:5000";

  useEffect(() => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    if (setCart) setCart([]); 
    setUser(null);
  }, [setUser, setCart]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await axios.post(`${API_BASE}/api/auth/login`, { email: email.trim(), password });
      const loggedUser = res.data.user;

      if (loggedUser.role !== activeRole) {
        setIsSubmitting(false);
        return alert(`Access Denied: This account is a ${loggedUser.role.toUpperCase()}.`);
      }

      localStorage.setItem('userInfo', JSON.stringify(loggedUser));
      localStorage.setItem('token', res.data.token);
      setUser(loggedUser);
      
      if (loggedUser.role === 'admin') navigate('/admin');
      else if (loggedUser.role === 'delivery') navigate('/delivery');
      else navigate('/');

    } catch (err) {
      alert(err.response?.data?.error || "Login failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={splitLayout}>
      {/* LEFT PANEL: RESTORED IMAGE & LOGO */}
      <div style={leftPanel}>
        <div style={overlay}>
          <div style={logoWrapper}>
             {/* RESTORED LOGO */}
             <img src="/logo.png" alt="medGO" style={logoStyle} />
             <span style={logoText}>med<span style={{color:'#60a5fa'}}>GO</span></span>
          </div>
          <h1 style={heroText}>Your Health, <br/> Our <span style={{color:'#60a5fa'}}>Priority.</span></h1>
          <p style={subHero}>Mumbai's fastest medicine delivery network. Log in to manage your prescriptions and orders.</p>
        </div>
        {/* RESTORED MODEL IMAGE */}
        <img src="/model.png" alt="Health Professional" style={sideImg} />
        <div style={bgOverlayGradient}></div>
      </div>

      {/* RIGHT PANEL: FIXED INVISIBLE TEXT */}
      <div style={rightPanel}>
        <div style={formContainer}>
          <div style={{textAlign: 'center', marginBottom: '30px'}}>
             <div style={circleIcon}><LogIn size={28} color="#2563eb"/></div>
             <h2 style={formTitle}>Welcome Back</h2>
             <p style={formSub}>Sign in to your {activeRole} account</p>
          </div>

          <div style={tabGroup}>
            {['customer', 'delivery', 'admin'].map((r) => (
              <button 
                key={r}
                type="button"
                onClick={() => setActiveRole(r)}
                style={activeRole === r ? activeTab : tab}
              >
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} style={mainForm}>
            <div style={inputBox}>
              <Mail size={18} style={icon} />
              <input 
                type="email" 
                placeholder="Email Address" 
                style={input} 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>

            <div style={inputBox}>
              <Lock size={18} style={icon} />
              <input 
                type="password" 
                placeholder="Password" 
                style={input} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
            </div>

            <button type="submit" style={primaryBtn} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : `Sign in as ${activeRole}`}
            </button>
          </form>

          <p style={footerLink}>Don't have an account? <Link to="/register" style={blueLink}>Join medGO</Link></p>
          
          <div style={securityBadge}>
             <ShieldCheck size={14} color="#10b981"/> 256-bit SSL Encrypted Portal
          </div>
        </div>
      </div>
    </div>
  );
};

// --- STYLES: FIXED VISIBILITY & SCALING ---
const splitLayout = { display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', fontFamily: 'Inter, sans-serif' };
const leftPanel = { flex: '1.2', position: 'relative', backgroundColor: '#1e3a8a' };
const sideImg = { width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 };
const bgOverlayGradient = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, rgba(30, 58, 138, 0.9), rgba(30, 58, 138, 0.7))', zIndex: 1 };
const overlay = { position: 'relative', zIndex: 2, color: 'white', padding: '60px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' };
const logoWrapper = { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px' };
const logoStyle = { height: '40px', objectFit: 'contain' };
const logoText = { fontSize: '28px', fontWeight: '900' };
const heroText = { fontSize: '52px', fontWeight: '900', lineHeight: '1.1', marginBottom: '20px' };
const subHero = { fontSize: '18px', opacity: '0.9', lineHeight: '1.6', maxWidth: '450px' };

const rightPanel = { flex: '1', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' };
const formContainer = { width: '100%', maxWidth: '380px' };
const circleIcon = { width: '64px', height: '64px', backgroundColor: '#eff6ff', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' };
const formTitle = { fontSize: '28px', fontWeight: '800', color: '#1e3a8a', margin: 0 };
const formSub = { color: '#64748b', fontSize: '15px' };
const tabGroup = { display: 'flex', gap: '5px', margin: '20px 0', backgroundColor: '#f1f5f9', padding: '5px', borderRadius: '15px' };
const tab = { flex: 1, padding: '12px', border: 'none', background: 'none', cursor: 'pointer', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold', color: '#64748b' };
const activeTab = { ...tab, backgroundColor: 'white', color: '#2563eb', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' };
const mainForm = { display: 'flex', flexDirection: 'column', gap: '20px' };
const inputBox = { position: 'relative' };
const icon = { position: 'absolute', left: '16px', top: '20px', color: '#94a3b8' };

// CRITICAL FIX: Added explicit text color and background for visibility
const input = { 
  width: '100%', 
  padding: '20px 15px 20px 50px', 
  borderRadius: '16px', 
  border: '1px solid #e2e8f0', 
  outline: 'none', 
  fontSize: '15px', 
  boxSizing: 'border-box', 
  backgroundColor: '#f8fafc', 
  color: '#1e293b' // Explicit dark text
};

const primaryBtn = { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '18px', borderRadius: '16px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' };
const footerLink = { marginTop: '25px', textAlign: 'center', fontSize: '14px', color: '#64748b' };
const blueLink = { color: '#2563eb', fontWeight: 'bold', textDecoration: 'none' };
const securityBadge = { marginTop: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold' };

export default Login;