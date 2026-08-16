import { useEffect, useState } from "react";
import { api } from "../../services/api";

export default function AdminVersions() {
  const [versions, setVersions] = useState([]);
  const [newVersion, setNewVersion] = useState({ code: "", name: "", language: "fr" });
  const [importForm, setImportForm] = useState({ versionCode: "", bookCode: "", chapterNumber: 1, versesRaw: "" });
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  function load() {
    api.adminGetVersions().then(setVersions);
  }
  useEffect(load, []);

  async function createVersion(e) {
    e.preventDefault();
    setError(null);
    try {
      await api.adminCreateVersion(newVersion);
      setNewVersion({ code: "", name: "", language: "fr" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleActive(v) {
    await api.adminToggleVersion(v.id, !v.active);
    load();
  }

  async function importVerses(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      // Format attendu, une ligne par verset : "1 | Texte du verset"
      const verses = importForm.versesRaw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [num, ...rest] = line.split("|");
          return { number: Number(num.trim()), text: rest.join("|").trim() };
        });

      const result = await api.adminImportVerses({
        versionCode: importForm.versionCode,
        bookCode: importForm.bookCode,
        chapterNumber: Number(importForm.chapterNumber),
        verses,
      });
      setMessage(`${result.imported} versets importés avec succès.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-wineDark mb-6">Versions & import</h1>
      <div className="space-y-10">
      <div>
        <h2 className="font-display text-xl text-wineDark mb-3">Versions de la Bible</h2>
        <ul className="grid sm:grid-cols-2 gap-3 mb-6">
          {versions.map((v) => (
            <li key={v.id} className="bg-white/60 rounded-xl p-4 border border-gold/10 flex items-center justify-between">
              <div>
                <p className="font-medium">{v.name} <span className="text-ink/40 text-sm">({v.code})</span></p>
                <p className="text-xs text-ink/40">
                  {v.isPublicDomain ? "Domaine public" : "⚠️ Sous droit d'auteur — texte à importer légalement"}
                </p>
              </div>
              <button
                onClick={() => toggleActive(v)}
                className={`text-xs px-3 py-1 rounded-full ${v.active ? "bg-sage/20 text-sage" : "bg-ink/10 text-ink/50"}`}
              >
                {v.active ? "Active" : "Désactivée"}
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={createVersion} className="bg-white/60 rounded-2xl p-5 border border-gold/10 flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-medium mb-1">Code (ex. NBS)</label>
            <input required value={newVersion.code} onChange={(e) => setNewVersion({ ...newVersion, code: e.target.value })} className="rounded-lg border border-gold/30 px-3 py-2 w-28" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Nom</label>
            <input required value={newVersion.name} onChange={(e) => setNewVersion({ ...newVersion, name: e.target.value })} className="rounded-lg border border-gold/30 px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Langue</label>
            <select value={newVersion.language} onChange={(e) => setNewVersion({ ...newVersion, language: e.target.value })} className="rounded-lg border border-gold/30 px-3 py-2">
              <option value="fr">Français</option>
              <option value="en">Anglais</option>
            </select>
          </div>
          <button className="bg-wine hover:bg-wineDark text-vellum font-medium px-4 py-2 rounded-lg">Ajouter</button>
        </form>
      </div>

      <div>
        <h2 className="font-display text-xl text-wineDark mb-2">Importer un chapitre</h2>
        <p className="text-sm text-ink/50 mb-3">
          Colle le texte que tu as le droit légal d'utiliser (ex. copié depuis ta propre édition,
          ou récupéré via une API sous licence). Une ligne par verset, au format <code>numéro | texte</code>.
        </p>
        <form onSubmit={importVerses} className="bg-white/60 rounded-2xl p-5 border border-gold/10 space-y-3">
          <div className="flex gap-3 flex-wrap">
            <input placeholder="Code version (ex. S21)" required value={importForm.versionCode} onChange={(e) => setImportForm({ ...importForm, versionCode: e.target.value })} className="rounded-lg border border-gold/30 px-3 py-2 w-40" />
            <input placeholder="Code livre (ex. JHN)" required value={importForm.bookCode} onChange={(e) => setImportForm({ ...importForm, bookCode: e.target.value })} className="rounded-lg border border-gold/30 px-3 py-2 w-40" />
            <input type="number" min="1" placeholder="Chapitre" required value={importForm.chapterNumber} onChange={(e) => setImportForm({ ...importForm, chapterNumber: e.target.value })} className="rounded-lg border border-gold/30 px-3 py-2 w-28" />
          </div>
          <textarea
            required
            rows={6}
            placeholder={"1 | Au commencement était la Parole...\n2 | Elle était au commencement avec Dieu..."}
            value={importForm.versesRaw}
            onChange={(e) => setImportForm({ ...importForm, versesRaw: e.target.value })}
            className="w-full rounded-lg border border-gold/30 px-3 py-2 font-mono text-sm"
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {message && <p className="text-sage text-sm">{message}</p>}
          <button className="bg-wine hover:bg-wineDark text-vellum font-medium px-4 py-2 rounded-lg">Importer</button>
        </form>
      </div>
      </div>
    </div>
  );
}
