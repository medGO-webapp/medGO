const mongoose = require('mongoose');

// --- PRESCRIPTION SCHEMA CONFIGURATION ---
const prescriptionSchema = new mongoose.Schema({
  // User who uploaded the prescription
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User reference is required'] 
  },
  
  // Image path or URL for the prescription
  // Render Tip: Use Cloudinary or AWS S3 for persistent storage!
  imageUrl: { 
    type: String, 
    required: [true, 'Prescription image is required'],
    trim: true
  },
  
  // Pharmacy review status
  status: { 
    type: String, 
    enum: {
      values: ['Pending', 'Approved', 'Rejected'],
      message: '{VALUE} is not a valid status'
    },
    default: 'Pending' 
  },
  
  // Optional comments from the Pharmacist
  notes: { 
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

module.exports = mongoose.model('Prescription', prescriptionSchema);