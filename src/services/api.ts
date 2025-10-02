import axios from 'axios';
import type { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';

// API Configuration
const API_BASE_URL = 'http://127.0.0.1:8000/api';  // URL completa según documentación backend

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false,
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log(`🌐 ${config.method?.toUpperCase()} ${config.url}`);
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`✅ ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  (error: AxiosError) => {
    console.error(`❌ ${error.response?.status || 'Network'} Error:`, error.message);
    
    if (error.response?.status === 401) {
      // Token expired or invalid
      console.log('🔒 Token inválido, limpiando autenticación...');
      localStorage.removeItem('authToken');
      // No redirigir automáticamente, dejar que React Router maneje esto
    }
    
    // Para errores de CORS, mostrar mensaje más claro
    if (error.code === 'ERR_NETWORK') {
      console.error('🚫 Error de red - posible problema de CORS con el backend');
    }
    
    return Promise.reject(error);
  }
);

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface User {
  id: number;
  usuario: {
    id: number;
    username: string;
    email: string;
  };
  propiedad: any;
  rol: string;
}

// Interface para la lista de usuarios (diferente estructura)
export interface UserListItem {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  date_joined: string;
  perfil?: {
    rol: string;
    telefono?: string;
    propiedad?: string;
  };
}

// Interface para crear/editar usuario
export interface CreateUserData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password?: string;
  is_active: boolean;
  perfil?: {
    rol: string;
    telefono?: string;
    propiedad?: string;
  };
}

export interface LoginResponse {
  token: string;
}

export interface Expense {
  id: number;
  concepto: string;
  monto: number;
  fecha_vencimiento: string;
  estado: 'PENDIENTE' | 'PAGADO' | 'VENCIDO';
  residente: number;
}

export interface Payment {
  id: number;
  gasto: number;
  monto: number;
  fecha_pago: string;
  metodo_pago: string;
  comprobante?: string;
}

export interface Visitor {
  id: number;
  nombre: string;
  documento: string;
  telefono: string;
  fecha_visita: string;
  estado: 'PROGRAMADA' | 'EN_CURSO' | 'FINALIZADA';
  residente: number;
}

export interface MaintenanceTicket {
  id: number;
  titulo: string;
  descripcion: string;
  prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE';
  estado: 'PENDIENTE' | 'EN_PROGRESO' | 'COMPLETADA' | 'CANCELADA';
  fecha_creacion: string;
  asignado_a?: number;
}

// Authentication Service
export const authService = {
  login: (username: string, password: string) => {
    console.log('🔐 Iniciando login para:', username);
    return api.post<LoginResponse>('/login/', { username, password });
  },
  
  logout: () => {
    console.log('🚪 Cerrando sesión');
    localStorage.removeItem('authToken');
    return Promise.resolve();
  },
  
  getProfile: () => {
    console.log('👤 Obteniendo perfil de usuario');
    return api.get<User>('/usuarios/perfil/');
  },
};

// Users Service
export const usersService = {
  // Obtener lista de todos los usuarios
  getUsers: () => {
    console.log('👥 Obteniendo lista de usuarios');
    return api.get<UserListItem[]>('/usuarios/');
  },
  
  // Obtener usuario específico por ID
  getUser: (id: number) => {
    console.log('👤 Obteniendo usuario:', id);
    return api.get<UserListItem>(`/usuarios/${id}/`);
  },
  
  // Crear nuevo usuario
  createUser: (userData: CreateUserData) => {
    console.log('✏️ Creando usuario:', userData.username);
    return api.post<UserListItem>('/usuarios/', userData);
  },
  
  // Actualizar usuario existente
  updateUser: (id: number, userData: Partial<CreateUserData>) => {
    console.log('📝 Actualizando usuario:', id);
    return api.patch<UserListItem>(`/usuarios/${id}/`, userData);
  },
  
  // Eliminar usuario
  deleteUser: (id: number) => {
    console.log('🗑️ Eliminando usuario:', id);
    return api.delete(`/usuarios/${id}/`);
  },
  
  // Activar/Desactivar usuario
  toggleUserStatus: (id: number, isActive: boolean) => {
    console.log(`${isActive ? '✅ Activando' : '❌ Desactivando'} usuario:`, id);
    return api.patch<UserListItem>(`/usuarios/${id}/`, { is_active: isActive });
  },
  
  // Cambiar contraseña de usuario
  changePassword: (id: number, newPassword: string) => {
    console.log('🔑 Cambiando contraseña para usuario:', id);
    return api.patch(`/usuarios/${id}/cambiar_password/`, { password: newPassword });
  },
};

// Finance Service
export const financeService = {
  getExpenses: () => 
    api.get<Expense[]>('/finanzas/gastos/'),
  
  getPayments: () => 
    api.get<Payment[]>('/finanzas/pagos/'),
  
  makePayment: (expenseId: number, paymentData: Partial<Payment>) =>
    api.post<Payment>(`/finanzas/gastos/${expenseId}/registrar_pago/`, paymentData),
  
  getFinancialReport: () =>
    api.get('/finanzas/reportes/resumen/'),
};

// Security Service
export const securityService = {
  getVisitors: () => 
    api.get<Visitor[]>('/seguridad/visitantes/'),
  
  registerVisitor: (visitorData: Partial<Visitor>) =>
    api.post<Visitor>('/seguridad/visitantes/', visitorData),
  
  getAccessControl: () =>
    api.get('/seguridad/controles-acceso/'),
  
  verifyFacialRecognition: (imageData: FormData) =>
    api.post('/seguridad/ia/verificar-rostro/', imageData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

// Maintenance Service
export const maintenanceService = {
  getTickets: () => 
    api.get<MaintenanceTicket[]>('/mantenimiento/solicitudes/'),
  
  createTicket: (ticketData: Partial<MaintenanceTicket>) =>
    api.post<MaintenanceTicket>('/mantenimiento/solicitudes/', ticketData),
  
  updateTicketStatus: (ticketId: number, status: string) =>
    api.post(`/mantenimiento/solicitudes/${ticketId}/cambiar_estado/`, { estado: status }),
  
  assignTicket: (ticketId: number, technicianId: number) =>
    api.post(`/mantenimiento/solicitudes/${ticketId}/asignar/`, { tecnico_id: technicianId }),
};

// Property Service
export const propertyService = {
  getProperties: () => 
    api.get('/condominio/propiedades/'),
  
  getAnnouncements: () => 
    api.get('/condominio/avisos/'),
  
  createAnnouncement: (announcementData: Record<string, unknown>) =>
    api.post('/condominio/avisos/', announcementData),
};

export default api;