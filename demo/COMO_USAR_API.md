# 🔌 Ejemplo de Uso: Conectar con Spring Boot Backend

Este archivo documenta cómo activar y usar la conexión con el backend Spring Boot.

## 📋 Configuración Rápida

### 1. Verificar URL del Backend

Abrir `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  enableLogs: true,
  appName: 'DataCenter Demo',
  version: '1.0.0',
  apiUrl: 'http://localhost:8080/api'  // ✅ Cambiar según tu backend
};
```

### 2. Activar Modo API

Hay dos formas de activar la conexión con la API:

#### Opción A: Activar globalmente al iniciar la app

En `src/app/app.component.ts`, agregar en el constructor:

```typescript
import { DataCenterService } from './services/datacenter.service';

export class AppComponent {
  constructor(
    private dataCenterService: DataCenterService
  ) {
    // Activar modo API al iniciar la aplicación
    this.dataCenterService.setOperationMode('api');
  }
}
```

#### Opción B: Activar en componentes específicos

En cualquier página (ej: `agregar.page.ts`):

```typescript
export class AgregarPage implements OnInit {
  constructor(
    private dataCenterService: DataCenterService
  ) {
    // Usar API solo en este componente
    this.dataCenterService.setOperationMode('api');
  }
}
```

### 3. Verificar Modo de Operación

En consola del navegador (F12), deberías ver:
```
📍 Modo de operación cambiado a: api
🌐 ApiService inicializado con URL: http://localhost:8080/api
```

---

## 🧪 Probar Conexión

### 1. Iniciar Backend Spring Boot

```bash
# En el directorio del backend
./mvnw spring-boot:run

# O con Gradle
./gradlew bootRun
```

### 2. Iniciar Aplicación Ionic

```bash
ionic serve
```

### 3. Probar Flujo CRUD

1. **Login**:
   - Abrir `http://localhost:8100`
   - Ingresar usuario/contraseña
   - ✅ Debería funcionar con localStorage (modo local por defecto)

2. **Activar API** (en consola del navegador - F12):
   ```javascript
   // Obtener el servicio desde la aplicación
   window.dataService = ng.probe(document.querySelector('app-root'))
     .injector.get('DataCenterService');
   
   // Activar modo API
   window.dataService.setOperationMode('api');
   ```

3. **Registrar Ingreso**:
   - Ir a **Agregar**
   - Completar formulario
   - Capturar foto (opcional)
   - Obtener GPS (opcional)
   - Guardar

4. **Verificar en Consola**:
   ```
   📡 POST: http://localhost:8080/api/ingresos
   ✅ POST Response: { id: "...", tecnicoNombre: "...", ... }
   ✅ Ingreso registrado en API: {...}
   ```

5. **Listar Registros**:
   - Ir a **Listar**
   - Si el backend devuelve datos, los verás aquí

6. **Editar Registro**:
   - Click en un registro
   - Click en botón de editar
   - Modificar campos
   - Guardar
   - Verificar: `📡 PUT: http://localhost:8080/api/ingresos/{id}`

7. **Eliminar Registro**:
   - Click en botón de eliminar
   - Confirmar
   - Verificar: `📡 DELETE: http://localhost:8080/api/ingresos/{id}`

---

## 🔄 Modo Híbrido (Fallback Automático)

El sistema tiene **fallback automático**: si la API falla, usa `localStorage`.

### Comportamiento:

```typescript
// Intenta con API
this.apiService.post('/ingresos', ingreso).pipe(
  catchError(error => {
    console.error('❌ Error en API, usando localStorage');
    // Automáticamente guarda en localStorage
    return this.registrarIngresoLocal(ingreso);
  })
)
```

### Logs en Consola:

**✅ API disponible:**
```
🌐 ApiService inicializado con URL: http://localhost:8080/api
📡 POST: http://localhost:8080/api/ingresos
✅ POST Response: {...}
✅ Ingreso registrado en API: {...}
```

**❌ API no disponible:**
```
❌ Error registrando ingreso, usando localStorage: {status: 0, message: "No se puede conectar..."}
📍 Registro guardado en localStorage
```

---

## 🛠️ Debugging

### Verificar Estado de la Conexión

En consola del navegador (F12):

```javascript
// Ver modo actual
console.log(window.dataService.getOperationMode());
// Salida: "api" o "local"

// Ver URL de la API
console.log(window.apiService.apiUrl);
// Salida: "http://localhost:8080/api"

// Verificar si hay token
console.log(window.apiService.getToken());
// Salida: "eyJhbGciOiJIUzI1NiIsInR..." o null
```

### Logs Detallados

Todos los logs están controlados por `environment.enableLogs`:

```typescript
// environment.ts (desarrollo)
enableLogs: true  // ✅ Muestra todos los logs

// environment.prod.ts (producción)
enableLogs: false  // ❌ Sin logs en producción
```

### Errores Comunes

#### Error: "Cannot connect to server"
```
Solución:
1. Verificar que Spring Boot esté corriendo en puerto 8080
2. Verificar URL en environment.ts
3. Revisar CORS en Spring Boot
```

#### Error: "401 Unauthorized"
```
Solución:
1. Verificar que el endpoint /api/auth/login esté funcionando
2. Revisar token JWT en localStorage
3. Verificar configuración de seguridad en Spring Boot
```

#### Error: "404 Not Found"
```
Solución:
1. Verificar que los endpoints existan:
   - POST /api/ingresos
   - GET /api/ingresos
   - PUT /api/ingresos/{id}
   - DELETE /api/ingresos/{id}
2. Revisar logs de Spring Boot
```

---

## 📊 Endpoints Requeridos

### Autenticación

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "demo123"
}

Respuesta (200 OK):
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "nombre": "Administrador",
    "usuario": "admin",
    "rol": "ADMIN"
  }
}
```

### CRUD Registros

```http
# Obtener todos
GET /api/ingresos
Respuesta: RegistroIngreso[]

# Obtener uno
GET /api/ingresos/123
Respuesta: RegistroIngreso

# Crear nuevo
POST /api/ingresos
Content-Type: application/json

{
  "tecnicoNombre": "Juan Pérez",
  "dataCenterId": "1",
  "salaId": "1-1",
  "tipoTicket": "EMERGENCIA",
  "numeroTicket": "TICK-001",
  "fotoTecnico": "data:image/png;base64,...",  // Opcional
  "coordenadasGPS": {                          // Opcional
    "latitud": -33.4489,
    "longitud": -70.6693,
    "accuracy": 10,
    "timestamp": "2025-12-16T00:00:00Z"
  }
}

Respuesta (201 Created): RegistroIngreso con ID asignado

# Actualizar
PUT /api/ingresos/123
Content-Type: application/json

{
  "estado": "COMPLETADO",
  "observaciones": "Trabajo finalizado"
}

Respuesta (200 OK): RegistroIngreso actualizado

# Eliminar
DELETE /api/ingresos/123
Respuesta (204 No Content)
```

---

## 🎯 Checklist de Integración

- [ ] Backend Spring Boot corriendo en puerto 8080
- [ ] CORS configurado en Spring Boot
- [ ] Endpoint `/api/auth/login` funcionando
- [ ] Endpoints CRUD (`/api/ingresos`) implementados
- [ ] Ionic app compilada sin errores (`ionic build`)
- [ ] `apiUrl` configurado en `environment.ts`
- [ ] `setOperationMode('api')` activado
- [ ] Login exitoso desde Ionic
- [ ] POST de nuevo registro funciona
- [ ] GET de registros funciona
- [ ] PUT de edición funciona
- [ ] DELETE de eliminación funciona
- [ ] Foto y GPS se envían correctamente
- [ ] Sin errores en consola del navegador
- [ ] Sin errores en logs de Spring Boot

---

## 📝 Notas Importantes

1. **Modo por defecto**: La aplicación inicia en modo `local` (localStorage)
2. **Activación manual**: Debes llamar explícitamente a `setOperationMode('api')`
3. **Fallback automático**: Si API falla, usa localStorage sin romper la app
4. **Logs condicionales**: Solo se muestran si `environment.enableLogs === true`
5. **JWT tokens**: Se almacenan en `localStorage` con key `auth_token`
6. **CORS**: Debe estar configurado en Spring Boot para `http://localhost:8100`

---

## 🚀 Despliegue a Producción

Para producción, editar `environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  enableLogs: false,  // ❌ Sin logs en producción
  appName: 'DataCenter Demo',
  version: '1.0.0',
  apiUrl: 'https://mi-backend-produccion.com/api'  // 🌐 URL de producción
};
```

Compilar para producción:
```bash
ionic build --prod
```

---

**✅ Sistema listo para conectarse con Spring Boot y calificar a la eximición del examen final.**
