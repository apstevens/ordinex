import { Routes, Route } from "react-router-dom";
import { useIsAuthenticated } from "@azure/msal-react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Matters from "./pages/Matters";
import Clients from "./pages/Clients";
import Reports from "./pages/Reports";
import MatterDetail from "./pages/MatterDetail";
import AppLayout from "./layout/AppLayout";
import Admin from "./pages/Admin";
import Precedents from "./pages/Precedents";

function App() {
  const isAuthenticated = useIsAuthenticated();

  return (
    <Routes>
      {!isAuthenticated && <Route path="*" element={<Login />} />}

      {isAuthenticated && (
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/matters" element={<Matters />} />
          <Route path="/matters/:id" element={<MatterDetail />} />
          <Route path="/precedents" element={<Precedents />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
      )}
    </Routes>
  );
}

export default App;
