const Razorpay = require("razorpay");
const crypto = require("crypto");
const Booking = require("../models/Booking");
const FoodOrder = require("../models/FoodOrder");
const Payment = require("../models/Payment");
const sendEmail = require("../utils/sendEmail");

// ─── Lazy Razorpay Initialization ─────────────────────────────────────────────
// We do NOT initialise at module load time so the server can start even if
// RAZORPAY_KEY_ID / RAZORPAY_SECRET are temporarily empty.
function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay credentials are missing. Please set RAZORPAY_KEY_ID and RAZORPAY_SECRET in your .env file."
    );
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

// ─── Create Razorpay Order ─────────────────────────────────────────────────────
exports.createOrder = async (req, res) => {
  try {
    const { bookingId, foodOrderId } = req.body;

    if (!bookingId && !foodOrderId) {
      return res.status(400).json({ msg: "Booking ID or Food Order ID is required" });
    }

    let item;
    let type = "Booking";

    if (bookingId) {
      item = await Booking.findById(bookingId);
    } else {
      item = await FoodOrder.findById(foodOrderId);
      type = "Food Order";
    }

    if (!item) {
      return res.status(404).json({ msg: `${type} not found` });
    }

    if (item.status === "Paid") {
      return res.status(400).json({ msg: `${type} is already paid` });
    }

    let razorpay;
    try {
      razorpay = getRazorpay();
    } catch (err) {
      return res.status(503).json({ msg: err.message });
    }

    const options = {
      amount: Math.round((item.amount || item.totalAmount) * 100), // paise
      currency: "INR",
      receipt: `${type.toLowerCase()}_${item._id}`,
      notes: {
        id: item._id.toString(),
        guestName: item.guestName,
        type: type,
        title: item.roomTitle || "Food Order",
      },
    };

    const order = await razorpay.orders.create(options);

    // Save payment record
    const payment = new Payment({
      bookingId: bookingId ? item._id : null,
      foodOrderId: foodOrderId ? item._id : null,
      razorpayOrderId: order.id,
      amount: item.amount || item.totalAmount,
      status: "Created",
    });
    await payment.save();

    // Link order to item
    item.razorpayOrderId = order.id;
    item.paymentId = payment._id;
    await item.save();

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
      item: {
        id: item._id,
        type: type,
        title: item.roomTitle || "Food Order",
        guestName: item.guestName,
        email: item.email,
        phone: item.phone,
        amount: item.amount || item.totalAmount,
        checkIn: item.checkIn || null,
        checkOut: item.checkOut || null,
        nights: item.nights || null,
      },
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ msg: "Failed to create payment order", error: err.message });
  }
};

// ─── Verify Payment Signature ──────────────────────────────────────────────────
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ msg: "Payment details are required" });
    }

    // Verify HMAC-SHA256 signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: "Failed" }
      );
      return res.status(400).json({ msg: "Payment verification failed — invalid signature" });
    }

    // Mark payment as Paid
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: "Paid",
        paidAt: new Date(),
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ msg: "Payment record not found" });
    }

    // Mark item as Paid
    let booking, foodOrder;
    if (payment.bookingId) {
      booking = await Booking.findByIdAndUpdate(
        payment.bookingId,
        { status: "Paid" },
        { new: true }
      );
    } else if (payment.foodOrderId) {
      foodOrder = await FoodOrder.findByIdAndUpdate(
        payment.foodOrderId,
        { status: "Paid" },
        { new: true }
      );
    }

    const item = booking || foodOrder;

    // Send confirmation email (best-effort)
    try {
      if (item && item.email) {
        let html = `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { margin: 0; padding: 0; background-color: #0d1117; }
              .email-wrapper { background-color: #0d1117; padding: 20px; font-family: 'Inter', sans-serif; }
              .email-container { max-width: 550px; margin: 0 auto; background-color: #161b22; border-radius: 12px; overflow: hidden; border: 1px solid #30363d; }
              .branding-bar { background-color: #0052cc; height: 80px; display: flex; align-items: center; justify-content: center; text-align: center; }
              .branding-bar h1 { color: #ffffff; margin: 0; font-size: 20px; font-weight: 600; line-height: 80px; }
              .content { padding: 40px 30px; color: #c9d1d9; }
              .status-title { font-size: 18px; font-weight: 500; color: #ffffff; margin-bottom: 25px; text-align: center; border-bottom: 1px solid #30363d; padding-bottom: 15px; }
              .info-box { background-color: #0d1117; padding: 20px; border-radius: 8px; margin: 25px 0; border: 1px solid #30363d; }
              .info-box p { margin: 8px 0; font-size: 14px; }
              .footer { padding: 25px; text-align: center; font-size: 12px; color: #6e7681; border-top: 1px solid #30363d; }
            </style>
          </head>
          <body>
            <div class="email-wrapper">
              <div class="email-container">
                <div class="branding-bar"><h1>S.S GRAND RESORT</h1></div>
                <div class="content">
                  <div class="status-title">${booking ? "Booking Confirmed" : "Food Order Confirmed"} ✅</div>
                  <p>Dear <strong>${item.guestName}</strong>,</p>
                  <p>Thank you for choosing S.S Grand Resort. Your ${booking ? "booking" : "food order"} has been successfully confirmed and paid.</p>
                  
                  <div class="info-box">
                    ${booking ? `
                    <p><strong>Room:</strong> ${booking.roomTitle}</p>
                    <p><strong>Check-in:</strong> ${booking.checkIn.toDateString()}</p>
                    <p><strong>Check-out:</strong> ${booking.checkOut.toDateString()}</p>
                    <p><strong>Nights:</strong> ${booking.nights}</p>
                    ` : `
                    <p><strong>Items:</strong> ${foodOrder.items.map(i => `${i.name} (x${i.quantity})`).join(", ")}</p>
                    <p><strong>Address:</strong> ${foodOrder.address}</p>
                    `}
                    <p><strong>Amount Paid:</strong> ₹${item.amount || item.totalAmount}</p>
                    <p><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
                  </div>
                  
                  <p>We look forward to serving you!</p>
                </div>
                <div class="footer">
                  <p>&copy; 2026 S.S Grand Resort. Ramapuram Beach Road, Chirala.</p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `;

        await sendEmail({
          email: item.email,
          subject: booking ? "✅ Booking Confirmed — S.S Grand Resort" : "✅ Food Order Confirmed — S.S Grand Resort",
          message: booking ? `Booking confirmed: ${booking.roomTitle}` : `Food order confirmed`,
          html: html,
        });
      }
    } catch (emailErr) {
      console.error("Confirmation email failed:", emailErr.message);
    }

    res.json({
      msg: "Payment verified successfully",
      paymentId: razorpay_payment_id,
      item: {
        id: item._id,
        type: booking ? "Booking" : "FoodOrder",
        title: item.roomTitle || "Food Order",
        guestName: item.guestName,
        status: item.status,
        amount: item.amount || item.totalAmount,
      },
    });
  } catch (err) {
    console.error("Verify payment error:", err.message);
    res.status(500).json({ msg: "Server error during payment verification" });
  }
};

// ─── Get Payment Status (DB) ───────────────────────────────────────────────────
exports.getPaymentStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const payment = await Payment.findOne({ bookingId }).sort({ createdAt: -1 });

    if (!payment) {
      return res.status(404).json({ msg: "No payment found for this booking" });
    }

    res.json(payment);
  } catch (err) {
    console.error("Get payment status error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

// ─── Real-time Order Status from Razorpay API ──────────────────────────────────
// Used for polling: frontend calls this every few seconds to get live payment state.
exports.getOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({ msg: "Order ID is required" });
    }

    let razorpay;
    try {
      razorpay = getRazorpay();
    } catch (err) {
      return res.status(503).json({ msg: err.message });
    }

    // Fetch order details from Razorpay
    const order = await razorpay.orders.fetch(orderId);

    if (!order) {
      return res.status(404).json({ msg: "Order not found on Razorpay" });
    }

    // Also check our local DB
    const payment = await Payment.findOne({ razorpayOrderId: orderId }).sort({ createdAt: -1 });

    res.json({
      orderId: order.id,
      status: order.status || "unknown",           // "created" | "attempted" | "paid"
      amount: order.amount || 0,           // in paise
      amountPaid: order.amount_paid || 0,
      amountDue: order.amount_due || 0,
      currency: order.currency || "INR",
      receipt: order.receipt || "",
      attempts: order.attempts || 0,
      // Our DB record status
      dbStatus: payment ? payment.status : "Not Found",
      razorpayPaymentId: payment ? payment.razorpayPaymentId : null,
    });
  } catch (err) {
    console.error("Get order status error:", err.message);
    // Don't expose internal error details
    res.status(500).json({ msg: "Failed to fetch order status", error: err.message });
  }
};

// ─── Force Success (Dev Bypass) ────────────────────────────────────────────────
exports.forceSuccess = async (req, res) => {
  console.log("Force success request received:", req.body);
  try {
    const { bookingId, foodOrderId } = req.body;
    const idToTry = bookingId || foodOrderId;
    
    let item = null;
    
    // Try Booking first
    item = await Booking.findByIdAndUpdate(idToTry, { status: "Paid" }, { new: true });
    console.log("Booking search result:", item ? "FOUND" : "NOT FOUND");
    
    // If not found, try FoodOrder
    if (!item) {
      item = await FoodOrder.findByIdAndUpdate(idToTry, { status: "Paid" }, { new: true });
      console.log("FoodOrder search result:", item ? "FOUND" : "NOT FOUND");
    }
    
    if (!item) {
      console.log("CRITICAL: ID not found in either collection:", idToTry);
      return res.status(404).json({ msg: "Payment Item not found in database. Please check if ID exists." });
    }

    res.json({
      msg: "FORCE SUCCESS: Marked as Paid",
      paymentId: "DEV_BYPASS_" + Date.now(),
      item: {
        id: item._id,
        title: item.roomTitle || "Food Order",
        guestName: item.guestName,
        status: item.status
      }
    });
  } catch (err) {
    res.status(500).json({ msg: "Bypass failed", error: err.message });
  }
};
