/**
 * routes/validators.js - Shared Backend Input Validation Helpers
 *
 * Validates user input on the server side before any SQL query executes,
 * complementing frontend HTML5/JS validation.
 */

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidAge(value) {
  if (value === '' || value === null || value === undefined) return false;
  const num = Number(value);
  return Number.isInteger(num) && num >= 0 && num <= 120;
}

function isValidPhone(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  // Allow digits, spaces, hyphens, and an optional leading '+'
  if (!/^\+?[0-9\s-]+$/.test(trimmed)) return false;
  const digitsOnly = trimmed.replace(/\D/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

function isValidEmail(value) {
  if (typeof value !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isPositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

const ALLOWED_GENDERS = ['Male', 'Female', 'Other'];
const ALLOWED_STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

module.exports = {
  isNonEmptyString,
  isValidAge,
  isValidPhone,
  isValidEmail,
  isPositiveInt,
  ALLOWED_GENDERS,
  ALLOWED_STATUSES,
};

