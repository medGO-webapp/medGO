import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Component & Page Imports
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Inventory from './pages/Inventory';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminStats from './pages/AdminStats';
import DeliveryPanel from './pages/DeliveryPanel';
import OrderTracking from './pages/OrderTracking';
import OrderHistory from './pages/OrderHistory';

function App() {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. REHYDRATE USER & CART SESSION
  useEffect(() => {
    const savedUser = localStorage.getItem('userInfo');
    const savedCart = localStorage.getItem('cartItems');
    
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Error parsing user info:", error);
        localStorage.removeItem('userInfo');
      }
    }
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        setCart([]);
      }
    }
    
    setLoading(false);
  }, []);

  // 2. PERSIST CART TO LOCALSTORAGE
  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cart));
  }, [cart]);

  // 3. LOGOUT LOGIC (Session-based clearing)
  useEffect(() => {
    if (!user) {
      setCart([]);
      localStorage.removeItem('cartItems');
      localStorage.removeItem('userInfo'); // Ensure cleanup
    }
  }, [user]);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const exists = prevCart.find((item) => item._id === product._id);
      if (exists) {
        return prevCart.map((item) => 
          item._id === product._id ? { ...exists, qty: exists.qty + 1 } : item
        );
      }
      return [...prevCart, { ...product, qty: 1 }];
    });
  };

  if (loading) return <div className="loader">Loading...</div>;

  return (
    <Router>
      <div style={{ backgroundColor: '#f9fafb', minHeight: '100vh' }}>
        {/* Only show Navbar to logged-in users */}
        {user && (
          <Navbar 
            user={user} 
            setUser={setUser} 
            setCart={setCart} 
            cartCount={cart.reduce((acc, item) => acc + item.qty, 0)} 
          />
        )}
        
        <Routes>
          {/* AUTH ROUTES */}
          <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register setUser={setUser} /> : <Navigate to="/" />} />

          {/* DYNAMIC HOME REDIRECTOR */}
          <Route 
            path="/" 
            element={
              !user ? <Navigate to="/login" /> : 
              user.role === 'admin' ? <Navigate to="/admin" /> : 
              user.role === 'delivery' ? <Navigate to="/delivery" /> : 
              <Home addToCart={addToCart} />
            } 
          />

          {/* CUSTOMER ONLY */}
          <Route path="/cart" element={user?.role === 'customer' ? <Cart cart={cart} setCart={setCart} /> : <Navigate to="/" />} />
          
          {/* FIXED: Path changed from /orders to /order-history to match your UI link */}
          <Route path="/order-history" element={user ? <OrderHistory user={user} /> : <Navigate to="/login" />} />
          
          <Route path="/order-tracking/:orderId" element={user ? <OrderTracking /> : <Navigate to="/login" />} />

          {/* ADMIN ONLY */}
          <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
          <Route path="/inventory" element={user?.role === 'admin' ? <Inventory /> : <Navigate to="/" />} />
          <Route path="/stats" element={user?.role === 'admin' ? <AdminStats /> : <Navigate to="/" />} />

          {/* DELIVERY ONLY */}
          <Route path="/delivery" element={user?.role === 'delivery' ? <DeliveryPanel user={user} /> : <Navigate to="/" />} />

          {/* PROFILE (Shared) */}
          <Route path="/profile" element={user ? <Profile user={user} /> : <Navigate to="/login" />} />

          {/* CATCH-ALL */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;