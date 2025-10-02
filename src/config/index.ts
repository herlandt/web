// Environment Configuration for Condominium Management System

export const config = {
  // API Configuration
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
    timeout: 10000,
    retries: 3,
  },

  // IA Security Configuration
  iaConfig: {
    apiKey: import.meta.env.VITE_SECURITY_API_KEY || 'MI_CLAVE_SUPER_SECRETA_12345',
  },

  // Authentication
  auth: {
    tokenKey: 'authToken',
    refreshTokenKey: 'refreshToken',
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
  },

  // Test Credentials (Development Only)
  testCredentials: {
    admin: {
      username: 'admin',
      password: 'admin123',
      role: 'PROPIETARIO',
      description: 'Full system administrator access'
    },
    resident: {
      username: 'residente1',
      password: 'isaelOrtiz2',
      role: 'RESIDENTE',
      description: 'Resident with finance and request access'
    },
    security: {
      username: 'seguridad1',
      password: 'guardia123',
      role: 'SEGURIDAD',
      description: 'Security guard with access control'
    },
    maintenance: {
      username: 'electricista1',
      password: 'tecnico123',
      role: 'MANTENIMIENTO',
      description: 'Maintenance technician'
    }
  },

  // Backend Documentation URLs
  documentation: {
    swagger: 'http://127.0.0.1:8000/api/schema/swagger-ui/',
    redoc: 'http://127.0.0.1:8000/api/schema/redoc/',
    schema: 'http://127.0.0.1:8000/api/schema/',
  },

  // Feature Flags
  features: {
    facialRecognition: true,
    paymentGateway: true,
    realTimeNotifications: true,
    mobileSupport: true,
    auditLogging: true,
  },

  // UI Configuration
  ui: {
    theme: 'light',
    primaryColor: '#1976d2',
    secondaryColor: '#dc004e',
    pageSize: 20,
    debounceTime: 300,
  },

  // File Upload Limits
  uploads: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    compressionQuality: 0.8,
  },

  // Security Settings
  security: {
    passwordMinLength: 8,
    sessionWarningTime: 5 * 60 * 1000, // 5 minutes before expiry
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
  },
};

// Role-based permissions configuration
export const permissions = {
  PROPIETARIO: {
    modules: ['dashboard', 'usuarios', 'finanzas', 'seguridad', 'mantenimiento', 'areas-comunes', 'reportes', 'comunicacion', 'configuracion'],
    actions: ['create', 'read', 'update', 'delete', 'manage'],
    description: 'Full system access - Property owner/administrator'
  },
  RESIDENTE: {
    modules: ['dashboard', 'finanzas', 'comunicacion', 'areas-comunes'],
    actions: ['read', 'create_requests'],
    restrictions: ['own_data_only'],
    description: 'Resident access - View finances, make requests, see announcements'
  },
  SEGURIDAD: {
    modules: ['dashboard', 'seguridad', 'comunicacion'],
    actions: ['read', 'update', 'create_access_logs'],
    description: 'Security guard access - Access control and visitor management'
  },
  MANTENIMIENTO: {
    modules: ['dashboard', 'mantenimiento', 'comunicacion'],
    actions: ['read', 'update', 'assigned_tickets_only'],
    description: 'Maintenance staff access - Assigned tickets and status updates'
  }
};

// API Endpoints Configuration - ACTUALIZADO SEGÚN openapi_schema_actualizado_2025.yaml
export const endpoints = {
  auth: {
    login: '/login/',
    logout: '/logout/', // Nuevo endpoint para logout
    profile: '/usuarios/perfil/',
    register: '/usuarios/registro/',
  },
  users: {
    // SOLUCIÓN: El endpoint para CREAR un residente es el mismo que para LISTAR.
    create: '/usuarios/residentes/', // ANTES ERA: '/usuarios/'
    
    // El resto ya está correcto
    list: '/usuarios/residentes/', 
    detail: (id: number) => `/usuarios/residentes/${id}/`, // <-- ¡ESTA ES LA CORRECCIÓN CLAVE!
    // El endpoint de residentes ahora es un filtro sobre /usuarios/
    residents: '/usuarios/residentes/', // Mantener por si se usa, pero el schema sugiere filtrar /usuarios/
  },
  finance: {
    expenses: '/finanzas/gastos/',
    payments: '/finanzas/pagos/',
    reports: '/finanzas/reportes/resumen/', // Endpoint específico para resumen
    fines: '/finanzas/multas/', // Endpoint para multas
    // AÑADIR ESTAS DOS LÍNEAS
    income: '/finanzas/ingresos/',      // Para Ingresos
    expenses_general: '/finanzas/egresos/', // Para Egresos (gastos generales del condominio)
  },
  security: {
    visitors: '/seguridad/visitantes/',
    visits: '/seguridad/visitas/',
    accessControl: '/seguridad/control-acceso-vehicular/', // Endpoint actualizado
    facialRecognition: '/seguridad/ia/verificar-rostro/',
    // --- AÑADIR ESTA NUEVA SECCIÓN PARA VEHÍCULOS ---
    vehicles: {
      list: '/seguridad/vehiculos/',
      create: '/seguridad/vehiculos/',
      detail: (id: number) => `/seguridad/vehiculos/${id}/`,
    },
    // Endpoints de IA para control vehicular
    controlVehicularIA: '/seguridad/ia/control-vehicular/',
    procesarImagenIA: '/seguridad/ia/procesar-imagen/', // Endpoint específico para imágenes
  },
  maintenance: {
    tickets: '/mantenimiento/solicitudes/',
    assign: (id: number) => `/mantenimiento/solicitudes/${id}/asignar/`,
    changeStatus: (id: number) => `/mantenimiento/solicitudes/${id}/cambiar_estado/`,
    staff: '/mantenimiento/personal/',
  },
  properties: {
    list: '/condominio/propiedades/',
    announcements: '/condominio/avisos/', // Ya existe, lo usaremos como base
    commonAreas: '/condominio/areas-comunes/',
  },

  // AÑADIR ESTA NUEVA SECCIÓN
  announcements: {
    list: '/condominio/avisos/',
    create: '/condominio/avisos/',
    detail: (id: number) => `/condominio/avisos/${id}/`,
    stats: (id: number) => `/condominio/avisos/${id}/estadisticas_lectura/`,
    markAsRead: (id: number) => `/condominio/avisos/${id}/marcar_como_leido/`,
  },
  audit: {
    log: '/auditoria/bitacora/'
  }
};

export default config;