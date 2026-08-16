import { useEffect, useState } from "react";
import { api } from "../services/api";
import MediaEmbed from "../components/MediaEmbed";

export default function Programs() {
  const [items, setItems] = useState([]);
  const [topics, setTopics] = useState([]);
  const [activeTopic, setActiveTopic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProgramTopics().then(setTopics);
  }, []);

  useEffect(() => {
    setLoading(true);
    api.getPrograms(activeTopic).then(setItems).finally(() => setLoading(false));
  }, [activeTopic]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl text-wineDark mb-2">Programmes</h1>
        <p className="text-ink/60 font-serif italic">Messages vidéo et audio, par sujet.</p>
      </div>

      {topics.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          <button
            onClick={() => setActiveTopic(null)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              !activeTopic ? "bg-wine text-vellum" : "bg-white/60 border border-gold/30 text-ink/70"
            }`}
          >
            Tous
          </button>
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTopic(t)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeTopic === t ? "bg-wine text-vellum" : "bg-white/60 border border-gold/30 text-ink/70"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="text-center text-ink/50">Chargement...</p>}

      {!loading && items.length === 0 && (
        <p className="text-center text-ink/50">Aucun programme publié pour le moment.</p>
      )}

      <div className="space-y-10">
        {items.map((item) => (
          <article key={item.id} className="bg-white/60 rounded-2xl p-5 border border-gold/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-widest text-gold font-medium">
                {new Date(item.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
              </span>
              {item.topic && (
                <span className="text-xs bg-sage/15 text-sage px-2 py-0.5 rounded-full">{item.topic}</span>
              )}
            </div>
            <h2 className="font-display text-xl text-wineDark mb-3">{item.title}</h2>
            <MediaEmbed type={item.type} url={item.mediaUrl} />
            {item.description && (
              <p className="font-serif text-ink/80 mt-4 leading-relaxed">{item.description}</p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
