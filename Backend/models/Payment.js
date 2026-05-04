const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  
  // Reference to booking
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking",
    required: false
  },
  foodOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FoodOrder",
    required: false
  },

  // Razorpay fields
  razorpayOrderId: {
    type: String,
    required: true
  },
  razorpayPaymentId: {
    type: String,
    required: false  // Filled after payment
  },
  razorpaySignature: {
    type: String,
    required: false  // Filled after verification
  },

  // Payment details
  amount: {
    type: Number,
    required: true  // Amount in INR
  },
  currency: {
    type: String,
    default: "INR"
  },
  method: {
    type: String,
    required: false  // upi, card, netbanking, wallet
  },

  // Status
  status: {
    type: String,
    enum: ["Created", "Paid", "Failed", "Refunded"],
    default: "Created"
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  paidAt: {
    type: Date,
    required: false
  }
});

module.exports = mongoose.model("Payment", paymentSchema);
