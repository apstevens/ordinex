import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { UserRoles } from "../hooks/userRoles";
import "../styles/layout.css";

export default function AppLayout() {
  const navigate = useNavigate();
  const isAdmin = UserRoles();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">Ordinex</div>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/matters">Matters</NavLink>
          <NavLink to="/clients">Clients</NavLink>
          <NavLink to="/reports">Reports</NavLink>
          <NavLink to="/precedents">Precedents</NavLink>

          {isAdmin && (
            <NavLink to="/admin">Admin</NavLink>
          )}
        </nav>
      </aside>

      <main className="main">
        <div className="topbar">
          <button className="back-button" onClick={() => navigate(-1)}>
            ← Back
          </button>
        </div>

        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
