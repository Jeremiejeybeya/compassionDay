import { NavLink, Link, useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/admin", label: "Contenu du jour", end: true },
  { to: "/admin/programmes", label: "Programmes" },
  { to: "/admin/versions", label: "Versions & import" },
  { to: "/admin/stats", label: "Statistiques" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-[#1C1B19] text-vellum">
      <aside className="w-60 shrink-0 bg-[#141312] flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <p className="font-display text-lg text-vellum">CompassionDay</p>
          <p className="text-xs text-vellum/40 mt-0.5">Administration</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? "bg-gold/15 text-gold" : "text-vellum/70 hover:bg-white/5 hover:text-vellum"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/10 space-y-1">
          <Link
            to="/"
            className="block px-3 py-2 rounded-lg text-sm text-vellum/60 hover:bg-white/5 hover:text-vellum transition-colors"
          >
            ← Retour au site
          </Link>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-vellum/60 hover:bg-white/5 hover:text-vellum transition-colors"
          >
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-end px-8 py-4 border-b border-white/10">
          <span className="text-sm text-vellum/50">
            Connecté : {user?.name || user?.email} ({user?.role})
          </span>
        </header>
        <main className="flex-1 overflow-auto px-8 py-8 bg-vellum text-ink rounded-tl-2xl">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
