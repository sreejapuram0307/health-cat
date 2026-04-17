const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Vitals = require('../models/Vitals');

const router = express.Router();

// GET /api/patients/mine
// Caregiver: returns seniors whose caregiverEmail matches this caregiver's email
// Doctor: returns all seniors
router.get('/mine', auth, async (req, res) => {
  if (!['caregiver', 'doctor'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  try {
    const me = await User.findById(req.user.id).select('email');
    const query = req.user.role === 'caregiver'
      ? { role: 'senior', caregiverEmail: me.email }
      : { role: 'senior' };

    const patients = await User.find(query).select('-password');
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
