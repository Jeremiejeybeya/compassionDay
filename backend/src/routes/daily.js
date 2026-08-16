import { Router } from "express";
import db from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

function toDateStr(d) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
}

router.get("/today", (req, res) => {
  const today = toDateStr(new Date());
  const content = db
    .prepare("SELECT * FROM daily_content WHERE date = ? AND published = 1")
    .get(today);
  if (!content) {
    return res.status(404).json({ error: "Aucun contenu publié pour aujourd'hui." });
  }
  res.json(content);
});

router.get("/history", (req, res) => {
  const limit = Number(req.query.limit) || 30;
  const items = db
    .prepare("SELECT * FROM daily_content WHERE published = 1 ORDER BY date DESC LIMIT ?")
    .all(limit);
  res.json(items);
});

router.get("/admin/all", requireAuth, (req, res) => {
  const items = db
    .prepare(
      `SELECT d.*, u.name as authorName, u.email as authorEmail
       FROM daily_content d LEFT JOIN users u ON d.authorId = u.id
       ORDER BY d.date DESC`
    )
    .all();
  res.json(items);
});

router.post("/admin", requireAuth, requireRole("admin", "superadmin", "pastor"), (req, res) => {
  const { date, message, prayer, verseRef, verseText, published } = req.body;
  if (!date || !message || !prayer || !verseRef) {
    return res.status(400).json({ error: "date, message, prayer et verseRef sont requis." });
  }
  try {
    const info = db
      .prepare(
        `INSERT INTO daily_content (date, message, prayer, verseRef, verseText, published, authorId)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(toDateStr(date), message, prayer, verseRef, verseText || null, published === false ? 0 : 1, req.user.id);
    const content = db.prepare("SELECT * FROM daily_content WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(content);
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "Un contenu existe déjà pour cette date." });
    }
    res.status(500).json({ error: "Erreur serveur." });
  }
});

router.put("/admin/:id", requireAuth, requireRole("admin", "superadmin", "pastor"), (req, res) => {
  const existing = db.prepare("SELECT * FROM daily_content WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Contenu non trouvé." });

  const { message, prayer, verseRef, verseText, published, date } = req.body;
  db.prepare(
    `UPDATE daily_content SET
      message = ?, prayer = ?, verseRef = ?, verseText = ?, published = ?, date = ?
     WHERE id = ?`
  ).run(
    message ?? existing.message,
    prayer ?? existing.prayer,
    verseRef ?? existing.verseRef,
    verseText !== undefined ? verseText : existing.verseText,
    published !== undefined ? (published ? 1 : 0) : existing.published,
    date ? toDateStr(date) : existing.date,
    req.params.id
  );
  const content = db.prepare("SELECT * FROM daily_content WHERE id = ?").get(req.params.id);
  res.json(content);
});

router.delete("/admin/:id", requireAuth, requireRole("admin", "superadmin"), (req, res) => {
  const info = db.prepare("DELETE FROM daily_content WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "Contenu non trouvé." });
  res.status(204).send();
});

export default router;
