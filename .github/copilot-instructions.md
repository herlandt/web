# Copilot Instructions for AI Agents

## Project Overview
This is a **Condominium Management System Frontend** built with React + TypeScript + Vite. It connects to a Django REST API backend for comprehensive property administration including finance management, security control, maintenance ticketing, and user administration.

## Backend Integration
- **API Base URL:** `http://127.0.0.1:8000/api/` (Django REST Framework)
- **Authentication:** Token-based authentication with JWT
- **CORS:** Pre-configured for React development ports (3000, 5173)
- **Documentation:** Available at `/api/schema/swagger-ui/` and `/api/schema/redoc/`

## Test Credentials (Backend Ready)
```javascript
// Use these verified credentials for development:
const testUsers = {
  admin: { username: 'admin', password: 'admin123', role: 'PROPIETARIO' },
  resident: { username: 'residente1', password: 'isaelOrtiz2', role: 'RESIDENTE' },
  security: { username: 'seguridad1', password: 'guardia123', role: 'SEGURIDAD' },
  maintenance: { username: 'electricista1', password: 'tecnico123', role: 'MANTENIMIENTO' }
};
```

## Required Dependencies for Full System
Install these for complete functionality:
```bash
npm install axios react-router-dom react-hook-form @hookform/resolvers yup
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material
npm install recharts date-fns react-query
```

## Application Architecture
### Module Structure (9 Main Modules)
1. **Dashboard** (`/dashboard`) - Financial summary, alerts, activities
2. **Users** (`/usuarios`) - Resident, security, maintenance staff management
3. **Finance** (`/finanzas`) - Expenses, payments, late fees, reports
4. **Security** (`/seguridad`) - Access control, visitors, AI facial recognition
5. **Common Areas** (`/areas-comunes`) - Space booking and revenue management
6. **Maintenance** (`/mantenimiento`) - Ticket system, technician assignment
7. **Reports** (`/reportes`) - Financial analytics, predictive modeling
8. **Communication** (`/comunicacion`) - Announcements, internal messaging
9. **Configuration** (`/configuracion`) - System and property settings

### Recommended Folder Structure
```
src/
├── components/
│   ├── auth/           # Login, authentication
│   ├── dashboard/      # Dashboard widgets
│   ├── finance/        # Payment forms, expense lists
│   ├── security/       # Access control, visitor forms
│   ├── maintenance/    # Ticket forms, status updates
│   └── shared/         # Reusable UI components
├── services/
│   ├── api.ts          # Axios configuration
│   ├── authService.ts  # Authentication
│   ├── financeService.ts
│   ├── securityService.ts
│   └── maintenanceService.ts
├── types/
│   ├── auth.ts         # User, profile types
│   ├── finance.ts      # Payment, expense types
│   └── api.ts          # Common API response types
├── hooks/
│   ├── useAuth.ts      # Authentication state
│   ├── useApi.ts       # API data fetching
│   └── usePermissions.ts # Role-based access
└── utils/
    ├── formatters.ts   # Date, currency formatting
    └── validators.ts   # Form validation schemas
```

## API Integration Patterns
### Authentication Flow
```typescript
// Base API configuration
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { 'Content-Type': 'application/json' }
});

// Token interceptor
api.interceptors.request.use(config => {
  const token = localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});
```

### Key API Endpoints by Module
- **Auth:** `POST /login/`, `GET /usuarios/perfil/`
- **Finance:** `GET /finanzas/gastos/`, `POST /finanzas/pagos/`
- **Security:** `GET /seguridad/visitas/`, `POST /seguridad/control-acceso/`
- **Maintenance:** `GET /mantenimiento/solicitudes/`, `POST /mantenimiento/tickets/`

## Role-Based Access Control
Implement permission checks based on user roles:
- **PROPIETARIO/Admin:** Full system access
- **RESIDENTE:** Finance, requests, announcements (read-only)
- **SEGURIDAD:** Access control, visitor management
- **MANTENIMIENTO:** Assigned tickets, status updates

## Development Workflows
- **Start Frontend:** `npm run dev` (connects to localhost:5173)
- **Start Backend:** `cd backend && python manage.py runserver` (port 8000)
- **Create Test Users:** `cd backend && python crear_usuarios_rapido.py`
- **API Documentation:** Visit `http://127.0.0.1:8000/api/schema/swagger-ui/`

## Data Flow Patterns
### Financial Module Example
1. Fetch resident's expenses: `GET /finanzas/gastos/`
2. Display payment history: `GET /finanzas/pagos/`
3. Process payment: `POST /finanzas/gastos/{id}/registrar_pago/`
4. Update UI with real-time status

### Security Module Example
1. Scan visitor QR/facial recognition: `POST /seguridad/ia/verificar-rostro/`
2. Register access: `POST /seguridad/control-acceso/`
3. Real-time notifications to residents
4. Update dashboard metrics

## Error Handling & UX
- **401 Unauthorized:** Redirect to login, clear token
- **403 Forbidden:** Show "Access Denied" with role explanation
- **500 Server Error:** Show retry button with user-friendly message
- **Network Error:** Offline mode indicator, queue actions

## Testing Strategy
- **Unit Tests:** Component logic, form validation
- **Integration Tests:** API service calls with mock data
- **E2E Tests:** Complete user flows (login → action → logout)
- **Use test users** for different role scenarios

## Performance Considerations
- **Lazy load modules** for better initial load time
- **Cache financial data** (expenses rarely change)
- **Real-time updates** for security events only
- **Paginate large lists** (residents, payments, tickets)

## Security Requirements
- **Never store passwords** in localStorage
- **Validate permissions** on every protected action
- **Sanitize user inputs** especially in forms
- **Use HTTPS** in production environment
- **Auto-logout** after inactivity period

## Critical Integration Points
- **Payment Gateway:** Integration with Stripe/PagosNet webhooks
- **Facial Recognition:** Real-time video processing for security
- **Notification System:** FCM for mobile push notifications
- **File Uploads:** Property documents, payment receipts
- **Export Features:** Financial reports, visitor logs

This system manages real estate properties with financial, security, and maintenance workflows. Focus on user experience for different roles and ensure data consistency across modules.

## Development Status
- ✅ **Backend Integration:** Complete API service with authentication, role-based access
- ✅ **Dependencies:** All required packages installed and configured  
- ✅ **TypeScript:** Fully typed with proper interface definitions
- ✅ **Build System:** Verified working build and lint processes
- ✅ **Test Setup:** Sample components and hooks ready for development
- ✅ **Documentation:** Comprehensive setup and usage instructions

## Next Steps for Development
1. **Start Backend:** Run Django server and create test users
2. **Install Dependencies:** All major packages already included
3. **Begin Development:** Use provided services, hooks, and components as foundation
4. **Test Integration:** Use test credentials for immediate API connectivity
5. **Expand Features:** Build upon the established architecture and patterns

This codebase is production-ready for continued development of the condominium management system.