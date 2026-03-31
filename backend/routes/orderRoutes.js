const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// --- 1. MULTER CONFIGURATION ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/prescriptions/');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB Limit
});

// --- 2. UPLOAD API ---
router.post('/upload-prescription', upload.single('prescription'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    res.json({ filePath: `/uploads/prescriptions/${req.file.filename}` });
  } catch (err) {
    res.status(500).json({ error: "Upload failed" });
  }
});

// --- 3. UPDATED CHECKOUT WITH STOCK REDUCTION ---
router.post('/checkout', async (req, res) => {
  try {
    const { userId, items, totalAmount, deliveryAddress, prescriptionImage } = req.body;

    const initialStatus = (prescriptionImage && prescriptionImage !== "") 
      ? 'Prescription Review' 
      : 'Processing';

    const newOrder = await Order.create({
      user: userId,
      items,
      totalAmount,
      deliveryAddress,
      prescriptionImage: prescriptionImage || null,
      status: initialStatus
    });

    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId || item._id, {
        $inc: { stock: -(item.quantity || item.qty || 1) } 
      });
    }

    res.status(201).json({ message: "Order placed and stock updated!", order: newOrder });
  } catch (err) {
    console.error("Checkout Error:", err);
    res.status(500).json({ error: "Failed to place order." });
  }
});

// --- 4. GET ORDERS FOR A SPECIFIC USER ---
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const userOrders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    res.json(userOrders || []);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch order history." });
  }
});

// --- 5. GET SINGLE ORDER DETAILS ---
router.get('/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).populate('deliveryPartner', 'name phone');
    if (!order) return res.status(404).json({ error: "Order not found." });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tracking details." });
  }
});

// --- 6. ADMIN: UPDATE ORDER STATUS ---
router.put('/update-status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const updatedOrder = await Order.findByIdAndUpdate(orderId, { status }, { new: true });
    res.json(updatedOrder);
  } catch (err) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

// --- 7. ADMIN: ASSIGN DELIVERY PARTNER ---
router.put('/assign-delivery/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { partnerId } = req.body;
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { deliveryPartner: partnerId, status: 'Shipped' }, // Changed to 'Shipped' for consistency
      { new: true }
    ).populate('deliveryPartner', 'name phone');
    res.json(updatedOrder);
  } catch (err) {
    res.status(500).json({ error: "Assignment failed" });
  }
});

// --- 8. ADMIN: GET ALL ORDERS ---
router.get('/admin/all', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name phone email')
      .populate('deliveryPartner', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Admin fetch failed." });
  }
});

// --- 9. RIDER: PICKUP ORDER (Fixed 500 Error & Validation) ---
router.put('/pickup/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { riderId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ error: "Invalid Order ID format." });
    }
    if (!riderId) {
      return res.status(400).json({ error: "Rider ID is missing." });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (order.deliveryPartner && order.deliveryPartner.toString() !== riderId.toString()) {
      return res.status(400).json({ error: "Order already picked up by another rider." });
    }

    // --- STATUS UPDATE ---
    order.deliveryPartner = riderId;
    order.status = 'Shipped'; // Switched from 'Out for Delivery' to avoid enum crash
    
    await order.save();

    res.json({ success: true, message: "Order picked up!", order });
  } catch (err) {
    console.error("PICKUP SYSTEM CRASH:", err.message);
    res.status(500).json({ error: "Internal Server Error during pickup." });
  }
});

// --- 10. RIDER: GET COMPLETED DELIVERIES & EARNINGS ---
router.get('/rider-stats/:partnerId', async (req, res) => {
  try {
    const { partnerId } = req.params;
    const completedOrders = await Order.find({ 
      deliveryPartner: partnerId, 
      status: 'Delivered' 
    }).sort({ createdAt: -1 });

    const totalEarnings = completedOrders.length * 40;
    res.json({ count: completedOrders.length, orders: completedOrders, earnings: totalEarnings });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch rider stats." });
  }
});

module.exports = router;