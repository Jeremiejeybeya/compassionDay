import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import DailyCard from "../components/DailyCard";

function getYouTubeThumb(url) {
  try {
    const u = new URL(url);
    let id = null;
    if (u.hostname.includes("youtu.be")) id = u.pathname.slice(1);
    else if (u.hostname.includes("youtube.com")) id = u.searchParams.get("v");
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
  } catch {
    return null;
  }
}

function ProgramMiniCard({ item }) {
  const thumb = item.type === "video" ? getYouTubeThumb(item.mediaUrl) : null;
  return (
    <Link
      to="/programmes"
      className="block bg-white/60 rounded-xl overflow-hidden border border-gold/10 hover:border-gold/40 transition-colors"
    >
      <div className="aspect-video bg-ink/10 flex items-center justify-center overflow-hidden">
        {thumb ? (
          <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-3xl text-gold/60">{item.type === "audio" ? "♪" : "▶"}</span>
        )}
      </div>
      <div className="p-3">
        {item.topic && (
          <span className="text-[10px] uppercase tracking-wide text-gold font-medium">{item.topic}</span>
        )}
        <p className="font-display text-sm text-wineDark leading-snug mt-0.5 line-clamp-2">{item.title}</p>
        <p className="text-xs text-ink/40 mt-1">
          {new Date(item.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
        </p>
      </div>
    </Link>
  );
}

export default function Home() {
  const [daily, setDaily] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [programs, setPrograms] = useState([]);

  useEffect(() => {
    api
      .getToday()
      .then(setDaily)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    api.getPrograms().then((items) => setPrograms(items.slice(0, 3)));
  }, []);

  const todayLabel = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div>
      {/* Bannière permanente */}
      <div className="relative bg-ribbon overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, #F5F1E6 1px, transparent 1px), radial-gradient(circle at 70% 70%, #F5F1E6 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative max-w-3xl mx-auto px-4 py-14 md:py-20 text-center">
          <p className="text-gold text-xs uppercase tracking-[0.2em] mb-3">{todayLabel}</p>
          <h1 className="font-display text-4xl md:text-5xl text-vellum mb-3">CompassionDay</h1>
          <p className="text-vellum/70 font-serif italic text-lg">
            Un mot, un verset, une prière — chaque jour.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12">
        {loading && <p className="text-center text-ink/50">Chargement...</p>}

        {error && !loading && (
          <div className="text-center bg-vellumDark/60 rounded-2xl p-8 border border-gold/20">
            <p className="text-ink/70 mb-4">Aucun message n'a encore été publié aujourd'hui.</p>
            <Link to="/bible" className="text-wine underline font-medium">
              Lire la Bible en attendant →
            </Link>
          </div>
        )}

        {daily && !loading && (
          <div className="bg-white/60 rounded-2xl p-6 md:p-10 shadow-sm border border-gold/10">
            <DailyCard daily={daily} />
          </div>
        )}
      </div>

      {/* Programmes récents */}
      {programs.length > 0 && (
        <div className="max-w-3xl mx-auto px-4 pb-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl text-wineDark">Derniers programmes</h2>
            <Link to="/programmes" className="text-sm text-wine underline">Voir tout →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {programs.map((item) => (
              <ProgramMiniCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
