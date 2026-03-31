const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  // Updated structured items array
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: String,
      quantity: Number,
      price: Number
    }
  ],
  totalAmount: { 
    type: Number, 
    required: true 
  },
  
  // --- TRACKING & LOCATION ---
  deliveryAddress: { 
    type: String, 
    required: true 
  },
  locationType: { 
    type: String, 
    default: 'Manual' 
  }, 
  
  // --- DELIVERY ASSIGNMENT ---
  deliveryPartner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    default: null 
  },
  
  paymentMethod: { 
    type: String, 
    default: 'Cash on Delivery' 
  },

  // --- UPDATED STATUS ENUM (Fixed Validation Error) ---
  status: { 
    type: String, 
    enum: [
      'Processing', 
      'Prescription Review', 
      'Packed', 
      'Shipped', 
      'Out for Delivery', // Added this to match pickup logic
      'Delivered', 
      'Cancelled'
    ], 
    default: 'Processing' 
  },

  // --- PRESCRIPTION DATA ---
  prescriptionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Prescription', 
    required: false 
  },
  prescriptionImage: { 
    type: String, 
    default: null 
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);