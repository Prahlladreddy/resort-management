const express = require("express");
const router = express.Router();

const {
  createBooking,
  getBookingById,
} = require("../controllers/bookingController");

const auth = require("../middleware/auth");

// Create a new booking (protected)
router.post("/create", auth, createBooking);

// Get booking by ID (protected)
router.get("/:id", auth, getBookingById);

module.exports = router;

