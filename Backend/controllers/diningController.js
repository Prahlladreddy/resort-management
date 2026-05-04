const FoodOrder = require("../models/FoodOrder");
const Razorpay = require("razorpay");

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials missing");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

// @desc    Create a pending food order and Razorpay order
// @route   POST /api/dining/create-order
// @access  Public
exports.createFoodOrder = async (req, res) => {
  try {
    const { items, totalAmount, guestName, email, phone, address } = req.body;

    if (!items || !totalAmount || !guestName || !email || !phone || !address) {
      return res.status(400).json({ msg: "Please provide all required order details" });
    }

    const newOrder = new FoodOrder({
      userId: req.user ? req.user.id : null,
      items,
      totalAmount,
      guestName,
      email,
      phone,
      address,
      status: "Pending",
    });

    // Create Razorpay order
    let razorpay;
    try {
      razorpay = getRazorpay();
    } catch (err) {
      console.error("Razorpay init error:", err.message);
      return res.status(503).json({ msg: err.message });
    }

    const options = {
      amount: Math.round(totalAmount * 100), // amount in the smallest currency unit (paise)
      currency: "INR",
      receipt: `food_order_${Date.now()}`,
    };

    try {
      const rzpOrder = await razorpay.orders.create(options);
      newOrder.razorpayOrderId = rzpOrder.id;
      await newOrder.save();

      res.status(201).json({
        msg: "Food order created successfully",
        foodOrderId: newOrder._id,
        razorpayOrderId: rzpOrder.id,
      });
    } catch (err) {
      console.error("Razorpay order creation error:", err);
      return res.status(500).json({ msg: "Razorpay order creation failed", error: err.message });
    }
  } catch (err) {
    console.error("Food order error:", err);
    res.status(500).json({ msg: "Server error during food order creation", error: err.message });
  }
};
