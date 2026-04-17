require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes     = require('./routes/auth');
const vitalsRoutes   = require('./routes/vitals');
const patientsRoutes = require('./routes/patients');

const app = express();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(express.json());

app.use('/api/auth',     authRoutes);
app.use('/api/vitals',   vitalsRoutes);
app.use('/api/patients', patientsRoutes);

app.get('/', (req, res) => res.json({ message: 'CareNexis API running.' }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected.');
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.error('MongoDB connection error:', err));
