const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'songs.json');

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const FIELDS = {
  title: { required: true, valid: isNonEmptyString, message: 'title must be a non-empty string' },
  artist: { required: true, valid: isNonEmptyString, message: 'artist must be a non-empty string' },
  genre: { required: false, valid: isNonEmptyString, message: 'genre must be a non-empty string' },
  durationSec: {
    required: false,
    valid: (value) => Number.isInteger(value) && value > 0,
    message: 'durationSec must be an integer greater than 0',
  },
};

function validate(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  for (const [name, rule] of Object.entries(FIELDS)) {
    const value = body[name];
    if (value === undefined) {
      if (rule.required && !partial) {
        errors.push(`${name} is required`);
      }
    } else if (!rule.valid(value)) {
      errors.push(rule.message);
    } else {
      data[name] = value;
    }
  }

  return { errors, data };
}

async function writeAll(songs) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(songs, null, 2));
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    throw error;
  }
}

async function findAll({ artist } = {}) {
  const songs = await readAll();
  if (artist === undefined) {
    return songs;
  }
  const wanted = String(artist).toLowerCase();
  return songs.filter((song) => song.artist.toLowerCase() === wanted);
}

async function findById(id) {
  const songs = await readAll();
  return songs.find((song) => song.id === id) ?? null;
}

async function create(data) {
  const now = new Date().toISOString();
  const song = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
  const songs = await readAll();
  songs.push(song);
  await writeAll(songs);
  return song;
}

async function replace(id, data) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);
  if (index === -1) {
    return null;
  }
  const old = songs[index];
  songs[index] = { id: old.id, ...data, createdAt: old.createdAt, updatedAt: new Date().toISOString() };
  await writeAll(songs);
  return songs[index];
}

async function update(id, data) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);
  if (index === -1) {
    return null;
  }
  songs[index] = { ...songs[index], ...data, updatedAt: new Date().toISOString() };
  await writeAll(songs);
  return songs[index];
}

async function remove(id) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);
  if (index === -1) {
    return false;
  }
  songs.splice(index, 1);
  await writeAll(songs);
  return true;
}

module.exports = { validate, findAll, findById, create, replace, update, remove };
