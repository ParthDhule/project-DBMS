/**
 * server.js - Main Express Application Entry Point
 *
 * Serves the static vanilla HTML/CSS/JS frontend from `public/` and
 * mounts the REST API routes for patients, doctors, appointments, and dashboard.
 */

const path = require('path');
const express = require('express');
require('dotenv').config();

const patientsRouter = require('./routes/patients');
const doctorsRouter = require('./routes/doctors');
const appointmentsRouter = require('./routes/appointments');
const dashboardRouter = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON request bodies
app.use(express.json());

// Serve static frontend files (HTML, CSS, vanilla JS)
app.use(express.static(path.join(__dirname, 'public')));

// Mount REST API routes
app.use('/api/patients', patientsRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/dashboard', dashboardRouter);

// Catch-all 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Centralized error-handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error. Please check server logs and database connection.',
  });
});

app.listen(PORT, () => {
  console.log(`Clinic Records Management System running at http://localhost:${PORT}`);
});

