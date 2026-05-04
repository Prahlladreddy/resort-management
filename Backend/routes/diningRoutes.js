const express = require("express");
const router = express.Router();
const { createFoodOrder } = require("../controllers/diningController");
const auth = require("../middleware/auth");

router.post("/create-order", auth, createFoodOrder);

module.exports = router;
