const express = require('express');
const auth = require('../middleware/auth');
const Vitals = require('../models/Vitals');

const router = express.Router();

// POST /api/vitals  — save or update latest vitals (senior only)
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'senior') {
    return res.status(403).json({ message: 'Only seniors can submit vitals.' });
  }
  try {
    const { heartRate, bp, spo2, glucose, temperature } = req.body;
    // Upsert: one record per user (latest reading)
    const vitals = await Vitals.findOneAndUpdate(
      { userId: req.user.id },
      { heartRate, bp, spo2, glucose, temperature },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json({ message: 'Vitals saved.', vitals });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/vitals/me  — get own vitals (senior)
router.get('/me', auth, async (req, res) => {
  try {
    const vitals = await Vitals.findOne({ userId: req.user.id });
    res.json({ vitals: vitals || null });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/vitals/patient/:userId  — caregiver or doctor reads a patient's vitals
router.get('/patient/:userId', auth, async (req, res) => {
  if (!['caregiver', 'doctor'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  try {
    const vitals = await Vitals.findOne({ userId: req.params.userId });
    res.json({ vitals: vitals || null });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/vitals/patients  — doctor/caregiver gets all patients with vitals
router.get('/patients', auth, async (req, res) => {
  if (!['caregiver', 'doctor'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  try {
    const User = require('../models/User');
    const patients = await User.find({ role: 'senior' }).select('-password');
    const vitalsAll = await Vitals.find({ userId: { $in: patients.map(p => p._id) } });
    const vitalsMap = Object.fromEntries(vitalsAll.map(v => [v.userId.toString(), v]));
    const result = patients.map(p => ({
      ...p.toObject(),
      vitals: vitalsMap[p._id.toString()] || null,
    }));
    res.json({ patients: result });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
