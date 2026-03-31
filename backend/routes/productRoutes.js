const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');

// --- 1. ADMIN DASHBOARD STATS (Fixed Revenue Logic) ---
router.get('/admin-stats', async (req, res) => {
  try {
    const totalMeds = await Product.countDocuments();
    const lowStock = await Product.countDocuments({ stock: { $lt: 10 } });
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalDelivery = await User.countDocuments({ role: 'delivery' });

    // Calculate actual revenue ONLY from orders marked as 'Delivered'
    const deliveredOrders = await Order.find({ status: 'Delivered' });
    const currentSales = deliveredOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    res.json({
      totalMeds,
      lowStock,
      totalUsers,
      totalDelivery,
      revenueGoal: 50000, 
      currentSales: currentSales || 0 
    });
  } catch (err) {
    console.error("Admin Stats Error:", err);
    res.status(500).json({ error: "Stats fetch failed" });
  }
});

// --- 2. ADMIN: ADD NEW MEDICINE ---
router.post('/add', async (req, res) => {
  try {
    const { name, description, price, category, stock, manufacturer, imageUrl } = req.body;
    
    const newProduct = await Product.create({
      name,
      description,
      price: Number(price),
      category,
      stock: Number(stock),
      manufacturer,
      imageUrl: imageUrl || "/logo.png" // Replaced placeholder with local logo
    });

    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ error: "Validation failed. Check your fields." });
  }
});

// --- 3. GET ALL PRODUCTS ---
router.get('/all', async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};
    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch products" });
  }
});

// --- 4. ADMIN: UPDATE PRODUCT ---
router.put('/update/:id', async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true }
    );
    res.json(updatedProduct);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

// --- 5. ADMIN: DELETE PRODUCT ---
router.delete('/delete/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product removed from inventory" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

module.exports = router;