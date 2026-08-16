import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? "text-gold" : "text-vellum/80 hover:text-vellum"
    }`;

  return (
    <header className="bg-ribbon sticky top-0 z-30 shadow-md">
      <nav className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="font-display text-vellum text-xl tracking-wide">
          CompassionDay
        </Link>
        <div className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>Accueil</NavLink>
          <NavLink to="/bible" className={linkClass}>Bible</NavLink>
          <NavLink to="/programmes" className={linkClass}>Programmes</NavLink>
          {user ? (
            <>
              <NavLink to="/admin" className={linkClass}>Tableau de bord</NavLink>
              <button
                onClick={() => { logout(); navigate("/"); }}
                className="ml-2 px-3 py-1.5 text-sm rounded-full bg-vellum/10 text-vellum hover:bg-vellum/20 transition-colors"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <NavLink to="/login" className={linkClass}>Connexion</NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}
