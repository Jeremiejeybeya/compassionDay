import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-display text-3xl text-wineDark mb-2 text-center">Connexion admin</h1>
      <p className="text-center text-ink/50 text-sm mb-8">Accès réservé au tableau de bord.</p>

      <form onSubmit={handleSubmit} className="bg-white/60 rounded-2xl p-6 shadow-sm border border-gold/10 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gold/30 px-3 py-2"
            placeholder="admin@compassionday.local"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Mot de passe</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gold/30 px-3 py-2"
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-wine hover:bg-wineDark text-vellum font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60"
        >
          {submitting ? "Connexion..." : "Se connecter"}
        </button>

        <p className="text-xs text-ink/40 text-center pt-2">
          Compte de démo : admin@compassionday.local / ChangeMoi123!
        </p>
      </form>
    </div>
  );
}
