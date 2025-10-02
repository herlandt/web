import axios from 'axios';
import type { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { endpoints } from '../config';

// Create axios instance
export const api = axios.create({
  baseURL: '/api', 
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-API-KEY': 'MI_CLAVE_SUPER_SECRETA_12345' // ← ESTO ES LO QUE FALTABA
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log(`🌐 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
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
      console.log('🔒 Token inválido, limpiando autenticación...');
      localStorage.removeItem('authToken');
    }
    if (error.code === 'ERR_NETWORK') {
        console.error('🚫 Error de red - posible problema de CORS o el backend no está respondiendo.');
    }
    return Promise.reject(error);
  }
);


// --- INTERFACES ACTUALIZADAS SEGÚN SCHEMA ---

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

export interface UserProfile {
  id: number;
  usuario: User;
  propiedad: any;
  rol: 'propietario' | 'inquilino' | 'otro';
}

export interface UserListItem {
    id: number;
    usuario: {
        id: number;
        username: string;
        email: string;
        first_name: string;
        last_name: string;
        is_active: boolean;
        date_joined: string;
    };
    propiedad: {
        id: number;
        numero_casa: string;
    } | null;
    rol: string;
}

// SOLUCIÓN: La interfaz para crear/editar ahora es PLANA, como espera el backend.
export interface CreateUserData {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    password?: string;
    is_active: boolean;
    rol: string; // <-- Campo directo
    propiedad_id?: number | string; // <-- Campo directo, puede ser string en el form
}

export interface LoginResponse {
  token: string;
}

export interface Gasto {
  id: number;
  monto: string;
  fecha_emision: string;
  fecha_vencimiento?: string;
  descripcion: string;
  pagado: boolean;
  mes: number;
  anio: number;
  propiedad: number;
}

export interface Pago {
  id: number;
  gasto?: number;
  multa?: number;
  reserva?: number;
  usuario: number;
  monto_pagado: string;
  fecha_pago: string;
  comprobante?: string;
  estado_pago: 'PENDIENTE' | 'PAGADO' | 'FALLIDO';
}

// AÑADIR NUEVAS INTERFACES BASADAS EN EL SCHEMA
export interface Ingreso {
  id: number;
  fecha: string;
  monto: string;
  concepto: string;
  descripcion?: string;
  pago_relacionado?: number;
}

export interface Egreso {
  id: number;
  fecha: string;
  monto: string;
  concepto: string;
  descripcion?: string;
  categoria: string;
  comprobante?: string;
}

export interface Visitante {
  id: number;
  nombre_completo: string;
  documento: string;
  telefono?: string;
  email?: string;
}

export interface Visita {
    id: number;
    visitante: number;
    propiedad: number;
    fecha_ingreso_programado: string;
    fecha_salida_programada: string;
    ingreso_real?: string;
    salida_real?: string;
    estado: 'PROGRAMADA' | 'EN_CURSO' | 'FINALIZADA' | 'CANCELADA';
}

export interface SolicitudMantenimiento {
  id: number;
  titulo: string;
  descripcion: string;
  estado: 'PENDIENTE' | 'EN_PROGRESO' | 'FINALIZADA' | 'CANCELADA';
  prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE';
  fecha_creacion: string;
  solicitado_por: string;
  asignado_a_id?: number;
  propiedad_id: number;
}

// --- AÑADIR NUEVA INTERFAZ PARA VEHICULO ---
export interface Vehiculo {
  id: number;
  placa: string;
  propiedad: number | null;
  visitante: number | null;
}

// --- AÑADIR INTERFACES PARA PROPIEDADES ---
export interface Propiedad {
  id: number;
  numero: string;
  torre?: string;
  propietario?: string;
  residente?: string;
}

// --- AÑADIR ESTA NUEVA INTERFAZ ---
export interface ControlAccesoResponse {
  mensaje: string;
  acceso_permitido: boolean;
  placa: string;
}

// --- AÑADIR NUEVAS INTERFACES PARA AVISOS ---

export interface Aviso {
  id: number;
  titulo: string;
  contenido: string;
  fecha_publicacion: string;
  dirigido_a: 'TODOS' | 'PROPIETARIOS' | 'INQUILINOS';
  autor: string;
  total_lecturas?: number;       // Datos extra de las estadísticas
  porcentaje_lectura?: number; // Datos extra de las estadísticas
  lecturas?: LecturaAviso[];
}

export interface LecturaAviso {
  id: number;
  aviso_id: number;
  usuario_id: number;
  fecha_lectura: string;
  usuario_nombre?: string;
}

export interface EstadisticasAviso {
  aviso_id: number;
  total_lecturas: number;
  porcentaje_lectura: number;
  usuarios_objetivo: number;
  lecturas_por_usuario: {
    usuario_nombre: string;
    fecha_lectura: string;
  }[];
}

// --- SERVICIOS REFACTORIZADOS ---

export const authService = {
  login: (username: string, password: string) =>
    api.post<LoginResponse>(endpoints.auth.login, { username, password }),
  
  logout: () =>
    api.post(endpoints.auth.logout),
  
  getProfile: () =>
    api.get<UserProfile>(endpoints.auth.profile),
};

export const usersService = {
  // SOLUCIÓN: Cambiamos 'endpoints.users.list' por 'endpoints.users.residents'
  // para apuntar al endpoint que realmente devuelve la lista de usuarios.
  getUsers: () => 
    api.get<UserListItem[]>(endpoints.users.residents),
  
  getUser: (id: number) => 
    api.get<UserListItem>(endpoints.users.detail(id)),
  
  createUser: (userData: CreateUserData) => 
    api.post<UserListItem>(endpoints.users.create, userData),
  
  updateUser: (id: number, userData: Partial<CreateUserData>) => 
    api.patch<UserListItem>(endpoints.users.detail(id), userData),
  
  deleteUser: (id: number) => 
    api.delete(endpoints.users.detail(id)),

  toggleUserStatus: (id: number, isActive: boolean) => 
    api.patch<UserListItem>(endpoints.users.detail(id), { is_active: isActive }),
};

export const financeService = {
  getExpenses: () => 
    api.get<Gasto[]>(endpoints.finance.expenses),
  
  getPayments: () => 
    api.get<Pago[]>(endpoints.finance.payments),
  
  makePayment: (paymentData: Partial<Pago>) =>
    api.post<Pago>(endpoints.finance.payments, paymentData),
  
  getFinancialReport: () =>
    api.get(endpoints.finance.reports),

  // AÑADIR ESTOS DOS NUEVOS MÉTODOS
  getIncome: () =>
    api.get<Ingreso[]>(endpoints.finance.income),

  getGeneralExpenses: () =>
    api.get<Egreso[]>(endpoints.finance.expenses_general),

  // --- AÑADIR ESTOS DOS NUEVOS MÉTODOS ---
  createIncome: (incomeData: Partial<Ingreso>) =>
    api.post<Ingreso>(endpoints.finance.income, incomeData),

  createGeneralExpense: (expenseData: Partial<Egreso>) =>
    api.post<Egreso>(endpoints.finance.expenses_general, expenseData),
};

export const securityService = {
  getVisitors: () => 
    api.get<Visitante[]>(endpoints.security.visitors),

  getVisits: () =>
    api.get<Visita[]>(endpoints.security.visits),
  
  registerVisitor: (visitorData: Partial<Visitante>) =>
    api.post<Visitante>(endpoints.security.visitors, visitorData),
  
  getAccessControlLogs: () =>
    api.get(endpoints.security.accessControl),
  
  verifyFacialRecognition: (imageData: FormData) =>
    api.post(endpoints.security.facialRecognition, imageData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // --- AÑADIR ESTOS MÉTODOS PARA GESTIONAR VEHÍCULOS ---
  getVehicles: () =>
    api.get<Vehiculo[]>(endpoints.security.vehicles.list),

  createVehicle: (vehicleData: { placa: string; propiedad?: number | string; visitante?: number | string }) =>
    api.post<Vehiculo>(endpoints.security.vehicles.create, vehicleData),

  deleteVehicle: (id: number) =>
    api.delete(endpoints.security.vehicles.detail(id)),

  // Función corregida para simulador de texto (envía JSON con placa)
  controlVehicularIA: async (placa: string, tipo: 'INGRESO' | 'SALIDA' = 'INGRESO') => {
    try {
      // Validar entrada
      if (!placa || placa.trim().length === 0) {
        throw new Error('La placa es requerida');
      }
      
      const response = await api.post<ControlAccesoResponse>(endpoints.security.controlVehicularIA, {
        placa: placa.toUpperCase().trim(),
        tipo: tipo.toUpperCase()
      });
      
      return response;
    } catch (error: any) {
      console.error('❌ Error en control vehicular:', error);
      
      if (error.response?.status === 403) {
        throw new Error('Acceso denegado - Verificar API Key');
      } else if (error.response?.status === 400) {
        throw new Error(error.response.data?.error || 'Datos inválidos');
      }
      
      throw error;
    }
  },

  // Función corregida para video/cámara (envía FormData con imagen)
  controlVehicularIAImagen: async (imageData: FormData) => {
    try {
      // Debug: Verificar contenido del FormData
      console.log('📤 Enviando FormData:', {
        keys: Array.from(imageData.keys()),
        entries: Array.from(imageData.entries()).map(([key, value]) => [key, value instanceof File ? `File: ${value.name}` : value])
      });

      // Usar endpoint específico para procesamiento de imágenes
      const response = await api.post<ControlAccesoResponse>(endpoints.security.procesarImagenIA || endpoints.security.controlVehicularIA, imageData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          // X-API-KEY ya está incluida globalmente
        }
      });
      
      return response;
    } catch (error: any) {
      console.error('❌ Error procesando imagen:', error);
      console.error('❌ Detalles del error:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      });
      
      if (error.response?.status === 403) {
        throw new Error('Acceso denegado - Verificar API Key');
      } else if (error.response?.status === 400) {
        const errorMsg = error.response?.data?.error || error.response?.data?.detail || 'Formato de imagen inválido';
        throw new Error(`Error 400: ${errorMsg}`);
      }
      
      throw error;
    }
  },
};

export const maintenanceService = {
  getTickets: () => 
    api.get<SolicitudMantenimiento[]>(endpoints.maintenance.tickets),
  
  createTicket: (ticketData: Partial<SolicitudMantenimiento>) =>
    api.post<SolicitudMantenimiento>(endpoints.maintenance.tickets, ticketData),
  
  updateTicket: (ticketId: number, data: Partial<SolicitudMantenimiento>) =>
    api.patch(`${endpoints.maintenance.tickets}${ticketId}/`, data),
};

export const propertyService = {
  getProperties: () => 
    api.get<Propiedad[]>(endpoints.properties.list),
  
  getAnnouncements: () => 
    api.get(endpoints.properties.announcements),
  
  createAnnouncement: (announcementData: { titulo: string, contenido: string }) =>
    api.post(endpoints.properties.announcements, announcementData),
};

// --- AÑADIR ESTE NUEVO SERVICIO COMPLETO ---
export const announcementService = {
  getAnnouncements: () =>
    api.get<Aviso[]>(endpoints.announcements.list),

  createAnnouncement: (data: { titulo: string, contenido: string, dirigido_a: string }) =>
    api.post<Aviso>(endpoints.announcements.create, data),

  getAnnouncement: (id: number) =>
    api.get<Aviso>(endpoints.announcements.detail(id)),

  getAnnouncementStats: (id: number) =>
    api.get<EstadisticasAviso>(endpoints.announcements.stats(id)),
    
  markAsRead: (id: number) =>
    api.post(endpoints.announcements.markAsRead(id)),
};

export default api;