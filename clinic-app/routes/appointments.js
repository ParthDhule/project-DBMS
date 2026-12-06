/**
 * routes/appointments.js - REST API Routes for Appointments CRUD
 *
 * Uses a SQL INNER JOIN with `patients` and `doctors` so the frontend
 * displays human-readable patient and doctor names alongside appointment details.
 */

const express = require('express');
const router = express.Router();
const pool = require('../db');
const {
  isNonEmptyString,
  isPositiveInt,
  ALLOWED_STATUSES,
} = require('./validators');

// Validate appointment payload for POST and PUT
function validateAppointmentBody(body) {
  const errors = [];
  if (!isPositiveInt(body.patient_id)) {
    errors.push('Valid patient selection is required.');
  }
  if (!isPositiveInt(body.doctor_id)) {
    errors.push('Valid doctor selection is required.');
  }
  if (!isNonEmptyString(body.appointment_date)) {
    errors.push('Appointment date is required.');
  }
  if (!isNonEmptyString(body.appointment_time)) {
    errors.push('Appointment time is required.');
  }
  if (!isNonEmptyString(body.reason)) {
    errors.push('Reason for visit is required.');
  }
  if (!ALLOWED_STATUSES.includes(body.status)) {
    errors.push('Status must be Scheduled, Completed, or Cancelled.');
  }
  return errors;
}

// GET /api/appointments - Fetch all appointments with SQL JOIN (optional ?search= by patient or doctor name)
router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    let sql = `
      SELECT
        a.appointment_id,
        a.patient_id,
        p.name AS patient_name,
        a.doctor_id,
        d.name AS doctor_name,
        d.specialization AS doctor_specialization,
        a.appointment_date,
        a.appointment_time,
        a.reason,
        a.status
      FROM appointments a
      INNER JOIN patients p ON a.patient_id = p.patient_id
      INNER JOIN doctors d ON a.doctor_id = d.doctor_id
    `;
    const params = [];

    if (search) {
      sql += ' WHERE p.name LIKE ? OR d.name LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC, a.appointment_id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/appointments - Create a new appointment
router.post('/', async (req, res, next) => {
  try {
    const errors = validateAppointmentBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const {
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason,
      status,
    } = req.body;

    const sql = `
      INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [
      Number(patient_id),
      Number(doctor_id),
      appointment_date.trim(),
      appointment_time.trim(),
      reason.trim(),
      status,
    ]);

    const [created] = await pool.query(
      `
      SELECT
        a.appointment_id, a.patient_id, p.name AS patient_name,
        a.doctor_id, d.name AS doctor_name, d.specialization AS doctor_specialization,
        a.appointment_date, a.appointment_time, a.reason, a.status
      FROM appointments a
      INNER JOIN patients p ON a.patient_id = p.patient_id
      INNER JOIN doctors d ON a.doctor_id = d.doctor_id
      WHERE a.appointment_id = ?
      `,
      [result.insertId]
    );

    res.status(201).json({
      message: 'Appointment scheduled successfully.',
      data: created[0],
    });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        error: 'Selected patient or doctor does not exist.',
      });
    }
    next(err);
  }
});

// PUT /api/appointments/:id - Update an existing appointment
router.put('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!isPositiveInt(id)) {
      return res.status(400).json({ error: 'Invalid appointment ID.' });
    }

    const errors = validateAppointmentBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const {
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason,
      status,
    } = req.body;

    const sql = `
      UPDATE appointments
      SET patient_id = ?, doctor_id = ?, appointment_date = ?, appointment_time = ?, reason = ?, status = ?
      WHERE appointment_id = ?
    `;
    const [result] = await pool.query(sql, [
      Number(patient_id),
      Number(doctor_id),
      appointment_date.trim(),
      appointment_time.trim(),
      reason.trim(),
      status,
      Number(id),
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    const [updated] = await pool.query(
      `
      SELECT
        a.appointment_id, a.patient_id, p.name AS patient_name,
        a.doctor_id, d.name AS doctor_name, d.specialization AS doctor_specialization,
        a.appointment_date, a.appointment_time, a.reason, a.status
      FROM appointments a
      INNER JOIN patients p ON a.patient_id = p.patient_id
      INNER JOIN doctors d ON a.doctor_id = d.doctor_id
      WHERE a.appointment_id = ?
      `,
      [Number(id)]
    );

    res.json({
      message: 'Appointment updated successfully.',
      data: updated[0],
    });
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        error: 'Selected patient or doctor does not exist.',
      });
    }
    next(err);
  }
});

// DELETE /api/appointments/:id - Delete an appointment
router.delete('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!isPositiveInt(id)) {
      return res.status(400).json({ error: 'Invalid appointment ID.' });
    }

    const [result] = await pool.query(
      'DELETE FROM appointments WHERE appointment_id = ?',
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    res.json({ message: 'Appointment deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

