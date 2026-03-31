const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Use environment variable for the secret, fallback for local dev only
const JWT_SECRET = process.env.JWT_SECRET || 'secret123';

const generateToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });

// --- 1. REGISTER ---
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role, vehicleType } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ error: "User already exists" });

    // Extra security: prevent unauthorized admin creation if needed
    // const finalRole = (role === 'admin') ? 'customer' : role; 

    const user = await User.create({ 
      name, 
      email, 
      password, 
      phone, 
      role: role || 'customer', 
      vehicleType 
    });

    res.status(201).json({
      message: "Success! 🎉",
      token: generateToken(user._id),
      user: { 
        _id: user._id,
        name: user.name, 
        role: user.role, 
        email: user.email 
      }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- 2. LOGIN ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    // Using the comparePassword method we added to the User Model
    if (user && (await user.comparePassword(password))) {
      res.json({
        token: generateToken(user._id),
        user: {
          _id: user._id,
          name: user.name,
          role: user.role,
          email: user.email
        }
      });
    } else {
      res.status(401).json({ error: "Invalid email or password" });
    }
  } catch (err) {
    console.error("Login Error:", err.message);
    res.status(500).json({ error: "Server error during login" });
  }
});

module.exports = router;