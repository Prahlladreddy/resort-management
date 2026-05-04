const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true, // e.g., 'ac-standard', 'non-ac-deluxe'
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: String,
    required: true, // Display string e.g., "₹12,500/night"
  },
  priceNumeric: {
    type: Number,
    required: true, // Numeric price for calculations e.g., 12500
  },
  img: {
    type: String,
    required: true,
  },
  features: [
    {
      icon: String,
      text: String,
    },
  ],
  capacity: {
    type: Number,
    default: 2,
  },
  roomType: {
    type: String,
    enum: ["AC", "Non-AC"],
    required: true,
  },
  totalRooms: {
    type: Number,
    default: 5, // Number of physical rooms of this type
  },
});

module.exports = mongoose.model("Room", roomSchema);
