# Condominium Management System - Frontend

This is a React + TypeScript + Vite frontend for a comprehensive Condominium Management System. It connects to a Django REST API backend for property administration, financial management, security control, and maintenance operations.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Backend Django API running on `http://127.0.0.1:8000`
- Test users created in backend (see setup below)

### Setup & Installation

1. **Install Dependencies**
```bash
npm install

# Install additional required packages for full functionality:
npm install axios react-router-dom react-hook-form @hookform/resolvers yup
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material
npm install recharts date-fns react-query
```

2. **Start Development Server**
```bash
npm run dev
```

3. **Backend Setup (if not already running)**
```bash
# Navigate to backend directory and start Django server
cd ../backend
python manage.py runserver

# Create test users (run from backend directory)
python crear_usuarios_rapido.py
```

## 🔐 Test Credentials

Use these verified credentials for development and testing:

```javascript
const testUsers = {
  admin: { username: 'admin', password: 'admin123', role: 'PROPIETARIO' },
  resident: { username: 'residente1', password: 'isaelOrtiz2', role: 'RESIDENTE' },
  security: { username: 'seguridad1', password: 'guardia123', role: 'SEGURIDAD' },
  maintenance: { username: 'electricista1', password: 'tecnico123', role: 'MANTENIMIENTO' }
};
```

## 🏗 System Architecture

### Core Modules (9 Main Sections)
1. **Dashboard** - Financial overview, alerts, recent activities
2. **User Management** - Residents, security, maintenance staff
3. **Finance** - Expenses, payments, late fees, financial reports
4. **Security** - Access control, visitor management, AI facial recognition
5. **Common Areas** - Space booking and revenue tracking
6. **Maintenance** - Ticket system, technician assignments
7. **Reports** - Analytics, financial reports, predictive insights
8. **Communication** - Announcements, internal messaging
9. **Configuration** - System and property settings

### Role-Based Access Control
- **PROPIETARIO/Admin:** Complete system access
- **RESIDENTE:** Finance viewing, request creation, announcements
- **SEGURIDAD:** Access control, visitor registration, security events
- **MANTENIMIENTO:** Assigned tickets, status updates, work logging

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication forms
│   ├── dashboard/      # Dashboard widgets
│   ├── finance/        # Financial components
│   ├── security/       # Security management
│   ├── maintenance/    # Maintenance components
│   └── shared/         # Common UI elements
├── services/           # API integration
│   ├── api.ts          # Axios configuration
│   ├── authService.ts  # Authentication
│   └── ...Service.ts   # Module-specific services
├── hooks/              # Custom React hooks
│   ├── useAuth.ts      # Authentication state
│   └── usePermissions.ts # Role-based access
├── types/              # TypeScript definitions
├── config/             # Configuration files
└── utils/              # Helper functions
```

## 🔌 API Integration

### Base Configuration
```typescript
import { api } from './services/api';

// All requests automatically include auth token
const response = await api.get('/finanzas/gastos/');
```

### Key Endpoints
- **Authentication:** `POST /api/login/`, `GET /api/usuarios/perfil/`
- **Finance:** `GET /api/finanzas/gastos/`, `POST /api/finanzas/pagos/`
- **Security:** `GET /api/seguridad/visitas/`, `POST /api/seguridad/control-acceso/`
- **Maintenance:** `GET /api/mantenimiento/solicitudes/`

## 🛠 Development Workflows

### Available Scripts
- `npm run dev` - Start development server with HMR
- `npm run build` - Build for production
- `npm run lint` - Run ESLint checks
- `npm run preview` - Preview production build

### API Documentation
- **Swagger UI:** http://127.0.0.1:8000/api/schema/swagger-ui/
- **ReDoc:** http://127.0.0.1:8000/api/schema/redoc/
- **OpenAPI Schema:** http://127.0.0.1:8000/api/schema/

### Development Flow Example
1. Start backend: `python manage.py runserver`
2. Create test users: `python crear_usuarios_rapido.py`
3. Start frontend: `npm run dev`
4. Login with test credentials
5. Develop/test features by role

## 🧪 Testing Strategy

### Component Testing
```typescript
// Example: Testing authentication
import { render, screen } from '@testing-library/react';
import LoginForm from './components/auth/LoginForm';

test('should login with valid credentials', async () => {
  render(<LoginForm />);
  // Test login flow with testUsers.admin
});
```

### Integration Testing
- Use test users for different role scenarios
- Mock API responses for offline development
- Test role-based access control

## 🔒 Security Considerations

- **Token Management:** Automatic token refresh and secure storage
- **Role Validation:** Client and server-side permission checks
- **Input Sanitization:** All user inputs validated and sanitized
- **HTTPS:** Required for production deployment
- **Session Management:** Auto-logout on inactivity

## 🚀 Production Deployment

### Build Configuration
```bash
npm run build
```

### Environment Variables
Create `.env.production`:
```
VITE_API_BASE_URL=https://your-api-domain.com/api
VITE_APP_ENV=production
```

### Performance Optimization
- Lazy loading for route-based code splitting
- API response caching for static data
- Image optimization and compression
- Bundle size monitoring

## 📖 Additional Resources

- **Backend Documentation:** See `../backend/equipo_web/` directory
- **API Schema:** Available at `/api/schema/` endpoint
- **User Guide:** See `GUIA_COMPLETA_FRONTEND_WEB_REACT.md`
- **Setup Scripts:** `crear_usuarios_frontend.py` for complete user setup

---

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
