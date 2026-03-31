const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs'); 
require('dotenv').config();

// --- 1. IMPORT ROUTES ---
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const productRoutes = require('./routes/productRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();

// --- 2. MIDDLEWARE (CRITICAL FIX) ---
app.use(cors());
// These two lines allow the server to "read" the data sent from the frontend
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

// --- 3. STATIC FILE SERVING ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure upload directories exist to prevent Multer errors
const uploadDir = path.join(__dirname, 'uploads/prescriptions');
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
}

// --- 4. DATABASE CONNECTION ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medgo';

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected: Mumbai Pharmacy DB is Live"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// --- 5. API ROUTES ---
app.use('/api/auth', authRoutes);         
app.use('/api/orders', orderRoutes);       
app.use('/api/products', productRoutes);   
app.use('/api/uploads', uploadRoutes);     

// --- 6. ROOT ROUTE ---
app.get('/', (req, res) => {
  res.send("medGO Backend is running... 🛵");
});

// --- 7. SERVER INITIALIZATION ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});