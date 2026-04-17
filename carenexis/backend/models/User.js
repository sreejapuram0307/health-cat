const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  email:          { type: String, required: true, unique: true, lowercase: true },
  password:       { type: String, required: true },
  role:           { type: String, enum: ['senior', 'caregiver', 'doctor'], required: true },
  caregiverEmail: { type: String, lowercase: true, default: '' }, // seniors only
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
