const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String, // 'LOGIN', 'LOGOUT', 'BOOK_ROOM', 'ORDER_FOOD'
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  details: {
    type: String,
    required: false
  }
});

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
