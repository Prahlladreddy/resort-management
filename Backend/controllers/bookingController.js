const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Room = require("../models/Room");

// Check room availability for given dates
exports.checkAvailability = async (req, res) => {
  try {
    const { checkIn, checkOut, guests } = req.body;

    if (!checkIn || !checkOut) {
      return res.status(400).json({ msg: "Check-in and check-out dates are required" });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ msg: "Check-out must be after check-in" });
    }

    // Get all rooms
    const allRooms = await Room.find();

    // For each room type, count how many are booked (overlapping dates with Pending/Paid status)
    const availableRooms = [];

    for (const room of allRooms) {
      // Filter by capacity if guests specified
      if (guests && room.capacity < parseInt(guests)) {
        continue;
      }

      // Count overlapping bookings for this room type
      const overlappingBookings = await Booking.countDocuments({
        roomId: room.id,
        status: { $in: ["Pending", "Paid"] },
        checkIn: { $lt: checkOutDate },
        checkOut: { $gt: checkInDate }
      });

      const availableCount = room.totalRooms - overlappingBookings;

      if (availableCount > 0) {
        availableRooms.push({
          ...room.toObject(),
          availableCount
        });
      }
    }

    res.json({ available: availableRooms, checkIn, checkOut });
  } catch (err) {
    console.error("Availability check error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

// Create a new booking
exports.createBooking = async (req, res) => {
  try {
    const { roomId, guestName, email, phone, checkIn, checkOut, guests, userId } = req.body;

    console.log("Booking request received:", { roomId, guestName, email, checkIn, checkOut, userId });

    // Validate required fields
    if (!roomId || !guestName || !email || !phone || !checkIn || !checkOut) {
      const missing = { roomId:!!roomId, guestName:!!guestName, email:!!email, phone:!!phone, checkIn:!!checkIn, checkOut:!!checkOut };
      console.log("Missing fields:", missing);
      return res.status(400).json({ msg: "All fields are required", missingFields: missing });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
      return res.status(400).json({ msg: "Invalid date format provided" });
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ msg: "Check-out must be after check-in" });
    }

    // Find the room
    const room = await Room.findOne({ id: roomId });
    if (!room) {
      console.error("Room not found for ID:", roomId);
      return res.status(404).json({ msg: "Room not found. Please select a valid room." });
    }

    // Check availability
    const overlappingBookings = await Booking.countDocuments({
      roomId: roomId,
      status: { $in: ["Pending", "Paid"] },
      checkIn: { $lt: checkOutDate },
      checkOut: { $gt: checkInDate }
    });

    if (overlappingBookings >= room.totalRooms) {
      return res.status(400).json({ msg: "No rooms available for the selected dates" });
    }

    // Calculate nights and amount
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    
    // Safety check for pricing
    const price = room.priceNumeric || 0;
    const subtotal = price * nights;
    const gst = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + gst;

    if (isNaN(totalAmount)) {
      console.error("Pricing calculation resulted in NaN:", { price, nights, subtotal });
      return res.status(500).json({ msg: "Pricing calculation error. Please contact support." });
    }

    // Validate userId for Mongoose
    let validUserId = undefined;
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      validUserId = userId;
    }

    // Create booking
    const booking = new Booking({
      userId: validUserId,
      roomId: room.id,
      roomTitle: room.title,
      guestName,
      email,
      phone,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: guests ? parseInt(guests) : 2,
      nights,
      amount: totalAmount,
      status: "Pending"
    });

    await booking.save();
    console.log("Booking saved successfully:", booking._id);

    res.status(201).json({
      msg: "Booking created successfully",
      booking: {
        id: booking._id,
        roomTitle: booking.roomTitle,
        guestName: booking.guestName,
        email: booking.email,
        phone: booking.phone,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        nights: booking.nights,
        amount: booking.amount,
        status: booking.status
      }
    });
  } catch (err) {
    console.error("Create booking error details:", err);
    res.status(500).json({ 
      msg: "Server error during booking creation", 
      details: err.message
    });
  }
};

// Get booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ msg: "Booking not found" });
    }
    res.json(booking);
  } catch (err) {
    console.error("Get booking error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};
