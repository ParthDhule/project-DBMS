/**
 * routes/dashboard.js - REST API Route for Dashboard Statistics
 *
 * Returns aggregate counts (total patients, doctors, appointments) and a
 * GROUP BY query showing appointments per doctor.
 */

const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/dashboard/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [[patientCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM patients'
    );
    const [[doctorCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM doctors'
    );
    const [[appointmentCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM appointments'
    );

    // GROUP BY query: appointments per doctor (includes doctors with 0 appointments)
    const [appointmentsPerDoctor] = await pool.query(`
      SELECT
        d.doctor_id,
        d.name AS doctor_name,
        d.specialization,
        COUNT(a.appointment_id) AS total_appointments,
        SUM(CASE WHEN a.status = 'Scheduled' THEN 1 ELSE 0 END) AS scheduled_count,
        SUM(CASE WHEN a.status = 'Completed' THEN 1 ELSE 0 END) AS completed_count,
        SUM(CASE WHEN a.status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_count
      FROM doctors d
      LEFT JOIN appointments a ON d.doctor_id = a.doctor_id
      GROUP BY d.doctor_id, d.name, d.specialization
      ORDER BY total_appointments DESC, d.name ASC
    `);

    res.json({
      totals: {
        patients: patientCount.total,
        doctors: doctorCount.total,
        appointments: appointmentCount.total,
      },
      appointmentsPerDoctor,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

