const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Prescription = require('../models/Prescription');

// --- 1. CONFIGURE STORAGE ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/prescriptions/');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Adding a unique prefix to prevent filename collisions
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    // Only allow images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed!'), false);
    }
  }
});

// --- 2. CUSTOMER: UPLOAD PRESCRIPTION ---
router.post('/prescription', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const { userId, notes } = req.body;
    
    // FIX: Convert Windows backslashes to forward slashes for URL compatibility
    const formattedPath = `/uploads/prescriptions/${req.file.filename}`;

    const newPrescription = await Prescription.create({
      user: userId,
      imageUrl: formattedPath,
      notes
    });

    res.status(201).json(newPrescription);
  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});

// --- 3. ADMIN: GET ALL PRESCRIPTIONS ---
router.get('/admin/prescriptions', async (req, res) => {
  try {
    const list = await Prescription.find()
      .populate('user', 'name phone email')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch prescriptions" });
  }
});

// --- 4. ADMIN: UPDATE STATUS ---
router.put('/admin/prescriptions/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Prescription.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

module.exports = router;