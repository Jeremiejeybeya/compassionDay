import { Router } from "express";
import db from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// GET /api/programs?topic=Foi
router.get("/", (req, res) => {
  const { topic } = req.query;
  let items;
  if (topic) {
    items = db
      .prepare("SELECT * FROM programs WHERE published = 1 AND topic = ? ORDER BY date DESC")
      .all(topic);
  } else {
    items = db.prepare("SELECT * FROM programs WHERE published = 1 ORDER BY date DESC").all();
  }
  res.json(items);
});

// GET /api/programs/topics
router.get("/topics", (req, res) => {
  const rows = db
    .prepare("SELECT DISTINCT topic FROM programs WHERE published = 1 AND topic IS NOT NULL AND topic != '' ORDER BY topic ASC")
    .all();
  res.json(rows.map((r) => r.topic));
});

// GET /api/programs/admin/all
router.get("/admin/all", requireAuth, (req, res) => {
  const items = db
    .prepare(
      `SELECT p.*, u.name as authorName FROM programs p LEFT JOIN users u ON p.authorId = u.id ORDER BY p.date DESC`
    )
    .all();
  res.json(items);
});

// GET /api/programs/:id  (doit rester après /topics et /admin/all)
router.get("/:id", (req, res) => {
  const item = db.prepare("SELECT * FROM programs WHERE id = ? AND published = 1").get(req.params.id);
  if (!item) return res.status(404).json({ error: "Programme non trouvé." });
  res.json(item);
});

router.post("/admin", requireAuth, requireRole("admin", "superadmin", "pastor"), (req, res) => {
  const { title, topic, type, mediaUrl, description, date, published } = req.body;
  if (!title || !mediaUrl || !date) {
    return res.status(400).json({ error: "title, mediaUrl et date sont requis." });
  }
  const info = db
    .prepare(
      `INSERT INTO programs (title, topic, type, mediaUrl, description, date, published, authorId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      title,
      topic || null,
      type === "audio" ? "audio" : "video",
      mediaUrl,
      description || null,
      date,
      published === false ? 0 : 1,
      req.user.id
    );
  const item = db.prepare("SELECT * FROM programs WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(item);
});

router.put("/admin/:id", requireAuth, requireRole("admin", "superadmin", "pastor"), (req, res) => {
  const existing = db.prepare("SELECT * FROM programs WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Programme non trouvé." });

  const { title, topic, type, mediaUrl, description, date, published } = req.body;
  db.prepare(
    `UPDATE programs SET title = ?, topic = ?, type = ?, mediaUrl = ?, description = ?, date = ?, published = ? WHERE id = ?`
  ).run(
    title ?? existing.title,
    topic !== undefined ? topic : existing.topic,
    type === "audio" || type === "video" ? type : existing.type,
    mediaUrl ?? existing.mediaUrl,
    description !== undefined ? description : existing.description,
    date ?? existing.date,
    published !== undefined ? (published ? 1 : 0) : existing.published,
    req.params.id
  );
  const item = db.prepare("SELECT * FROM programs WHERE id = ?").get(req.params.id);
  res.json(item);
});

router.delete("/admin/:id", requireAuth, requireRole("admin", "superadmin"), (req, res) => {
  const info = db.prepare("DELETE FROM programs WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "Programme non trouvé." });
  res.status(204).send();
});

export default router;
