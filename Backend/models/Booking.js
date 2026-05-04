const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  
  // Guest & Room Info
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false  // Allow guest bookings (not logged in)
  },
  roomId: {
    type: String,
    required: true  // Maps to Room.id (e.g., 'ac-standard')
  },
  roomTitle: {
    type: String,
    required: true
  },
  guestName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: false
  },

  // Dates
  checkIn: {
    type: Date,
    required: true
  },
  checkOut: {
    type: Date,
    required: true
  },
  guests: {
    type: Number,
    default: 2
  },
  nights: {
    type: Number,
    required: true
  },

  // Pricing
  amount: {
    type: Number,
    required: true  // Total amount in INR (paise will be calculated when needed)
  },

  // Status
  status: {
    type: String,
    enum: ["Pending", "Paid", "Cancelled", "Expired"],
    default: "Pending"
  },

  // Razorpay references
  razorpayOrderId: {
    type: String,
    required: false
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Payment",
    required: false
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
bookingSchema.pre("save", function() {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model("Booking", bookingSchema);
