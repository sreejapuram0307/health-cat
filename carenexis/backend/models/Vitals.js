const mongoose = require('mongoose');

const vitalsSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  heartRate:   { type: String, default: '' },
  bp:          { type: String, default: '' },
  spo2:        { type: String, default: '' },
  glucose:     { type: String, default: '' },
  temperature: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Vitals', vitalsSchema);
