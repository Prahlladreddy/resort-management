const express = require("express");
const router = express.Router();

const {
  createOrder,
  verifyPayment,
  getPaymentStatus,
  getOrderStatus,
  forceSuccess,
} = require("../controllers/paymentController");

const auth = require("../middleware/auth");

// Create Razorpay order for a booking (protected)
router.post("/create-order", auth, createOrder);

// Verify Razorpay payment signature (protected)
router.post("/verify", auth, verifyPayment);

// Get latest payment DB status for a booking (protected)
router.get("/status/:bookingId", auth, getPaymentStatus);

// ── Real-time: fetch live order status from Razorpay API (protected) ──────────
// The frontend polls this every 3 seconds to detect QR-code / external payments.
router.get("/order-status/:orderId", auth, getOrderStatus);

// ── Development Bypass: Force success without Razorpay (protected) ──────────
router.post("/force-success", forceSuccess);

// ── Debug: Test Connection ──────────────────────────────────────────────────
router.get("/test-connection", (req, res) => {
    res.json({ msg: "Connected to Backend", serverId: global.serverId, version: "2.5" });
});

module.exports = router;
