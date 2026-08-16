import { Router } from "express";
import bcrypt from "bcryptjs";
import db from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireRole("admin", "superadmin"));

router.get("/stats", (req, res) => {
  const versions = db.prepare("SELECT COUNT(*) c FROM versions").get().c;
  const books = db.prepare("SELECT COUNT(*) c FROM books").get().c;
  const verses = db.prepare("SELECT COUNT(*) c FROM verses").get().c;
  const dailyCount = db.prepare("SELECT COUNT(*) c FROM daily_content").get().c;
  const users = db.prepare("SELECT COUNT(*) c FROM users").get().c;
  res.json({ versions, books, verses, dailyCount, users });
});

router.get("/versions", (req, res) => {
  res.json(db.prepare("SELECT * FROM versions").all());
});

router.post("/versions", (req, res) => {
  const { code, name, language, isPublicDomain } = req.body;
  if (!code || !name || !language) {
    return res.status(400).json({ error: "code, name et language sont requis." });
  }
  try {
    const info = db
      .prepare("INSERT INTO versions (code, name, language, isPublicDomain) VALUES (?, ?, ?, ?)")
      .run(code.toUpperCase(), name, language, isPublicDomain ? 1 : 0);
    res.status(201).json(db.prepare("SELECT * FROM versions WHERE id = ?").get(info.lastInsertRowid));
  } catch (err) {
    res.status(409).json({ error: "Cette version existe déjà." });
  }
});

router.patch("/versions/:id", (req, res) => {
  const { active } = req.body;
  db.prepare("UPDATE versions SET active = ? WHERE id = ?").run(active ? 1 : 0, req.params.id);
  res.json(db.prepare("SELECT * FROM versions WHERE id = ?").get(req.params.id));
});

// POST /api/admin/verses/import
router.post("/verses/import", (req, res) => {
  const { versionCode, bookCode, chapterNumber, verses } = req.body;
  if (!versionCode || !bookCode || !chapterNumber || !Array.isArray(verses)) {
    return res.status(400).json({ error: "versionCode, bookCode, chapterNumber et verses[] sont requis." });
  }

  const version = db.prepare("SELECT * FROM versions WHERE code = ?").get(versionCode.toUpperCase());
  if (!version) return res.status(404).json({ error: "Version inconnue. Crée-la d'abord." });

  const book = db.prepare("SELECT * FROM books WHERE code = ?").get(bookCode.toUpperCase());
  if (!book) return res.status(404).json({ error: "Livre inconnu." });

  let chapter = db.prepare("SELECT * FROM chapters WHERE bookId = ? AND number = ?").get(book.id, Number(chapterNumber));
  if (!chapter) {
    const info = db.prepare("INSERT INTO chapters (bookId, number) VALUES (?, ?)").run(book.id, Number(chapterNumber));
    chapter = { id: info.lastInsertRowid };
  }

  const upsert = db.prepare(`
    INSERT INTO verses (number, text, chapterId, versionId) VALUES (?, ?, ?, ?)
    ON CONFLICT(chapterId, versionId, number) DO UPDATE SET text = excluded.text
  `);
  const tx = db.transaction((list) => {
    for (const v of list) upsert.run(v.number, v.text, chapter.id, version.id);
  });
  tx(verses);

  res.status(201).json({ imported: verses.length });
});

router.get("/users", requireRole("superadmin"), (req, res) => {
  res.json(db.prepare("SELECT id, email, name, role, createdAt FROM users").all());
});

router.post("/users", requireRole("superadmin"), async (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password) return res.status(400).json({ error: "email et password requis." });

  const hashed = await bcrypt.hash(password, 10);
  try {
    const info = db
      .prepare("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)")
      .run(email, hashed, name || null, role || "admin");
    const user = db.prepare("SELECT id, email, name, role FROM users WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(user);
  } catch (err) {
    res.status(409).json({ error: "Cet email est déjà utilisé." });
  }
});

// DELETE /api/admin/users/:id  (révoquer l'accès d'un collaborateur)
router.delete("/users/:id", requireRole("superadmin"), (req, res) => {
  if (Number(req.params.id) === req.user.id) {
    return res.status(400).json({ error: "Tu ne peux pas supprimer ton propre compte." });
  }
  const info = db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "Utilisateur non trouvé." });
  res.status(204).send();
});

export default router;
