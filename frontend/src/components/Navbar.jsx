import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, ClipboardList, Home, LogOut, 
  User, TrendingUp, LayoutDashboard, Package // Added Package here
} from 'lucide-react';

const Navbar = ({ cartCount, user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  // --- ROLE CHECKS ---
  const isDelivery = user?.role === 'delivery';
  const isAdmin = user?.role === 'admin';
  // Customers or guest users see the standard shop icons
  const isCustomer = user?.role === 'customer' || !user?.role;

  return (
    <nav style={navStyle}>
      <div style={navContainer}>
        {/* LOGO SECTION */}
        <Link to="/" style={logoWrapper}>
          <div style={logoCircle}>
            <img src="/logo.png" alt="medGO" style={logoImg} />
          </div>
          <span style={logoText}>med<span style={{ color: '#2563eb' }}>GO</span></span>
        </Link>

        {/* NAVIGATION CONTROLS */}
        <div style={navActions}>
          
          {/* 1. HOME ICON -> Now goes to Inventory for Admin, Home for others */}
          <Link 
            to={isAdmin ? "/inventory" : "/"} 
            style={navIconBtn} 
            title={isAdmin ? "Stock Inventory" : "Home"}
          >
            {isAdmin ? (
              <Package size={22} color="#1e3a8a" />
            ) : (
              <Home size={22} color="#1e3a8a" />
            )}
          </Link>

          {/* 2. ADMIN ONLY: DASHBOARD ICON -> Command Center */}
          {isAdmin && (
            <Link to="/admin" style={navIconBtn} title="Admin Dashboard">
              <LayoutDashboard size={22} color="#2563eb" />
            </Link>
          )}

          {/* 3. DELIVERY ONLY: STATS ICON */}
          {isDelivery && (
            <Link to="/delivery-stats" style={navIconBtn} title="My Progress">
              <TrendingUp size={22} color="#1e3a8a" />
            </Link>
          )}

          {/* 4. CUSTOMER ONLY: SHOW CART & HISTORY */}
          {isCustomer && (
            <>
              {/* ORDER HISTORY */}
              <Link to="/order-history" style={navIconBtn} title="My Orders">
                <ClipboardList size={22} color="#1e3a8a" />
              </Link>

              {/* CART WITH BADGE */}
              <Link to="/cart" style={cartWrapper} title="Cart">
                <ShoppingCart size={22} color="#1e3a8a" />
                {cartCount > 0 && <span style={badgeStyle}>{cartCount}</span>}
              </Link>
            </>
          )}

          {/* USER PROFILE & LOGOUT */}
          {user ? (
            <div style={userSection}>
              <Link to="/profile" style={{ textDecoration: 'none' }}>
                <div style={userBadge}>
                  <User size={14} color="#2563eb" />
                  <span style={userName}>
                    {user.name.split(' ')[0]} 
                    {isAdmin && <span style={adminTag}> (Admin)</span>}
                  </span>
                </div>
              </Link>
              <button onClick={handleLogout} style={logoutBtn} title="Logout">
                <LogOut size={20} color="#ef4444" />
              </button>
            </div>
          ) : (
            <Link to="/login" style={loginBtn}>Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

// --- STYLES ---
const navStyle = {
  height: '70px',
  backgroundColor: 'white',
  borderBottom: '1px solid #f1f5f9',
  display: 'flex',
  alignItems: 'center',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
  padding: '0 20px'
};

const navContainer = {
  width: '100%',
  maxWidth: '1200px',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

const logoWrapper = { display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' };
const logoCircle = { width: '35px', height: '35px', borderRadius: '10px', overflow: 'hidden' };
const logoImg = { width: '100%', height: '100%', objectFit: 'contain' };
const logoText = { fontSize: '22px', fontWeight: '900', color: '#1e3a8a' };

const navActions = { display: 'flex', alignItems: 'center', gap: '15px' };

const navIconBtn = { 
  display: 'flex', 
  alignItems: 'center', 
  justifyContent: 'center', 
  width: '42px', 
  height: '42px', 
  borderRadius: '12px', 
  transition: '0.2s', 
  textDecoration: 'none',
  backgroundColor: '#f8fafc' 
};

const cartWrapper = { ...navIconBtn, position: 'relative' };
const badgeStyle = { 
  position: 'absolute', 
  top: '-5px', 
  right: '-5px', 
  backgroundColor: '#ef4444', 
  color: 'white', 
  fontSize: '10px', 
  fontWeight: 'bold', 
  padding: '2px 6px', 
  borderRadius: '10px', 
  border: '2px solid white' 
};

const userSection = { display: 'flex', alignItems: 'center', gap: '12px' };
const userBadge = { 
  display: 'flex', 
  alignItems: 'center', 
  gap: '8px', 
  backgroundColor: '#eff6ff', 
  padding: '6px 12px', 
  borderRadius: '10px', 
  border: '1px solid #dbeafe' 
};
const userName = { fontSize: '13px', fontWeight: 'bold', color: '#1e3a8a' };
const adminTag = { fontSize: '10px', color: '#2563eb', marginLeft: '4px' };

const logoutBtn = { 
  background: 'none', 
  border: 'none', 
  cursor: 'pointer', 
  padding: '5px',
  display: 'flex',
  alignItems: 'center'
};

const loginBtn = { 
  backgroundColor: '#2563eb', 
  color: 'white', 
  padding: '8px 20px', 
  borderRadius: '10px', 
  textDecoration: 'none', 
  fontWeight: 'bold',
  fontSize: '14px'
};

export default Navbar;