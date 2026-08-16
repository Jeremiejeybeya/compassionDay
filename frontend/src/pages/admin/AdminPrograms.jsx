import { useEffect, useState } from "react";
import { api } from "../../services/api";
import MediaEmbed from "../../components/MediaEmbed";

function emptyForm() {
  return {
    title: "",
    topic: "",
    type: "video",
    mediaUrl: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    published: true,
  };
}

export default function AdminPrograms() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  function load() {
    api.adminGetAllPrograms().then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api.adminUpdateProgram(editingId, form);
      } else {
        await api.adminCreateProgram(form);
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
      title: item.title,
      topic: item.topic || "",
      type: item.type,
      mediaUrl: item.mediaUrl,
      description: item.description || "",
      date: item.date,
      published: !!item.published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id) {
    if (!confirm("Supprimer ce programme ?")) return;
    await api.adminDeleteProgram(id);
    load();
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-wineDark mb-6">Programmes (vidéo / audio)</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="bg-white/60 rounded-2xl p-6 shadow-sm border border-gold/10 space-y-3 h-fit">
          <h2 className="font-display text-xl text-wineDark mb-2">
            {editingId ? "Modifier le programme" : "Nouveau programme"}
          </h2>

          <div>
            <label className="block text-sm font-medium mb-1">Titre</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex. La foi qui déplace les montagnes"
              className="w-full rounded-lg border border-gold/30 px-3 py-2"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Sujet</label>
              <input
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="Ex. Foi, Prière, Famille..."
                className="w-full rounded-lg border border-gold/30 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="rounded-lg border border-gold/30 px-3 py-2"
              >
                <option value="video">Vidéo</option>
                <option value="audio">Audio</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Lien {form.type === "video" ? "vidéo (YouTube, Vimeo...)" : "audio (fichier .mp3)"}
            </label>
            <input
              required
              value={form.mediaUrl}
              onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
              placeholder={form.type === "video" ? "https://youtube.com/watch?v=..." : "https://.../message.mp3"}
              className="w-full rounded-lg border border-gold/30 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              required
              value={form.date?.slice(0, 10)}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full rounded-lg border border-gold/30 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-gold/30 px-3 py-2"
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

          {form.mediaUrl && (
            <div className="pt-3">
              <p className="text-xs text-ink/40 mb-2">Aperçu</p>
              <MediaEmbed type={form.type} url={form.mediaUrl} />
            </div>
          )}
        </form>

        <div>
          <h2 className="font-display text-xl text-wineDark mb-3">Tous les programmes</h2>
          {loading ? (
            <p className="text-ink/50">Chargement...</p>
          ) : (
            <ul className="space-y-3 max-h-[640px] overflow-auto pr-1">
              {items.map((item) => (
                <li key={item.id} className="bg-white/60 rounded-xl p-4 border border-gold/10">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-wineDark">{item.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${item.published ? "bg-sage/20 text-sage" : "bg-ink/10 text-ink/50"}`}>
                      {item.published ? "Publié" : "Brouillon"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-ink/50 mb-2">
                    <span>{new Date(item.date).toLocaleDateString("fr-FR")}</span>
                    <span>·</span>
                    <span>{item.type === "audio" ? "Audio" : "Vidéo"}</span>
                    {item.topic && <><span>·</span><span>{item.topic}</span></>}
                  </div>
                  <div className="flex gap-3 text-sm">
                    <button onClick={() => edit(item)} className="text-wine underline">Modifier</button>
                    <button onClick={() => remove(item.id)} className="text-red-600 underline">Supprimer</button>
                  </div>
                </li>
              ))}
              {items.length === 0 && <p className="text-ink/40 text-sm">Aucun programme pour l'instant.</p>}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
