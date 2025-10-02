# 🔧 Solución: Error 403 Forbidden en IA Vehicular

## ❌ Problema Original
```
POST http://localhost:5177/api/seguridad/ia/control-vehicular/ 403 (Forbidden)
```

## ✅ Causa Identificada
Los endpoints de IA requieren una **cabecera especial** además de la autenticación normal:
- **Token de usuario** (Ya funcionando)
- **X-API-KEY** (❌ Faltaba esta cabecera)

## 🛠️ Solución Implementada

### 1. **Configuración Centralizada**
```typescript
// src/config/index.ts
export const config = {
  iaConfig: {
    apiKey: import.meta.env.VITE_SECURITY_API_KEY || 'MI_CLAVE_SUPER_SECRETA_12345',
  },
}
```

### 2. **Cabecera X-API-KEY Añadida**
```typescript
// src/services/api.ts
controlVehicularIA: (imageData: FormData) => {
  const securityApiKey = config.iaConfig.apiKey;
  
  return api.post<ControlAccesoResponse>(endpoints.security.controlVehicularIA, imageData, {
    headers: { 
      'Content-Type': 'multipart/form-data',
      'X-API-KEY': securityApiKey, // 🔑 CABECERA CLAVE
    }
  });
}
```

## 🎯 ¿Qué Se Solucionó?

### **ANTES:**
```http
POST /api/seguridad/ia/control-vehicular/
Authorization: Token abc123...
Content-Type: multipart/form-data
❌ ERROR 403 - Falta X-API-KEY
```

### **DESPUÉS:**
```http
POST /api/seguridad/ia/control-vehicular/
Authorization: Token abc123...
Content-Type: multipart/form-data
X-API-KEY: MI_CLAVE_SUPER_SECRETA_12345  ✅
```

## 🔐 Seguridad Implementada

### **Doble Autenticación:**
1. **Token de Usuario** → Verifica que estés logueado
2. **X-API-KEY** → Verifica que tengas acceso a endpoints de IA

### **Variables de Entorno (Opcional):**
```bash
# .env (futuro)
VITE_SECURITY_API_KEY=TU_CLAVE_PERSONALIZADA
```

## 🧪 Para Probar

1. **Ve a Testing IA:** `/vehicle-testing`
2. **Inicia cámara o video**
3. **Verifica que NO aparezca error 403**
4. **Deberías ver resultados de la IA**

## 📋 Archivos Modificados

✅ `src/config/index.ts` - Configuración de API key
✅ `src/services/api.ts` - Cabecera X-API-KEY añadida

¡El error 403 debería estar resuelto! 🎉