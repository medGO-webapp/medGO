const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Product name is required'], 
    trim: true,
    index: true // Faster lookups for specific names
  },
  description: { 
    type: String, 
    required: [true, 'Description is required'] 
  },
  price: { 
    type: Number, 
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: { 
    type: String, 
    required: [true, 'Category is required'], 
    enum: {
      values: ['Tablets', 'Children', 'Syrup', 'Capsule', 'Oil', 'Others'],
      message: '{VALUE} is not a supported category'
    }
  },
  stock: { 
    type: Number, 
    required: [true, 'Stock quantity is required'], 
    default: 0,
    min: [0, 'Stock cannot be negative']
  },
  imageUrl: { 
    type: String, 
    default: "https://via.placeholder.com/150",
    // Ensures a valid URL format is saved
    match: [/^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i, 'Please provide a valid URL']
  },
  manufacturer: { 
    type: String,
    trim: true
  }
}, { 
  timestamps: true,
  // This helps React frontend read 'id' instead of '_id'
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Improved Search Index
productSchema.index({ name: 'text', category: 'text', manufacturer: 'text' });

module.exports = mongoose.model('Product', productSchema);