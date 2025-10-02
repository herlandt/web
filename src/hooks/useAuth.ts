import { useState, useEffect, createContext, useContext } from 'react';
import { authService } from '../services/api';
import type { UserProfile } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function usePermissions() {
  const { hasRole } = useAuth();

  // SOLUCIÓN: Ajustar los permisos a la lógica correcta.
  // El rol 'propietario' es el administrador.
  return {
    canAccessFinance: hasRole('propietario') || hasRole('residente') || hasRole('inquilino'),
    canAccessSecurity: hasRole('propietario') || hasRole('seguridad'),
    canAccessMaintenance: hasRole('propietario') || hasRole('mantenimiento') || hasRole('residente') || hasRole('inquilino'),
    canManageUsers: hasRole('propietario'), // <-- SOLO el propietario puede gestionar usuarios
    canCreateTickets: hasRole('propietario') || hasRole('residente') || hasRole('inquilino'),
    isAdmin: hasRole('propietario'),
  };
}

export function useAuthState() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
        console.log('🔍 Verificando autenticación inicial...');
        const token = localStorage.getItem('authToken');
        if (token) {
            console.log('🎟️ Token encontrado, obteniendo perfil...');
            try {
                const response = await authService.getProfile();
                console.log('✅ Perfil obtenido:', response.data.usuario?.username || 'Usuario');
                setUser(response.data);
            } catch (error) {
                console.log('❌ Error al obtener perfil, limpiando token:', error);
                localStorage.removeItem('authToken');
                setUser(null);
            }
        } else {
            console.log('🚫 No hay token, usuario no autenticado');
        }
        setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    console.log('🔑 Intentando login con:', username);
    try {
      const response = await authService.login(username, password);
      const { token } = response.data;
      
      console.log('✅ Token obtenido, guardando...');
      localStorage.setItem('authToken', token);
      
      console.log('👤 Obteniendo perfil del usuario...');
      const profileResponse = await authService.getProfile();
      
      console.log('✅ Login exitoso para usuario:', profileResponse.data.usuario?.username || 'Usuario');
      setUser(profileResponse.data);
      return true;
    } catch (error) {
      console.error('❌ Login fallido:', error);
      localStorage.removeItem('authToken');
      return false;
    }
  };

  const logout = async () => {
    console.log('🚪 Cerrando sesión de usuario:', user?.usuario?.username || 'Usuario');
    try {
        await authService.logout();
        console.log('✅ Token invalidado en el servidor.');
    } catch (error) {
        console.error('❌ Error al cerrar sesión en el servidor:', error);
    } finally {
        localStorage.removeItem('authToken');
        setUser(null);
        // Redirigir al login
        window.location.href = '/login';
    }
  };

  const hasRole = (role: string): boolean => {
    // SOLUCIÓN: Comparar siempre en minúsculas para evitar errores.
    const userRole = user?.rol?.toLowerCase() || '';
    return userRole === role.toLowerCase();
  };

  return {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    hasRole,
  };
}