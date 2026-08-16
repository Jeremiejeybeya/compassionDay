import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import db from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data", "full-bible");

const FILES = {
  LSG: "lsg.json",
  KJV: "kjv.json",
};

function importVersion(versionCode, fileName) {
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    console.log(`⏭  ${fileName} introuvable, ${versionCode} ignoré.`);
    return;
  }

  const version = db.prepare("SELECT * FROM versions WHERE code = ?").get(versionCode);
  if (!version) {
    console.log(`⏭  Version ${versionCode} inconnue en base (lance "npm run seed" d'abord).`);
    return;
  }

  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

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

  let verseCount = 0;
  let bookCount = 0;

  const tx = db.transaction(() => {
    for (const [bookCode, chapters] of Object.entries(data)) {
      const book = getBook.get(bookCode);
      if (!book) {
        console.log(`  ⚠️  Livre inconnu ignoré : ${bookCode}`);
        continue;
      }
      bookCount++;
      for (const [chapterNum, verses] of Object.entries(chapters)) {
        upsertChapter.run(book.id, Number(chapterNum));
        const chapter = getChapter.get(book.id, Number(chapterNum));
        for (const v of verses) {
          upsertVerse.run(v.number, v.text, chapter.id, version.id);
          verseCount++;
        }
      }
    }
  });
  tx();

  console.log(`✔ ${versionCode} : ${bookCount} livres, ${verseCount} versets importés.`);
}

console.log("📖 Import de la Bible complète en cours (ça peut prendre quelques secondes)...");
for (const [code, file] of Object.entries(FILES)) {
  importVersion(code, file);
}
console.log("📖 Import terminé.");
