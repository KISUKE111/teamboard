// Each function returns a clean value or throws a 400 error.
const { AppError } = require('../middleware/errors');

function readText(value, label, maxLength) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) {
    throw new AppError(400, `${label} is required`);
  }
  if (text.length > maxLength) {
    throw new AppError(400, `${label} can have at most ${maxLength} characters`);
  }
  return text;
}

function readDescription(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  return readText(value, 'Description', 10000);
}

function readEmail(value) {
  const email = readText(value, 'Email', 100).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, 'Email is not valid');
  }
  return email;
}

function readPassword(value) {
  if (typeof value !== 'string' || value.length < 8) {
    throw new AppError(400, 'Password must have at least 8 characters');
  }
  return value;
}

function readDate(value, label) {
  const date = new Date(`${value}T00:00:00Z`);
  const isRealDate =
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    // JavaScript turns 2026-02-30 into 2026-03-02, so we compare the result.
    date.toISOString().startsWith(value);
  if (!isRealDate) {
    throw new AppError(400, `${label} must be a real date like 2026-01-31`);
  }
  return value;
}

function readChoice(value, label, choices) {
  if (!choices.includes(value)) {
    throw new AppError(400, `${label} must be one of: ${choices.join(', ')}`);
  }
  return value;
}

function readPercent(value) {
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    throw new AppError(400, 'Progress must be a whole number from 0 to 100');
  }
  return value;
}

const PAGE_SIZE = 20;

// How many rows a list may return. "Show more" in the UI asks for 20 more.
function readLimit(value) {
  if (value === undefined) {
    return PAGE_SIZE;
  }
  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
    throw new AppError(400, 'Limit must be a whole number from 1 to 1000');
  }
  return limit;
}

// An id from the address after the question mark, for example ?taskId=5. It may be missing.
function readOptionalId(value, label) {
  if (value === undefined || value === '') {
    return null;
  }
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(400, `${label} must be a positive number`);
  }
  return id;
}

// Labels are saved in small letters, so "Bug" and "bug" are the same label.
function readLabels(value) {
  if (!Array.isArray(value) || value.length > 10) {
    throw new AppError(400, 'Labels must be a list with at most 10 names');
  }
  const names = value.map((name) => readText(name, 'Label', 30).toLowerCase());
  return [...new Set(names)]; // a Set removes names that appear twice
}

module.exports = {
  readText,
  readDescription,
  readEmail,
  readPassword,
  readDate,
  readChoice,
  readPercent,
  readLimit,
  readOptionalId,
  readLabels,
};
