import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, "..", "dev.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'admin',
  createdAt TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  language TEXT NOT NULL,
  isPublicDomain INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  nameFr TEXT NOT NULL,
  nameEn TEXT NOT NULL,
  testament TEXT NOT NULL,
  "order" INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS chapters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number INTEGER NOT NULL,
  bookId INTEGER NOT NULL REFERENCES books(id),
  UNIQUE(bookId, number)
);

CREATE TABLE IF NOT EXISTS verses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number INTEGER NOT NULL,
  text TEXT NOT NULL,
  chapterId INTEGER NOT NULL REFERENCES chapters(id),
  versionId INTEGER NOT NULL REFERENCES versions(id),
  UNIQUE(chapterId, versionId, number)
);

CREATE TABLE IF NOT EXISTS daily_content (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT UNIQUE NOT NULL,
  message TEXT NOT NULL,
  prayer TEXT NOT NULL,
  verseRef TEXT NOT NULL,
  verseText TEXT,
  published INTEGER NOT NULL DEFAULT 1,
  authorId INTEGER REFERENCES users(id),
  createdAt TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  topic TEXT,
  type TEXT NOT NULL DEFAULT 'video',
  mediaUrl TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 1,
  authorId INTEGER REFERENCES users(id),
  createdAt TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

export default db;
