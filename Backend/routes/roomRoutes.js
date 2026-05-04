const express = require("express");
const router = express.Router();
const Room = require("../models/Room");
const {
  checkAvailability,
} = require("../controllers/bookingController");

// GET all rooms
router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/rooms/check-availability
router.post("/check-availability", checkAvailability);

// GET a specific room by its custom ID (e.g., 'ac-standard')
router.get("/:id", async (req, res) => {
  try {
    const room = await Room.findOne({ id: req.params.id });
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

