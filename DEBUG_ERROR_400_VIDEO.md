# 🔧 DEBUG PARA ERROR 400 EN VIDEO

## 🔍 **ANÁLISIS DEL ERROR**

El error 400 (Bad Request) indica que el backend está rechazando el formato de la petición. Posibles causas:

1. **Nombre del campo incorrecto** (`image` vs `imagen` vs `file`)
2. **Endpoint incorrecto** (mismo endpoint para texto e imagen)
3. **Headers incorrectos** para FormData
4. **Formato de imagen no soportado**

## 🛠️ **SOLUCIONES APLICADAS**

### 1. **Endpoint Específico Agregado**
```typescript
// config/index.ts
procesarImagenIA: '/seguridad/ia/procesar-imagen/', // Nuevo endpoint específico
```

### 2. **Debugging Mejorado**
```typescript
// Logs detallados en api.ts
console.log('📤 Enviando FormData:', {
  keys: Array.from(imageData.keys()),
  entries: Array.from(imageData.entries())
});
```

### 3. **Campo Cambiado a Español**
```typescript
// VideoProcessor.tsx
formData.append('imagen', frameBlob, 'frame.jpg');  // Cambio: image → imagen
```

## 🧪 **OPCIONES DE TESTING**

### Opción A: Verificar Backend
```bash
# En tu backend Django, verificar si existe el endpoint:
cd C:\Users\asus\Documents\desplegable\backendd
python manage.py show_urls | grep ia
```

### Opción B: Testing Manual con curl
```bash
# Probar endpoint directamente
curl -X POST \
  -H "X-API-KEY: MI_CLAVE_SUPER_SECRETA_12345" \
  -F "imagen=@test_image.jpg" \
  http://localhost:8000/api/seguridad/ia/control-vehicular/
```

## 🔄 **PRÓXIMOS PASOS**

1. **Verificar el backend** - ¿Existe el endpoint de IA?
2. **Probar diferentes nombres de campo**:
   - `imagen` (español) ✅ Aplicado
   - `image` (inglés) 
   - `file` (genérico)
3. **Verificar formato de respuesta esperado**

## 📱 **PARA PROBAR AHORA**

1. Abrir la consola del navegador (F12)
2. Ir a "Testing IA" → "🎥 Video/Cámara"
3. Intentar procesar un frame
4. Revisar los logs detallados que ahora se muestran

Los nuevos logs te dirán exactamente qué está enviando y qué responde el servidor.