import { useEffect, useState } from "react";
import { api } from "../../services/api";

export default function AdminStats() {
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
    <div>
      <h1 className="font-display text-2xl text-wineDark mb-6">Statistiques</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {items.map((it) => (
        <div key={it.label} className="bg-white/60 rounded-2xl p-6 border border-gold/10 text-center">
          <p className="text-3xl font-display text-wineDark">{it.value}</p>
          <p className="text-sm text-ink/50 mt-1">{it.label}</p>
        </div>
      ))}
      </div>
    </div>
  );
}
