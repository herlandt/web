import { useState, useEffect, createContext, useContext } from 'react';
import { authService } from '../services/api';
import type { User } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Export AuthContext for use in AuthProvider
export { AuthContext };

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Role-based access control hook
export function usePermissions() {
  const { hasRole } = useAuth();

  return {
    canAccessFinance: hasRole('PROPIETARIO') || hasRole('RESIDENTE'),
    canAccessSecurity: hasRole('PROPIETARIO') || hasRole('SEGURIDAD'),
    canAccessMaintenance: hasRole('PROPIETARIO') || hasRole('MANTENIMIENTO'),
    canManageUsers: hasRole('PROPIETARIO'),
    canCreateTickets: hasRole('PROPIETARIO') || hasRole('RESIDENTE'),
    canAssignTickets: hasRole('PROPIETARIO') || hasRole('MANTENIMIENTO'),
    isAdmin: hasRole('PROPIETARIO'),
    isResident: hasRole('RESIDENTE'),
    isSecurity: hasRole('SEGURIDAD'),
    isMaintenance: hasRole('MANTENIMIENTO'),
  };
}

// Authentication state management hook
export function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Evitar múltiples inicializaciones
    if (initialized) return;
    
    console.log('🔍 Verificando autenticación inicial...');
    
    // Check if user is already logged in
    const token = localStorage.getItem('authToken');
    if (token) {
      console.log('🎟️ Token encontrado, obteniendo perfil...');
      authService.getProfile()
        .then((response: { data: User }) => {
          console.log('✅ Perfil obtenido:', response.data.usuario?.username || 'Usuario');
          setUser(response.data);
        })
        .catch((error) => {
          console.log('❌ Error al obtener perfil, limpiando token:', error);
          localStorage.removeItem('authToken');
        })
        .finally(() => {
          setLoading(false);
          setInitialized(true);
        });
    } else {
      console.log('🚫 No hay token, usuario no autenticado');
      setLoading(false);
      setInitialized(true);
    }
  }, [initialized]);

  const login = async (username: string, password: string): Promise<boolean> => {
    console.log('🔑 Intentando login con:', username);
    try {
      const response = await authService.login(username, password);
      const { token } = response.data;
      
      console.log('✅ Token obtenido, guardando...');
      localStorage.setItem('authToken', token);
      
      // Obtener perfil del usuario con el token
      console.log('👤 Obteniendo perfil del usuario...');
      const profileResponse = await authService.getProfile();
      const userData = profileResponse.data;
      
      console.log('✅ Login exitoso para usuario:', userData.usuario?.username || 'Usuario');
      setUser(userData);
      return true;
    } catch (error) {
      console.error('❌ Login fallido:', error);
      // Limpiar token si algo sale mal
      localStorage.removeItem('authToken');
      return false;
    }
  };

  const logout = () => {
    console.log('🚪 Cerrando sesión de usuario:', user?.usuario?.username || 'Usuario');
    authService.logout();
    setUser(null);
    setInitialized(false); // Permitir re-inicialización
  };

  const hasRole = (role: string): boolean => {
    // Mapear roles del backend a los roles esperados por el frontend
    const backendRole = user?.rol?.toLowerCase();
    const frontendRole = role.toLowerCase();
    
    // El backend podría devolver roles diferentes, vamos a hacer una verificación más flexible
    if (frontendRole === 'propietario') {
      return backendRole === 'propietario' || backendRole === 'admin' || backendRole === 'otro';
    }
    if (frontendRole === 'residente') {
      return backendRole === 'residente' || backendRole === 'propietario' || backendRole === 'otro';
    }
    if (frontendRole === 'seguridad') {
      return backendRole === 'seguridad' || backendRole === 'otro';
    }
    if (frontendRole === 'mantenimiento') {
      return backendRole === 'mantenimiento' || backendRole === 'otro';
    }
    
    return backendRole === frontendRole;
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