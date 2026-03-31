import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Tablet, Baby, Droplets, Pill, Beaker, ShieldCheck, Check } from 'lucide-react';

const Home = ({ addToCart }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [addedItem, setAddedItem] = useState(null); // Feedback state

  const API_BASE = "http://localhost:5000";

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/products/all`);
        setProducts(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to load medicines:", err);
        setLoading(false);
      }
    };
    fetchMedicines();
  }, []);

  const handleAddToCart = (med) => {
    addToCart(med);
    setAddedItem(med._id);
    setTimeout(() => setAddedItem(null), 1500); // Clear feedback after 1.5s
  };

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { name: 'All', icon: <Plus size={16}/> },
    { name: 'Tablets', icon: <Tablet size={16}/> },
    { name: 'Children', icon: <Baby size={16}/> },
    { name: 'Syrup', icon: <Droplets size={16}/> },
    { name: 'Capsule', icon: <Pill size={16}/> },
    { name: 'Oil', icon: <Beaker size={16}/> }
  ];

  if (loading) return <div style={loadingContainer}>Connecting to medGO Mumbai...</div>;

  return (
    <div style={container}>
      {/* HERO SECTION */}
      <div style={welcomeHero}>
        <div style={imgContainer}>
           <img src="/hero.png" alt="Health Care" style={heroImgStyle} />
        </div>
        
        <div style={textDescriptionStyle}>
          <div style={headerLogoRow}>
            <span style={{fontSize: '24px', fontWeight: '900', color: '#1e3a8a'}}>med<span style={{color:'#2563eb'}}>GO</span></span>
            <div style={badgeWrapper}>
              <ShieldCheck size={14} color="#10b981"/> ISO Certified Pharmacy
            </div>
          </div>
          
          <h1 style={heroTitle}>Medicines <br/> delivered in <span style={{color:'#2563eb'}}>10 mins.</span></h1>
          <p style={heroSubTitle}>
            Fastest medical delivery in Mumbai. Genuine medicines from verified pharmacies near you.
          </p>
          
          <div style={statRow}>
             <div style={statItem}><b>500+</b><br/>Products</div>
             <div style={statItem}><b>100%</b><br/>Safe</div>
             <div style={statItem}><b>Express</b><br/>Delivery</div>
          </div>
        </div>
      </div>

      {/* SEARCH SECTION */}
      <div style={searchSection}>
        <div style={searchWrapper}>
          <Search style={searchIcon} size={20} />
          <input 
            type="text" 
            placeholder="Search for Paracetamol, Dolo, Insulin..." 
            style={searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* CATEGORIES */}
      <div style={categoryBar}>
        {categories.map((cat) => (
          <button 
            key={cat.name} 
            onClick={() => setActiveCategory(cat.name)}
            style={activeCategory === cat.name ? activeCatBtn : catBtn}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      {/* PRODUCTS */}
      <div style={grid}>
        {filteredProducts.map((med) => (
          <div key={med._id} style={card}>
            <span style={catBadge}>{med.category}</span>
            <img 
              src={med.imageUrl || "https://via.placeholder.com/150"} 
              alt={med.name} 
              style={medImgStyle} 
              onError={(e) => e.target.src="https://via.placeholder.com/150?text=Medicine"}
            />
            <h3 style={medName}>{med.name}</h3>
            <p style={medDesc}>{med.description?.substring(0, 50)}...</p>
            
            <div style={priceRow}>
              <div>
                <span style={priceText}>₹{med.price}</span>
                {med.stock < 5 && med.stock > 0 && <p style={lowStockText}>Only {med.stock} left!</p>}
              </div>
              
              <button 
                onClick={() => handleAddToCart(med)} 
                style={addedItem === med._id ? addedBtn : addBtn}
                disabled={med.stock === 0}
              >
                {med.stock === 0 ? 'Out of Stock' : addedItem === med._id ? <Check size={16}/> : <Plus size={16}/>}
                {med.stock > 0 && (addedItem === med._id ? ' Added' : ' Add')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- REFINED STYLES ---
const searchSection = { marginBottom: '40px', marginTop: '-45px', position: 'relative', zIndex: 10 };
const searchInput = { width: '100%', padding: '20px 20px 20px 60px', borderRadius: '20px', border: '1px solid #e2e8f0', backgroundColor: 'white', color: '#1e293b', fontSize: '16px', outline: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' };
const heroImgStyle = { width: '100%', borderRadius: '25px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' };
const catBadge = { position: 'absolute', top: '15px', right: '15px', backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold' };
const addedBtn = { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '12px', cursor: 'default', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold' };
const lowStockText = { color: '#ef4444', fontSize: '10px', margin: '2px 0 0 0', fontWeight: 'bold' };
const loadingContainer = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', fontSize: '18px', color: '#2563eb', fontWeight: 'bold' };

// (Previous base styles for container, grid, card, etc. are correct)
const container = { padding: '20px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Inter, sans-serif' };
const welcomeHero = { display: 'flex', alignItems: 'center', gap: '50px', backgroundColor: 'white', padding: '40px', borderRadius: '40px', marginBottom: '40px', flexWrap: 'wrap' };
const imgContainer = { flex: '1', minWidth: '300px' };
const textDescriptionStyle = { flex: '1.2', minWidth: '350px' };
const headerLogoRow = { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' };
const badgeWrapper = { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#059669', backgroundColor: '#ecfdf5', padding: '6px 12px', borderRadius: '10px' };
const heroTitle = { color: '#1e3a8a', fontSize: '42px', fontWeight: '900', lineHeight: '1.1', margin: '0 0 15px 0' };
const heroSubTitle = { fontSize: '16px', color: '#64748b', lineHeight: '1.6', marginBottom: '25px' };
const statRow = { display: 'flex', gap: '30px', borderTop: '1px solid #f1f5f9', paddingTop: '20px' };
const statItem = { fontSize: '12px', color: '#94a3b8' };
const searchWrapper = { position: 'relative', maxWidth: '700px', margin: '0 auto' };
const searchIcon = { position: 'absolute', left: '25px', top: '22px', color: '#94a3b8' };
const categoryBar = { display: 'flex', gap: '10px', overflowX: 'auto', padding: '10px 0', marginBottom: '30px', scrollbarWidth: 'none' };
const catBtn = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px', border: 'none', backgroundColor: '#f1f5f9', cursor: 'pointer', whiteSpace: 'nowrap', color: '#64748b', fontWeight: 'bold', fontSize: '13px' };
const activeCatBtn = { ...catBtn, backgroundColor: '#2563eb', color: 'white' };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '25px' };
const card = { backgroundColor: 'white', padding: '20px', borderRadius: '24px', position: 'relative', border: '1px solid #f1f5f9', transition: '0.3s' };
const medImgStyle = { width: '100%', height: '150px', objectFit: 'contain', marginBottom: '15px' };
const medName = { margin: '0 0 5px 0', color: '#1e3a8a', fontSize: '18px', fontWeight: 'bold' };
const medDesc = { fontSize: '12px', color: '#94a3b8', marginBottom: '15px', height: '32px', overflow: 'hidden' };
const priceRow = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' };
const priceText = { fontSize: '20px', fontWeight: '900', color: '#1e3a8a' };
const addBtn = { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold' };

export default Home;