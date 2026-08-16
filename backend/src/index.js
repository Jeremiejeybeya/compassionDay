import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import bibleRoutes from "./routes/bible.js";
import dailyRoutes from "./routes/daily.js";
import adminRoutes from "./routes/admin.js";
import programsRoutes from "./routes/programs.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/bible", bibleRoutes);
app.use("/api/daily", dailyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/programs", programsRoutes);

app.use((req, res) => res.status(404).json({ error: "Route non trouvée." }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ API Bible en écoute sur http://localhost:${PORT}`);
});
