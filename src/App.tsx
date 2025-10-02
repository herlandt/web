import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { AuthProvider } from "./components/AuthProvider";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import UsuariosPage from "./pages/UsuariosPage";
import FinanzasPage from "./pages/FinanzasPage";
import SeguridadPage from "./pages/SeguridadPage";
import MantenimientoPage from "./pages/MantenimientoPage";
import AvisosPage from "./pages/AvisosPage";
import AvisoDetailPage from "./pages/AvisoDetailPage";
import VehicleTestingPage from "./pages/VehicleTestingPage";
import Navigation from "./components/layout/Navigation";
import LoadingSpinner from "./components/shared/LoadingSpinner";
import "./App.css";

function AppContent() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <LoadingSpinner mensaje="Cargando aplicación..." />;
  }

  if (!isAuthenticated) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <div className="app">
        <Navigation user={user} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/usuarios" element={<UsuariosPage />} />
            <Route path="/finanzas" element={<FinanzasPage />} />
            <Route path="/seguridad" element={<SeguridadPage />} />
            <Route path="/mantenimiento" element={<MantenimientoPage />} />
            <Route path="/avisos" element={<AvisosPage />} />
            <Route path="/avisos/:id" element={<AvisoDetailPage />} />
            <Route path="/vehicle-testing" element={<VehicleTestingPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
