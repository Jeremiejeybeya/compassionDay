import { useEffect, useMemo, useState } from "react";
import { api } from "../../services/api";

function emptyForm(date) {
  return {
    date: date || new Date().toISOString().slice(0, 10),
    message: "",
    prayer: "",
    verseRef: "",
    verseText: "",
    published: true,
  };
}

const MONTH_NAMES = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export default function AdminDaily() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth()); // 0-11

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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function writeForDate(dateStr) {
    setEditingId(null);
    setForm(emptyForm(dateStr));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id) {
    if (!confirm("Supprimer ce contenu ?")) return;
    await api.adminDeleteDaily(id);
    load();
  }

  const itemsByDate = useMemo(() => {
    const map = {};
    for (const it of items) map[it.date] = it;
    return map;
  }, [items]);

  const calendarDays = useMemo(() => {
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const firstWeekday = (new Date(calYear, calMonth, 1).getDay() + 6) % 7; // lundi = 0
    const cells = Array(firstWeekday).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push(dateStr);
    }
    return cells;
  }, [calYear, calMonth]);

  function changeMonth(delta) {
    let m = calMonth + delta;
    let y = calYear;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setCalMonth(m);
    setCalYear(y);
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <h1 className="font-display text-2xl text-wineDark mb-6">Contenu du jour</h1>

      <div className="bg-white/60 border border-gold/10 rounded-2xl p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => changeMonth(-1)} className="px-2 py-1 text-ink/50 hover:text-ink">←</button>
          <h2 className="font-display text-lg text-wineDark">{MONTH_NAMES[calMonth]} {calYear}</h2>
          <button onClick={() => changeMonth(1)} className="px-2 py-1 text-ink/50 hover:text-ink">→</button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-ink/40 mb-2">
          {["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((dateStr, i) => {
            if (!dateStr) return <div key={`empty-${i}`} />;
            const item = itemsByDate[dateStr];
            const day = Number(dateStr.slice(-2));
            const isToday = dateStr === todayStr;

            let cellCls = "border-gold/15 bg-vellumDark/30 text-ink/40 hover:border-gold/40";
            let dotCls = null;
            if (item) {
              if (item.published) {
                cellCls = "border-sage/40 bg-sage/10 text-ink";
                dotCls = "bg-sage";
              } else {
                cellCls = "border-gold/40 bg-gold/10 text-ink";
                dotCls = "bg-gold";
              }
            }

            return (
              <button
                key={dateStr}
                onClick={() => (item ? edit(item) : writeForDate(dateStr))}
                title={item ? `${item.authorName || "?"} — ${item.published ? "publié" : "brouillon"}` : "À écrire"}
                className={`relative aspect-square rounded-lg border text-xs font-medium flex flex-col items-center justify-center transition-colors ${cellCls} ${isToday ? "ring-2 ring-wine" : ""}`}
              >
                {day}
                {dotCls && <span className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${dotCls}`} />}
              </button>
            );
          })}
        </div>

        <div className="flex gap-4 mt-4 text-xs text-ink/50">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sage inline-block" /> Écrit et publié</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-gold inline-block" /> Brouillon</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-vellumDark border border-gold/30 inline-block" /> À écrire — clique pour rédiger</span>
        </div>
      </div>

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
            Publié (visible dès la date choisie)
          </label>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button type="submit" className="bg-wine hover:bg-wineDark text-vellum font-medium px-4 py-2 rounded-lg transition-colors">
              {editingId ? "Enregistrer" : "Enregistrer ce jour"}
            </button>
            {(editingId || form.message || form.prayer) && (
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
            <ul className="space-y-3 max-h-[560px] overflow-auto pr-1">
              {items.map((item) => {
                const isFuture = new Date(item.date) > new Date(new Date().toDateString());
                const badge = !item.published
                  ? { label: "Brouillon", cls: "bg-ink/10 text-ink/50" }
                  : isFuture
                  ? { label: "Programmé", cls: "bg-gold/20 text-gold" }
                  : { label: "Publié", cls: "bg-sage/20 text-sage" };
                return (
                  <li key={item.id} className="bg-white/60 rounded-xl p-4 border border-gold/10">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-wineDark">
                        {new Date(item.date).toLocaleDateString("fr-FR")}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-sm text-ink/70 line-clamp-2">{item.message}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-ink/40">
                        {item.authorName ? `Par ${item.authorName}` : ""}
                      </span>
                      <div className="flex gap-3 text-sm">
                        <button onClick={() => edit(item)} className="text-wine underline">Modifier</button>
                        <button onClick={() => remove(item.id)} className="text-red-600 underline">Supprimer</button>
                      </div>
                    </div>
                  </li>
                );
              })}
              {items.length === 0 && <p className="text-ink/40 text-sm">Aucun contenu pour l'instant.</p>}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
