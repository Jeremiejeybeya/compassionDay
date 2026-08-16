import { Routes, Route } from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import AdminLayout from "./components/AdminLayout";
import PrivateRoute from "./components/PrivateRoute";
import Home from "./pages/Home";
import BibleReader from "./pages/BibleReader";
import Programs from "./pages/Programs";
import Login from "./pages/Login";
import AdminDaily from "./pages/admin/AdminDaily";
import AdminVersions from "./pages/admin/AdminVersions";
import AdminPrograms from "./pages/admin/AdminPrograms";
import AdminStats from "./pages/admin/AdminStats";

export default function App() {
  return (
    <Routes>
      {/* Site public : Navbar + footer parchemin */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/bible" element={<BibleReader />} />
        <Route path="/programmes" element={<Programs />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Espace admin : sidebar séparée, sans le layout public */}
      <Route
        path="/admin"
        element={
          <PrivateRoute>
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<AdminDaily />} />
        <Route path="programmes" element={<AdminPrograms />} />
        <Route path="versions" element={<AdminVersions />} />
        <Route path="stats" element={<AdminStats />} />
      </Route>
    </Routes>
  );
}
