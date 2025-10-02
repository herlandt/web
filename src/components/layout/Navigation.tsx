import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthState, usePermissions } from '../../hooks/useAuth';
import type { UserProfile } from '../../services/api';
import './Navigation.css';

interface NavigationProps {
  user: UserProfile | null;
}

export default function Navigation({ user }: NavigationProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { logout } = useAuthState();
  const permisos = usePermissions();
  const location = useLocation();

  const manejarLogout = () => {
    logout();
    setMenuAbierto(false);
  };

  const toggleMenu = () => {
    setMenuAbierto(!menuAbierto);
  };

  const esRutaActiva = (ruta: string) => {
    return location.pathname === ruta;
  };

  const menuItems = [
    {
      ruta: '/dashboard',
      titulo: 'Dashboard',
      icono: '📊',
      permitido: true
    },
    {
      ruta: '/usuarios',
      titulo: 'Usuarios',
      icono: '👥',
      permitido: permisos.canManageUsers
    },
    {
      ruta: '/finanzas',
      titulo: 'Finanzas',
      icono: '💰',
      permitido: permisos.canAccessFinance
    },
    {
      ruta: '/seguridad',
      titulo: 'Seguridad',
      icono: '🛡️',
      permitido: permisos.canAccessSecurity
    },
    {
      ruta: '/vehicle-testing',
      titulo: 'Testing IA',
      icono: '🔬',
      permitido: permisos.canAccessSecurity // Solo visible para roles de seguridad/admin
    },
    {
      ruta: '/mantenimiento',
      titulo: 'Mantenimiento',
      icono: '🔧',
      permitido: permisos.canAccessMaintenance
    },
    {
      ruta: '/avisos',
      titulo: 'Avisos',
      icono: '📢',
      permitido: true // Todos pueden ver avisos
    }
  ];

  const obtenerNombreRol = (rol: string) => {
    const roles: Record<string, string> = {
      'propietario': 'Administrador',
      'inquilino': 'Inquilino', 
      'otro': 'Otro'
    };
    return roles[rol] || rol;
  };

  return (
    <nav className="navigation">
      <div className="nav-header">
        <div className="nav-brand">
          <h2>🏢 Condominios</h2>
        </div>
        <button 
          className="nav-toggle"
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          ☰
        </button>
      </div>

      <div className={`nav-content ${menuAbierto ? 'nav-content-open' : ''}`}>
        <ul className="nav-menu">
          {menuItems
            .filter(item => item.permitido)
            .map(item => (
              <li key={item.ruta}>
                <Link
                  to={item.ruta}
                  className={`nav-link ${esRutaActiva(item.ruta) ? 'nav-link-active' : ''}`}
                  onClick={() => setMenuAbierto(false)}
                >
                  <span className="nav-icon">{item.icono}</span>
                  <span className="nav-text">{item.titulo}</span>
                </Link>
              </li>
            ))}
        </ul>

        <div className="nav-user">
          <div className="user-info">
            <div className="user-avatar">
              {user?.usuario?.first_name?.charAt(0) || user?.usuario?.username?.charAt(0) || '👤'}
            </div>
            <div className="user-details">
              <div className="user-name">
                {user?.usuario?.first_name} {user?.usuario?.last_name}
              </div>
              <div className="user-role">
                {obtenerNombreRol(user?.rol || '')}
              </div>
            </div>
          </div>
          <button 
            onClick={manejarLogout}
            className="logout-button"
            title="Cerrar sesión"
          >
            🚪 Salir
          </button>
        </div>
      </div>
    </nav>
  );
}