// Sets up (or connects to) the SQLite database and runs the schema on startup.
// Using better-sqlite3: synchronous API, no callback/promise noise, well suited
// to a small app like this.

const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'taskflow.db');
const SCHEMA_PATH = path.join(__dirname, '..', 'schema.sql');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Apply schema (idempotent - all CREATE TABLE IF NOT EXISTS)
const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schema);

module.exports = db;
