import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import Devices from "./pages/Devices";
import Measurements from "./pages/Measurements";
import Alerts from "./pages/Alerts";
import Profile from "./pages/Profile";

const pages = [
  ["/", "Tableau de bord", <Dashboard />],
  ["/salles", "Salles", <Rooms />],
  ["/appareils", "Appareils", <Devices />],
  ["/historique", "Historique", <Measurements key="h" />],
  ["/graphiques", "Graphiques", <Measurements key="g" chart />],
  ["/alertes", "Alertes", <Alerts />],
  ["/profil", "Mon profil", <Profile />],
];

export default function App() {
  const { user, logout } = useAuth();
  if (!user) return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
  return (
    <div className="layout">
      <aside>
        <strong>Smart Room</strong>
        <nav>{pages.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}</nav>
        <button className="ghost" onClick={logout}>Se déconnecter</button>
      </aside>
      <main>
        <Routes>
          {pages.map(([to, , el]) => <Route key={to} path={to} element={el} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
