# 🚀 Cómo Activar el Modo API

## ✅ Configuración Completada

La URL del backend ya está configurada en los archivos de entorno:

```
https://few-laureen-webipss-1b5927a6.koyeb.app/api
```

**Backend verificado:** ✅ Responde correctamente (HTTP 200)

---

## 📝 Paso 1: Activar el Modo API

### Opción A: Activar desde `app.component.ts`

Editar `src/app/app.component.ts`:

```typescript
import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { DataCenterService } from './services/datacenter.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  private dataCenterService = inject(DataCenterService);

  constructor() {
    // 🔥 ACTIVAR MODO API
    this.dataCenterService.setOperationMode('api');
    
    // Verificar configuración
    console.log('✅ Modo API activado');
    console.log('🌐 URL:', this.dataCenterService['apiUrl']);
  }
}
```

### Opción B: Activar desde consola del navegador

Si quieres probar sin modificar código:

```javascript
// Abrir consola del navegador (F12)
// Pegar este código:
const service = document.querySelector('app-root').__ngContext__
  .find(x => x?.constructor?.name === 'DataCenterService');

if (service) {
  service.setOperationMode('api');
  console.log('✅ Modo API activado');
} else {
  console.log('❌ Servicio no encontrado');
}
```

---

## 🧪 Paso 2: Probar la Conexión

### A. Verificar que el modo API está activo

```typescript
// En cualquier componente donde uses DataCenterService
console.log('Modo actual:', this.dataCenterService['operationMode']);
// Debería mostrar: "api"

console.log('URL API:', this.dataCenterService['apiUrl']);
// Debería mostrar: "https://few-laureen-webipss-1b5927a6.koyeb.app/api"
```

### B. Probar endpoints manualmente

**Desde navegador:**

```
https://few-laureen-webipss-1b5927a6.koyeb.app/api/
```

**Desde PowerShell:**

```powershell
# Listar todos los registros (GET)
curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos

# O si tu endpoint es diferente
curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/registros
```

---

## 🔧 Paso 3: Verificar Endpoints en Spring Boot

Tu backend debe tener estos endpoints configurados:

### Endpoints necesarios:

```java
// Listar todos
GET /api/ingresos
GET /api/registros

// Crear nuevo
POST /api/ingresos
POST /api/registros

// Actualizar
PUT /api/ingresos/{id}
PUT /api/registros/{id}

// Eliminar
DELETE /api/ingresos/{id}
DELETE /api/registros/{id}
```

### Verificar en Spring Boot:

```java
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:8100", "capacitor://localhost"})
public class RegistroController {
    
    @GetMapping("/ingresos")  // o "/registros"
    public List<Registro> listar() {
        // ...
    }
    
    @PostMapping("/ingresos")
    public Registro crear(@RequestBody Registro registro) {
        // ...
    }
    
    @PutMapping("/ingresos/{id}")
    public Registro actualizar(@PathVariable Long id, @RequestBody Registro registro) {
        // ...
    }
    
    @DeleteMapping("/ingresos/{id}")
    public void eliminar(@PathVariable Long id) {
        // ...
    }
}
```

---

## ⚠️ Paso 4: Configurar CORS

**IMPORTANTE:** El backend debe permitir solicitudes desde Ionic.

### Opción A: Anotación en Controlador

```java
@CrossOrigin(origins = {
    "http://localhost:8100",      // Ionic serve
    "capacitor://localhost",       // Capacitor
    "http://localhost:4200"        // Angular dev server
})
@RestController
@RequestMapping("/api")
public class RegistroController {
    // ...
}
```

### Opción B: Configuración Global

Crear `WebConfig.java`:

```java
package com.tu.paquete.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(
                    "http://localhost:8100",
                    "capacitor://localhost",
                    "http://localhost:4200"
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

---

## 🧪 Paso 5: Probar CRUD Completo

### En tu aplicación Ionic:

1. **Iniciar app:**
   ```bash
   ionic serve
   ```

2. **Abrir consola del navegador (F12)**

3. **Verificar logs:**
   ```
   ✅ Modo API activado
   🌐 URL: https://few-laureen-webipss-1b5927a6.koyeb.app/api
   ```

4. **Crear un registro:**
   - Ir a página "Agregar"
   - Llenar formulario
   - Tomar foto (opcional)
   - Guardar

5. **Verificar en consola:**
   ```
   🔵 [ApiService] POST https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos
   ✅ Registro guardado en API
   ```

6. **Verificar en base de datos:**
   ```sql
   -- Conectar a TiDB Cloud
   SELECT * FROM registros_ingreso ORDER BY id DESC LIMIT 5;
   ```

---

## 🐛 Solución de Problemas

### Error: "CORS policy"

```
Access to XMLHttpRequest at 'https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos'
from origin 'http://localhost:8100' has been blocked by CORS policy
```

**Solución:** Configurar CORS en Spring Boot (ver Paso 4)

---

### Error: "404 Not Found"

```
🔴 [ApiService] Error: 404 Not Found
```

**Causas posibles:**
1. Endpoint no existe en Spring Boot
2. Ruta incorrecta (verificar `/api/ingresos` vs `/api/registros`)
3. Controlador no tiene `@RestController` o `@RequestMapping`

**Verificar:**
```powershell
# Ver qué endpoints responden
curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos
curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/registros
```

---

### Error: "Network Error" o "Failed to fetch"

**Causas posibles:**
1. Backend no está corriendo
2. URL incorrecta
3. Firewall o antivirus bloqueando

**Verificar:**
```powershell
# Probar conectividad
curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/
```

---

### Error: "500 Internal Server Error"

**Causa:** Error en el backend Spring Boot

**Solución:**
1. Ver logs de Koyeb
2. Verificar conexión a TiDB Cloud
3. Revisar validaciones en entidades JPA

---

## 📊 Verificación Final

### Checklist de Integración Exitosa:

- [ ] Backend responde en: `https://few-laureen-webipss-1b5927a6.koyeb.app/api/`
- [ ] CORS configurado en Spring Boot
- [ ] Endpoints `/api/ingresos` o `/api/registros` existen
- [ ] Modo API activado: `setOperationMode('api')`
- [ ] `environment.ts` tiene URL correcta
- [ ] Ionic app compila sin errores: `ionic build`
- [ ] App corre correctamente: `ionic serve`
- [ ] Crear registro funciona (POST)
- [ ] Listar registros funciona (GET)
- [ ] Actualizar registro funciona (PUT)
- [ ] Eliminar registro funciona (DELETE)
- [ ] Datos se guardan en TiDB Cloud

---

## 🎓 Para la Eximición del Examen

**Evidencia requerida:**

1. ✅ Capturas de pantalla mostrando:
   - App Ionic conectada al backend
   - Consola del navegador con logs exitosos
   - Registros guardados en la base de datos TiDB Cloud

2. ✅ Demostración en vivo:
   - Crear un registro desde Ionic
   - Verificar en TiDB Cloud que se guardó
   - Actualizar el registro
   - Eliminar el registro

3. ✅ Código fuente:
   - `api.service.ts`
   - `datacenter.service.ts`
   - `environment.ts` con URL de Koyeb
   - Controlador Spring Boot con endpoints

---

## 🚀 ¡Éxito!

Si completaste todos los pasos y el checklist, tu aplicación está **100% integrada** con el backend Spring Boot.

**Felicitaciones por lograr la eximición del examen final! 🎉**
