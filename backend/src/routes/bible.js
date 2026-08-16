import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/versions", (req, res) => {
  const versions = db.prepare("SELECT * FROM versions WHERE active = 1").all();
  res.json(versions);
});

router.get("/books", (req, res) => {
  const books = db.prepare('SELECT * FROM books ORDER BY "order" ASC').all();
  res.json(books);
});

router.get("/:versionCode/:bookCode/:chapterNumber", (req, res) => {
  const { versionCode, bookCode, chapterNumber } = req.params;

  const version = db.prepare("SELECT * FROM versions WHERE code = ?").get(versionCode.toUpperCase());
  if (!version) return res.status(404).json({ error: "Version non trouvée." });

  const book = db.prepare("SELECT * FROM books WHERE code = ?").get(bookCode.toUpperCase());
  if (!book) return res.status(404).json({ error: "Livre non trouvé." });

  const chapter = db
    .prepare("SELECT * FROM chapters WHERE bookId = ? AND number = ?")
    .get(book.id, Number(chapterNumber));
  if (!chapter) return res.status(404).json({ error: "Chapitre non trouvé." });

  const verses = db
    .prepare("SELECT number, text FROM verses WHERE chapterId = ? AND versionId = ? ORDER BY number ASC")
    .all(chapter.id, version.id);

  res.json({
    book: { code: book.code, nameFr: book.nameFr, nameEn: book.nameEn },
    chapterNumber: chapter.number,
    version: { code: version.code, name: version.name },
    verses,
  });
});

router.get("/:bookCode/chapters-count", (req, res) => {
  const book = db.prepare("SELECT * FROM books WHERE code = ?").get(req.params.bookCode.toUpperCase());
  if (!book) return res.status(404).json({ error: "Livre non trouvé." });
  const { count } = db.prepare("SELECT COUNT(*) as count FROM chapters WHERE bookId = ?").get(book.id);
  res.json({ count });
});

export default router;
