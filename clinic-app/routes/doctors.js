/**
 * routes/doctors.js - REST API Routes for Doctors CRUD
 *
 * Uses parameterized SQL queries and enforces unique email handling.
 */

const express = require('express');
const router = express.Router();
const pool = require('../db');
const {
  isNonEmptyString,
  isValidPhone,
  isValidEmail,
  isPositiveInt,
} = require('./validators');

// Validate doctor payload for POST and PUT
function validateDoctorBody(body) {
  const errors = [];
  if (!isNonEmptyString(body.name)) errors.push('Doctor name is required.');
  if (!isNonEmptyString(body.specialization)) {
    errors.push('Specialization is required.');
  }
  if (!isValidPhone(body.phone)) {
    errors.push('Phone must be a valid 10 to 15 digit number.');
  }
  if (!isValidEmail(body.email)) {
    errors.push('A valid email address is required.');
  }
  return errors;
}

// GET /api/doctors - Fetch all doctors (with optional ?search= filter by name)
router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    let sql = `
      SELECT doctor_id, name, specialization, phone, email
      FROM doctors
    `;
    const params = [];

    if (search) {
      sql += ' WHERE name LIKE ?';
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY doctor_id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/doctors - Add a new doctor
router.post('/', async (req, res, next) => {
  try {
    const errors = validateDoctorBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const { name, specialization, phone, email } = req.body;
    const sql = `
      INSERT INTO doctors (name, specialization, phone, email)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [
      name.trim(),
      specialization.trim(),
      phone.trim(),
      email.trim().toLowerCase(),
    ]);

    const [created] = await pool.query(
      'SELECT doctor_id, name, specialization, phone, email FROM doctors WHERE doctor_id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'Doctor added successfully.',
      data: created[0],
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A doctor with this email already exists.' });
    }
    next(err);
  }
});

// PUT /api/doctors/:id - Update an existing doctor
router.put('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!isPositiveInt(id)) {
      return res.status(400).json({ error: 'Invalid doctor ID.' });
    }

    const errors = validateDoctorBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const { name, specialization, phone, email } = req.body;
    const sql = `
      UPDATE doctors
      SET name = ?, specialization = ?, phone = ?, email = ?
      WHERE doctor_id = ?
    `;
    const [result] = await pool.query(sql, [
      name.trim(),
      specialization.trim(),
      phone.trim(),
      email.trim().toLowerCase(),
      Number(id),
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    const [updated] = await pool.query(
      'SELECT doctor_id, name, specialization, phone, email FROM doctors WHERE doctor_id = ?',
      [Number(id)]
    );

    res.json({
      message: 'Doctor updated successfully.',
      data: updated[0],
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Another doctor with this email already exists.' });
    }
    next(err);
  }
});

// DELETE /api/doctors/:id - Delete a doctor (cascades to appointments)
router.delete('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!isPositiveInt(id)) {
      return res.status(400).json({ error: 'Invalid doctor ID.' });
    }

    const [result] = await pool.query(
      'DELETE FROM doctors WHERE doctor_id = ?',
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    res.json({ message: 'Doctor deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

