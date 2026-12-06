/**
 * routes/patients.js - REST API Routes for Patients CRUD
 *
 * All SQL queries use `?` placeholders (parameterized queries) to prevent
 * SQL injection attacks.
 */

const express = require('express');
const router = express.Router();
const pool = require('../db');
const {
  isNonEmptyString,
  isValidAge,
  isValidPhone,
  isPositiveInt,
  ALLOWED_GENDERS,
} = require('./validators');

// Validate patient payload for POST and PUT
function validatePatientBody(body) {
  const errors = [];
  if (!isNonEmptyString(body.name)) errors.push('Name is required.');
  if (!isValidAge(body.age)) errors.push('Age must be an integer between 0 and 120.');
  if (!ALLOWED_GENDERS.includes(body.gender)) {
    errors.push('Gender must be Male, Female, or Other.');
  }
  if (!isValidPhone(body.phone)) {
    errors.push('Phone must be a valid 10 to 15 digit number.');
  }
  if (!isNonEmptyString(body.address)) errors.push('Address is required.');
  return errors;
}

// GET /api/patients - Fetch all patients (with optional ?search= filter by name)
router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    let sql = `
      SELECT patient_id, name, age, gender, phone, address, created_at
      FROM patients
    `;
    const params = [];

    if (search) {
      sql += ' WHERE name LIKE ?';
      params.push(`%${search}%`);
    }

    sql += ' ORDER BY patient_id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/patients - Add a new patient
router.post('/', async (req, res, next) => {
  try {
    const errors = validatePatientBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const { name, age, gender, phone, address } = req.body;
    const sql = `
      INSERT INTO patients (name, age, gender, phone, address)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [
      name.trim(),
      Number(age),
      gender,
      phone.trim(),
      address.trim(),
    ]);

    const [created] = await pool.query(
      'SELECT patient_id, name, age, gender, phone, address, created_at FROM patients WHERE patient_id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'Patient added successfully.',
      data: created[0],
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/patients/:id - Update an existing patient
router.put('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!isPositiveInt(id)) {
      return res.status(400).json({ error: 'Invalid patient ID.' });
    }

    const errors = validatePatientBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const { name, age, gender, phone, address } = req.body;
    const sql = `
      UPDATE patients
      SET name = ?, age = ?, gender = ?, phone = ?, address = ?
      WHERE patient_id = ?
    `;
    const [result] = await pool.query(sql, [
      name.trim(),
      Number(age),
      gender,
      phone.trim(),
      address.trim(),
      Number(id),
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    const [updated] = await pool.query(
      'SELECT patient_id, name, age, gender, phone, address, created_at FROM patients WHERE patient_id = ?',
      [Number(id)]
    );

    res.json({
      message: 'Patient updated successfully.',
      data: updated[0],
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/patients/:id - Delete a patient (cascades to appointments)
router.delete('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!isPositiveInt(id)) {
      return res.status(400).json({ error: 'Invalid patient ID.' });
    }

    const [result] = await pool.query(
      'DELETE FROM patients WHERE patient_id = ?',
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    res.json({ message: 'Patient deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

