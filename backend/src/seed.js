import "dotenv/config";
import bcrypt from "bcryptjs";
import db from "./db.js";
import { BOOKS } from "./data/books.js";
import { SAMPLE } from "./data/sampleVerses.js";

function toDateStr(d) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
}

console.log("🌱 Seed en cours...");

const insertBook = db.prepare(`
  INSERT INTO books (code, nameFr, nameEn, testament, "order") VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(code) DO NOTHING
`);
for (const b of BOOKS) insertBook.run(b.code, b.nameFr, b.nameEn, b.testament, b.order);
console.log(`✔ ${BOOKS.length} livres créés.`);

const versions = [
  { code: "LSG", name: "Louis Segond 1910", language: "fr", isPublicDomain: 1 },
  { code: "KJV", name: "King James Version", language: "en", isPublicDomain: 1 },
  { code: "S21", name: "Segond 21", language: "fr", isPublicDomain: 0 },
  { code: "PDV", name: "Parole de Vie", language: "fr", isPublicDomain: 0 },
  { code: "SEM", name: "Bible du Semeur", language: "fr", isPublicDomain: 0 },
];
const insertVersion = db.prepare(`
  INSERT INTO versions (code, name, language, isPublicDomain) VALUES (?, ?, ?, ?)
  ON CONFLICT(code) DO NOTHING
`);
for (const v of versions) insertVersion.run(v.code, v.name, v.language, v.isPublicDomain);
console.log(`✔ ${versions.length} versions créées (S21/PDV/SEM sont vides — à importer via l'admin).`);

const getVersion = db.prepare("SELECT * FROM versions WHERE code = ?");
const getBook = db.prepare("SELECT * FROM books WHERE code = ?");
const upsertChapter = db.prepare(`
  INSERT INTO chapters (bookId, number) VALUES (?, ?)
  ON CONFLICT(bookId, number) DO UPDATE SET number = excluded.number
`);
const getChapter = db.prepare("SELECT * FROM chapters WHERE bookId = ? AND number = ?");
const upsertVerse = db.prepare(`
  INSERT INTO verses (number, text, chapterId, versionId) VALUES (?, ?, ?, ?)
  ON CONFLICT(chapterId, versionId, number) DO UPDATE SET text = excluded.text
`);

for (const [versionCode, books] of Object.entries(SAMPLE)) {
  const version = getVersion.get(versionCode);
  for (const [bookCode, chapters] of Object.entries(books)) {
    const book = getBook.get(bookCode);
    for (const [chapterNum, verses] of Object.entries(chapters)) {
      upsertChapter.run(book.id, Number(chapterNum));
      const chapter = getChapter.get(book.id, Number(chapterNum));
      for (const v of verses) upsertVerse.run(v.number, v.text, chapter.id, version.id);
    }
  }
}
console.log("✔ Versets d'exemple insérés (Genèse 1, Psaume 23, Jean 1 & 3).");

const adminEmail = "admin@compassionday.local";
const existing = db.prepare("SELECT * FROM users WHERE email = ?").get(adminEmail);
if (!existing) {
  const hashed = bcrypt.hashSync("ChangeMoi123!", 10);
  db.prepare("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)").run(
    adminEmail, hashed, "Super Admin", "superadmin"
  );
  console.log(`✔ Compte admin créé → ${adminEmail} / ChangeMoi123!  (⚠️ à changer)`);
}

const today = toDateStr(new Date());
const existingDaily = db.prepare("SELECT * FROM daily_content WHERE date = ?").get(today);
if (!existingDaily) {
  db.prepare(`
    INSERT INTO daily_content (date, message, prayer, verseRef, verseText, published)
    VALUES (?, ?, ?, ?, ?, 1)
  `).run(
    today,
    "Aujourd'hui, souviens-toi que Dieu prend soin de toi comme un berger prend soin de son troupeau. Quelles que soient les vallées que tu traverses, tu n'es pas seul.",
    "Seigneur, merci pour ta fidélité. Je te confie cette journée, mes projets et mes inquiétudes. Guide mes pas et remplis mon cœur de ta paix. Amen.",
    "Psaume 23:1",
    "L'Éternel est mon berger: je ne manquerai de rien."
  );
  console.log("✔ Message du jour d'exemple créé.");
}

console.log("🌱 Seed terminé !");
