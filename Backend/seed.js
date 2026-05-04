const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Room = require("./models/Room");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const roomData = [
  // AC Rooms
  {
    id: "ac-standard",
    title: "Standard AC Room",
    description: "Our Standard AC Room offers a blend of comfort and elegance, perfect for couples or solo travelers. Featuring a plush king-size bed, private balcony with sea views, and modern amenities including air conditioning.",
    price: "₹12,500/night",
    priceNumeric: 12500,
    roomType: "AC",
    img: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1770&q=80",
    features: [
      { icon: "fas fa-snowflake", text: "Air Conditioning" },
      { icon: "fas fa-wifi", text: "Free High-Speed WiFi" },
      { icon: "fas fa-tv", text: "LED TV" },
      { icon: "fas fa-coffee", text: "Tea/Coffee Maker" },
      { icon: "fas fa-bed", text: "King Size Bed" }
    ],
  },
  {
    id: "ac-deluxe",
    title: "Deluxe AC Room",
    description: "Spacious room with premium furnishings, balcony, and enhanced air conditioning system. Ideal for those seeking extra comfort.",
    price: "₹15,000/night",
    priceNumeric: 15000,
    roomType: "AC",
    img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1770&q=80",
    features: [
      { icon: "fas fa-snowflake", text: "Premium Air Conditioning" },
      { icon: "fas fa-wifi", text: "High-Speed WiFi" },
      { icon: "fas fa-tv", text: "Smart TV" },
      { icon: "fas fa-balcony-empty", text: "Private Balcony" },
      { icon: "fas fa-lock", text: "Electronic Safe" }
    ],
  },
  {
    id: "ac-executive",
    title: "Executive AC Room",
    description: "Spacious executive room with premium furnishings, work desk, and superior air conditioning system. Perfect for business and leisure.",
    price: "₹16,250/night",
    priceNumeric: 16250,
    roomType: "AC",
    img: "https://tse1.mm.bing.net/th/id/OIP.vmqnv1xXaL10524QTooYsQHaE8?pid=Api&P=0&h=220",
    features: [
      { icon: "fas fa-snowflake", text: "Superior Air Conditioning" },
      { icon: "fas fa-wifi", text: "High-Speed WiFi" },
      { icon: "fas fa-tv", text: "50\" Smart TV" },
      { icon: "fas fa-briefcase", text: "Executive Work Desk" },
      { icon: "fas fa-bath", text: "Premium Toiletries" }
    ],
  },
  {
    id: "ac-suite",
    title: "Luxury AC Suite",
    description: "Ultimate luxury suite with separate living area, premium amenities, and advanced climate control. Experience the best of resort living.",
    price: "₹17,500/night",
    priceNumeric: 17500,
    roomType: "AC",
    img: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1770&q=80",
    features: [
      { icon: "fas fa-snowflake", text: "Advanced Climate Control" },
      { icon: "fas fa-wifi", text: "Premium WiFi" },
      { icon: "fas fa-tv", text: "65\" Smart TV" },
      { icon: "fas fa-couch", text: "Separate Living Area" },
      { icon: "fas fa-concierge-bell", text: "Room Service" }
    ],
  },
  {
    id: "ac-royal",
    title: "Royal AC Suite",
    description: "Exquisite royal suite with elegant furnishings, dining area, and premium climate control system. A truly regal experience.",
    price: "₹18,750/night",
    priceNumeric: 18750,
    roomType: "AC",
    img: "https://tse3.mm.bing.net/th/id/OIP.EHkOkOQcMloWfrd2qDWn9wHaE8?pid=Api&P=0&h=220",
    features: [
      { icon: "fas fa-snowflake", text: "Premium Climate Control" },
      { icon: "fas fa-wifi", text: "Ultra High-Speed WiFi" },
      { icon: "fas fa-tv", text: "70\" Smart TV" },
      { icon: "fas fa-utensils", text: "Private Dining Area" },
      { icon: "fas fa-bath", text: "Jacuzzi" }
    ],
  },
  {
    id: "ac-presidential",
    title: "Presidential AC Suite",
    description: "Our most exclusive suite featuring panoramic views, private pool, and unparalleled luxury with premium air conditioning.",
    price: "₹20,000/night",
    priceNumeric: 20000,
    roomType: "AC",
    img: "https://tse3.mm.bing.net/th/id/OIP.HdLBqx0hw7-Ip2W3k-sQpAHaE8?pid=Api&P=0&h=220",
    features: [
      { icon: "fas fa-snowflake", text: "Premium Climate Control" },
      { icon: "fas fa-wifi", text: "Ultra High-Speed WiFi" },
      { icon: "fas fa-tv", text: "75\" Smart TV" },
      { icon: "fas fa-swimming-pool", text: "Private Pool" },
      { icon: "fas fa-user-tie", text: "Butler Service" }
    ],
  },

  // Non-AC Rooms
  {
    id: "non-ac-standard",
    title: "Standard Non-AC Room",
    description: "Our Standard Non-AC Room offers a comfortable and affordable stay with essential amenities. Enjoy natural ventilation and a cozy atmosphere.",
    price: "₹10,000/night",
    priceNumeric: 10000,
    roomType: "Non-AC",
    img: "https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1770&q=80",
    features: [
      { icon: "fas fa-wind", text: "Natural Ventilation" },
      { icon: "fas fa-wifi", text: "Free WiFi" },
      { icon: "fas fa-tv", text: "32” LED TV" },
      { icon: "fas fa-fan", text: "Ceiling Fan" },
      { icon: "fas fa-bed", text: "Queen Bed" },
    ],
  },
  {
    id: "non-ac-deluxe",
    title: "Deluxe Non-AC Room",
    description: "Our Deluxe Non-AC Room offers more space and enhanced amenities with excellent natural ventilation. Featuring a private balcony and upgraded furnishings.",
    price: "₹12,000/night",
    priceNumeric: 12000,
    roomType: "Non-AC",
    img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1770&q=80",
    features: [
      { icon: "fas fa-wind", text: "Enhanced Ventilation" },
      { icon: "fas fa-wifi", text: "High-Speed WiFi" },
      { icon: "fas fa-tv", text: "43” Smart TV" },
      { icon: "fas fa-balcony-empty", text: "Private Balcony" },
      { icon: "fas fa-lock", text: "Electronic Safe" },
    ],
  },
  {
    id: "non-ac-executive",
    title: "Executive Non-AC Room",
    description: "Designed for business travelers and guests who appreciate extra space and premium amenities with natural ventilation.",
    price: "₹13,000/night",
    priceNumeric: 13000,
    roomType: "Non-AC",
    img: "https://www.tantofarbeach.in/wp-content/uploads/2024/01/non-ac-famil-suite-7.jpg",
    features: [
      { icon: "fas fa-wind", text: "Superior Ventilation" },
      { icon: "fas fa-wifi", text: "High-Speed WiFi" },
      { icon: "fas fa-tv", text: "50” Smart TV" },
      { icon: "fas fa-briefcase", text: "Executive Work Desk" },
      { icon: "fas fa-bath", text: "Luxury Bathroom" },
    ],
  },
  {
    id: "non-ac-suite",
    title: "Luxury Non-AC Suite",
    description: "Our Luxury Non-AC Suite offers spacious accommodation with a separate living area and premium amenities. Excellent natural ventilation.",
    price: "₹14,000/night",
    priceNumeric: 14000,
    roomType: "Non-AC",
    img: "https://images.unsplash.com/photo-1591084223999-988b6f9228c1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1770&q=80",
    features: [
      { icon: "fas fa-wind", text: "Premium Ventilation System" },
      { icon: "fas fa-wifi", text: "Premium WiFi" },
      { icon: "fas fa-tv", text: "55” Smart TV" },
      { icon: "fas fa-couch", text: "Separate Living Area" },
      { icon: "fas fa-concierge-bell", text: "Room Service" },
    ],
  },
  {
    id: "non-ac-royal",
    title: "Royal Non-AC Suite",
    description: "Our Royal Non-AC Suite exudes elegance with refined furnishings and private dining area. Premium ventilation system.",
    price: "₹15,000/night",
    priceNumeric: 15000,
    roomType: "Non-AC",
    img: "https://tse2.mm.bing.net/th/id/OIP.xQeQ8wdyuIzsRriI2hMnSgHaE8?pid=Api&P=0&h=220",
    features: [
      { icon: "fas fa-wind", text: "Premium Ventilation System" },
      { icon: "fas fa-wifi", text: "Ultra High-Speed WiFi" },
      { icon: "fas fa-tv", text: "65” Smart TV" },
      { icon: "fas fa-utensils", text: "Private Dining Area" },
      { icon: "fas fa-bath", text: "Bathtub" },
    ],
  },
  {
    id: "non-ac-presidential",
    title: "Presidential Non-AC Suite",
    description: "Our Presidential Non-AC Suite is the ultimate in luxury accommodation without air conditioning. Feature panoramic views and private terrace.",
    price: "₹16,000/night",
    priceNumeric: 16000,
    roomType: "Non-AC",
    img: "https://tse4.mm.bing.net/th/id/OIP.FgqjRk0znvazlQZjnP9VqAHaE7?pid=Api&P=0&h=220",
    features: [
      { icon: "fas fa-wind", text: "Premium Ventilation System" },
      { icon: "fas fa-wifi", text: "Ultra High-Speed WiFi" },
      { icon: "fas fa-tv", text: "65” Smart TV" },
      { icon: "fas fa-tree", text: "Private Terrace" },
      { icon: "fas fa-concierge-bell", text: "Butler Service" },
    ],
  },
];

const importData = async () => {
  try {
    await Room.deleteMany(); // Clear existing data to avoid duplicates
    await Room.insertMany(roomData);
    console.log("Data Imported Successfully! ✅");
    process.exit();
  } catch (error) {
    console.error("Error with data import ❌", error);
    process.exit(1);
  }
};

importData();
