import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const TABS = ["Contenu du jour", "Versions & import", "Statistiques"];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl text-wineDark">Tableau de bord</h1>
        <span className="text-sm text-ink/50">Connecté : {user?.name || user?.email} ({user?.role})</span>
      </div>

      <div className="flex gap-2 mb-8 border-b border-gold/20">
        {TABS.map((t, i) => (
          <button
            key={t}
            onClick={() => setTab(i)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === i ? "border-wine text-wineDark" : "border-transparent text-ink/50 hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && <DailyManager />}
      {tab === 1 && <VersionManager />}
      {tab === 2 && <StatsPanel />}
    </div>
  );
}

function emptyForm() {
  return {
    date: new Date().toISOString().slice(0, 10),
    message: "",
    prayer: "",
    verseRef: "",
    verseText: "",
    published: true,
  };
}

function DailyManager() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  function load() {
    api.adminGetAllDaily().then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api.adminUpdateDaily(editingId, form);
      } else {
        await api.adminCreateDaily(form);
      }
      setForm(emptyForm());
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(item) {
    setEditingId(item.id);
    setForm({
      date: item.date,
      message: item.message,
      prayer: item.prayer,
      verseRef: item.verseRef,
      verseText: item.verseText || "",
      published: !!item.published,
    });
  }

  async function remove(id) {
    if (!confirm("Supprimer ce contenu ?")) return;
    await api.adminDeleteDaily(id);
    load();
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <form onSubmit={handleSubmit} className="bg-white/60 rounded-2xl p-6 shadow-sm border border-gold/10 space-y-3 h-fit">
        <h2 className="font-display text-xl text-wineDark mb-2">
          {editingId ? "Modifier le contenu" : "Nouveau contenu"}
        </h2>

        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={form.date?.slice(0, 10)}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full rounded-lg border border-gold/30 px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Référence du verset</label>
          <input
            value={form.verseRef}
            onChange={(e) => setForm({ ...form, verseRef: e.target.value })}
            placeholder="Ex. Jean 3:16"
            className="w-full rounded-lg border border-gold/30 px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Texte du verset</label>
          <textarea
            value={form.verseText}
            onChange={(e) => setForm({ ...form, verseText: e.target.value })}
            className="w-full rounded-lg border border-gold/30 px-3 py-2"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Message du jour</label>
          <textarea
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-lg border border-gold/30 px-3 py-2"
            rows={4}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Prière</label>
          <textarea
            value={form.prayer}
            onChange={(e) => setForm({ ...form, prayer: e.target.value })}
            className="w-full rounded-lg border border-gold/30 px-3 py-2"
            rows={4}
            required
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
          />
          Publié
        </label>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex gap-2 pt-2">
          <button type="submit" className="bg-wine hover:bg-wineDark text-vellum font-medium px-4 py-2 rounded-lg transition-colors">
            {editingId ? "Enregistrer" : "Publier"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm(emptyForm()); }}
              className="px-4 py-2 rounded-lg border border-gold/30 text-ink/70"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      <div>
        <h2 className="font-display text-xl text-wineDark mb-3">Historique</h2>
        {loading ? (
          <p className="text-ink/50">Chargement...</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="bg-white/60 rounded-xl p-4 border border-gold/10">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-wineDark">
                    {new Date(item.date).toLocaleDateString("fr-FR")}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${item.published ? "bg-sage/20 text-sage" : "bg-ink/10 text-ink/50"}`}>
                    {item.published ? "Publié" : "Brouillon"}
                  </span>
                </div>
                <p className="text-sm text-ink/70 line-clamp-2">{item.message}</p>
                <div className="flex gap-3 mt-2 text-sm">
                  <button onClick={() => edit(item)} className="text-wine underline">Modifier</button>
                  <button onClick={() => remove(item.id)} className="text-red-600 underline">Supprimer</button>
                </div>
              </li>
            ))}
            {items.length === 0 && <p className="text-ink/40 text-sm">Aucun contenu pour l'instant.</p>}
          </ul>
        )}
      </div>
    </div>
  );
}

function VersionManager() {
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
  );
}

function StatsPanel() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.adminStats().then(setStats); }, []);

  if (!stats) return <p className="text-ink/50">Chargement...</p>;

  const items = [
    { label: "Versions", value: stats.versions },
    { label: "Livres", value: stats.books },
    { label: "Versets en base", value: stats.verses },
    { label: "Contenus du jour", value: stats.dailyCount },
    { label: "Administrateurs", value: stats.users },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {items.map((it) => (
        <div key={it.label} className="bg-white/60 rounded-2xl p-6 border border-gold/10 text-center">
          <p className="text-3xl font-display text-wineDark">{it.value}</p>
          <p className="text-sm text-ink/50 mt-1">{it.label}</p>
        </div>
      ))}
    </div>
  );
}
