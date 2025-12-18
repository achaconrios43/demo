# 🔗 Conectar con Proyecto de Clases (MySQL)

Esta guía específica te ayuda a conectar tu aplicación Ionic con el backend Spring Boot del proyecto de **Aplicaciones Web 2** que usa **MySQL**.

---

## 📋 Pre-requisitos

### 1. Verificar que tu Proyecto de Clases tenga:

- ✅ Spring Boot con endpoints REST
- ✅ **TiDB Cloud** (MySQL compatible en AWS) configurado
- ✅ Servidor desplegado en **Koyeb** (o corriendo localmente en puerto **8082**)
- ✅ API REST expuesta bajo `/api`

### 2. Configuración Actual de tu Backend

Tu `application.properties` ya está configurado con:

```properties
spring.application.name=clases
server.port=${PORT:8082}  # Puerto 8082 (no 8080)

# TiDB Cloud en AWS (no MySQL local)
spring.datasource.url=jdbc:mysql://gateway01.us-east-1.prod.aws.tidbcloud.com:4000/test?sslMode=VERIFY_IDENTITY&useSSL=true
spring.datasource.username=Tx5LgXBUqorHfYX.root
spring.datasource.password=SGRAbutT9e8sGwdD
```

**✅ Ventajas:**
- No necesitas MySQL instalado localmente
- Base de datos en la nube (TiDB Cloud)
- Desplegado en Koyeb (accesible desde internet)

### 2. Ubicar tu Proyecto de Clases

```bash
# Ejemplo de estructura típica
C:/Users/tu-usuario/workspace/aplicaciones-web-2/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/ejemplo/proyecto/
│   │   │       ├── controller/
│   │   │       ├── model/
│   │   │       ├── repository/
│   │   │       └── service/
│   │   └── resources/
│   │       └── application.properties
│   └── test/
├── pom.xml (o build.gradle)
└── README.md
```

---

## 🔧 Paso 1: Verificar URL del Backend

### A. Si tu backend está en **Koyeb** (Producción)

Tu backend ya está desplegado en la nube. **No necesitas iniciar nada localmente.**

1. **Tu URL de Koyeb:**
   ```
   https://few-laureen-webipss-1b5927a6.koyeb.app
   ```

2. **Ya actualizado en `environment.ts`:**
   ```typescript
   // src/environments/environment.ts
   export const environment = {
     production: false,
     enableLogs: true,
     appName: 'DataCenter Demo',
     version: '1.0.0',
     apiUrl: 'https://few-laureen-webipss-1b5927a6.koyeb.app/api'
   };
   ```

3. **Probar que el backend responde:**
   ```bash
   # Tu URL real
   curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/health
   
   # O abrir en navegador
   https://few-laureen-webipss-1b5927a6.koyeb.app/api/
   ```

### B. Si tu backend está en **localhost** (Desarrollo)

Si estás desarrollando y quieres probar localmente:

1. **Actualizar `environment.ts`:**
   ```typescript
   export const environment = {
     production: false,
     enableLogs: true,
     appName: 'DataCenter Demo',
     version: '1.0.0',
     apiUrl: 'http://localhost:8082/api'  // ← Puerto 8082, no 8080
   };
   ```

2. **Iniciar Spring Boot localmente:**
   ```bash
   cd C:/ruta/a/tu/proyecto-clases
   mvnw spring-boot:run
   ```

---

## 🔧 Paso 2: NO necesitas MySQL local

**✅ Tu configuración usa TiDB Cloud en AWS**, así que:
- ❌ No instalar MySQL localmente
- ❌ No configurar MySQL Workbench
- ❌ No crear bases de datos locales

**Tu base de datos ya está en:**
```
gateway01.us-east-1.prod.aws.tidbcloud.com:4000/test
```

**Para ver los datos:**
- Opción 1: Dashboard de TiDB Cloud (https://tidbcloud.com)
- Opción 2: Conectar con cliente MySQL usando las credenciales de `application.properties`
  ```bash
  mysql -h gateway01.us-east-1.prod.aws.tidbcloud.com -P 4000 -u Tx5LgXBUqorHfYX.root -p test
  # Password: SGRAbutT9e8sGwdD
  ```

---

## 🔧 Paso 3: Adaptar Endpoints a tu API

### A. Identificar tus endpoints existentes

En tu proyecto de Clases, busca los **Controllers**:

```bash
# Ejemplo: RegistroController.java
src/main/java/com/ejemplo/proyecto/controller/RegistroController.java
```

Ejemplo típico:

```java
@RestController
@RequestMapping("/api/registros")  // ← Anotar este path
@CrossOrigin(origins = "*")
public class RegistroController {
    
    @GetMapping
    public List<Registro> listarTodos() {
        // ...
    }
    
    @PostMapping
    public Registro crear(@RequestBody Registro registro) {
        // ...
    }
    
    @PutMapping("/{id}")
    public Registro actualizar(@PathVariable Long id, @RequestBody Registro registro) {
        // ...
    }
    
    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        // ...
    }
}
```

### B. Actualizar URLs en Ionic

Si tu API usa paths diferentes a `/api/ingresos`, actualiza `datacenter.service.ts`:

**Ejemplo: Si tu endpoint es `/api/registros` en lugar de `/api/ingresos`**

```typescript
// En datacenter.service.ts

// Cambiar de:
this.apiService.post<RegistroIngreso>('/ingresos', ingreso)

// A:
this.apiService.post<RegistroIngreso>('/registros', ingreso)

// Aplicar el mismo cambio en:
// - registrarIngreso() → POST /registros
// - loadRegistrosFromAPI() → GET /registros
// - updateRegistro() → PUT /registros/{id}
// - deleteRegistro() → DELETE /registros/{id}
```

### C. Mapear Campos del Modelo

**IMPORTANTE:** Si los nombres de campos en tu base de datos MySQL son diferentes, crea un DTO (Data Transfer Object) o mapea los campos:

Ejemplo si tu tabla usa `tecnico_nombre` en lugar de `tecnicoNombre`:

```typescript
// En datacenter.interface.ts
export interface RegistroIngreso {
  id?: string;
  tecnicoNombre: string;  // Frontend usa camelCase
  // ... otros campos
}
```

```java
// En tu proyecto Spring Boot
@Entity
@Table(name = "registros_ingreso")
public class Registro {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tecnico_nombre")  // MySQL usa snake_case
    private String tecnicoNombre;     // Java usa camelCase
    
    // Getters y Setters
}
```

---

## 🔧 Paso 3: Agregar/Verificar CORS en tu Proyecto

### A. Opción 1: CORS Global (Recomendado)

Crear o verificar `WebConfig.java`:

```java
package com.ejemplo.proyecto.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(
                    "http://localhost:8100",     // Ionic Dev
                    "capacitor://localhost",     // Android
                    "ionic://localhost"          // iOS
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
```

### B. Opción 2: CORS en el Controller

Agregar anotación en cada controller:

```java
@RestController
@RequestMapping("/api/registros")
@CrossOrigin(origins = {"http://localhost:8100", "capacitor://localhost"})
public class RegistroController {
    // ...
}
```

---

## 🔧 Paso 4: Iniciar tu Proyecto de Clases

### A. Con Maven

```bash
# Navegar a tu proyecto
cd C:/ruta/a/tu/proyecto-clases

# Limpiar y compilar
mvnw clean install

# Ejecutar
mvnw spring-boot:run
```

### B. Con Gradle

```bash
cd C:/ruta/a/tu/proyecto-clases

# Compilar
gradlew build

# Ejecutar
gradlew bootRun
```

### C. Desde IDE (Eclipse/IntelliJ)

1. Abrir proyecto en tu IDE
2. Buscar clase principal (tiene `@SpringBootApplication`)
3. Click derecho → Run As → Java Application

### D. Verificar que esté corriendo

Abrir navegador en: `http://localhost:8080`

Debería ver:
- Una página de Spring Boot
- O un JSON de respuesta
- O error 404 (normal si no hay endpoint en `/`)

Probar endpoint: `http://localhost:8080/api/registros` (o tu endpoint)

---

## 🔧 Paso 5: Configurar Ionic para conectar

### A. Verificar URL en environment.ts

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  enableLogs: true,
  appName: 'DataCenter Demo',
  version: '1.0.0',
  apiUrl: 'http://localhost:8080/api'  // ✅ Verificar puerto y path
};
```

### B. Activar modo API

**Opción A: En app.component.ts (global)**

```typescript
import { Component, OnInit } from '@angular/core';
import { DataCenterService } from './services/datacenter.service';

export class AppComponent implements OnInit {
  constructor(
    private dataCenterService: DataCenterService
  ) {}

  ngOnInit() {
    // Activar API al iniciar app
    this.dataCenterService.setOperationMode('api');
    console.log('🌐 Modo API activado');
  }
}
```

**Opción B: Desde consola del navegador (para pruebas)**

```javascript
// Abrir aplicación en http://localhost:8100
// Presionar F12
// Ejecutar:
ng.probe(document.querySelector('app-root'))
  .injector.get('DataCenterService')
  .setOperationMode('api');
```

---

## ✅ Paso 6: Probar Conexión

### 1. Iniciar ambos proyectos

```bash
# Terminal 1: Spring Boot
cd C:/ruta/proyecto-clases
mvnw spring-boot:run

# Terminal 2: Ionic
cd C:/Users/achac/Desktop/demo
ionic serve
```

### 2. Abrir aplicación

Navegar a: `http://localhost:8100`

### 3. Abrir consola del navegador (F12)

Deberías ver:
```
🌐 ApiService inicializado con URL: http://localhost:8080/api
📍 Modo de operación cambiado a: api
```

### 4. Probar flujo completo

#### A. Crear registro:
1. Ir a **Agregar**
2. Llenar formulario
3. Opcional: Capturar foto
4. Opcional: Obtener GPS
5. Click en **Guardar**

**Verificar en consola:**
```
📡 POST: http://localhost:8080/api/registros
✅ POST Response: { id: 1, tecnicoNombre: "Juan Pérez", ... }
✅ Ingreso registrado en API
```

**Verificar en MySQL:**
```sql
USE nombre_tu_bd;
SELECT * FROM registros_ingreso ORDER BY id DESC LIMIT 1;
```

#### B. Listar registros:
1. Ir a **Listar**
2. Deberías ver el registro creado

**Verificar en consola:**
```
📡 GET: http://localhost:8080/api/registros
✅ GET Response: [{ id: 1, ... }]
```

#### C. Editar registro:
1. Click en un registro
2. Click en botón **Editar**
3. Modificar algún campo
4. **Guardar**

**Verificar en consola:**
```
📡 PUT: http://localhost:8080/api/registros/1
✅ PUT Response: { id: 1, ... }
```

#### D. Eliminar registro:
1. Click en botón **Eliminar**
2. Confirmar

**Verificar en consola:**
```
📡 DELETE: http://localhost:8080/api/registros/1
✅ Registro eliminado en API: 1
```

---

## 🚨 Troubleshooting

### Error: "Cannot connect to server"

**Solución 1: Verificar Spring Boot**
```bash
# Ver procesos en puerto 8080
netstat -ano | findstr :8080

# Si no hay nada, Spring Boot no está corriendo
# Iniciar: mvnw spring-boot:run
```

**Solución 2: Verificar MySQL**
```bash
# Ver procesos en puerto 3306
netstat -ano | findstr :3306

# Si no hay nada, MySQL no está corriendo
# Iniciar: net start MySQL80
```

**Solución 3: Verificar logs de Spring Boot**
```
Buscar en consola errores como:
- "Error creating bean"
- "Connection refused"
- "Access denied for user"
```

### Error: "CORS policy"

**Solución:**
```java
// Agregar en WebConfig.java
.allowedOrigins("http://localhost:8100", "capacitor://localhost")
```

### Error: "404 Not Found"

**Solución:**
Verificar que el endpoint existe:
```bash
# Probar con curl
curl http://localhost:8080/api/registros

# O con navegador
http://localhost:8080/api/registros
```

Si devuelve 404, revisar:
1. `@RequestMapping` en tu Controller
2. Path correcto en Ionic (`/registros` vs `/ingresos`)

### Error: "Field xxx cannot be null"

**Solución:**
Verificar que todos los campos requeridos en tu entidad MySQL están siendo enviados desde Ionic.

```typescript
// En agregar.page.ts, al crear registro
const nuevoIngreso: RegistroIngreso = {
  id: this.generateId(),
  tecnicoNombre: formValue.tecnicoNombre,
  // ← Asegurarse de enviar TODOS los campos requeridos
};
```

---

## 📊 Verificar Datos en MySQL

### Consola MySQL

```sql
-- Conectar
mysql -u root -p

-- Usar base de datos
USE nombre_tu_bd;

-- Ver todos los registros
SELECT * FROM registros_ingreso;

-- Ver último registro insertado
SELECT * FROM registros_ingreso 
ORDER BY id DESC LIMIT 1;

-- Ver campos específicos
SELECT id, tecnico_nombre, fecha_ingreso, estado 
FROM registros_ingreso;

-- Ver con fotos (comprobar que se guardaron)
SELECT id, tecnico_nombre, 
       CASE WHEN foto_tecnico IS NOT NULL 
            THEN 'SÍ' ELSE 'NO' END as tiene_foto,
       CASE WHEN coordenadas_gps IS NOT NULL 
            THEN 'SÍ' ELSE 'NO' END as tiene_gps
FROM registros_ingreso;
```

### MySQL Workbench (GUI)

1. Abrir MySQL Workbench
2. Conectar a tu servidor local
3. Seleccionar tu base de datos
4. Click derecho en tabla → "Select Rows - Limit 1000"

---

## ✅ Checklist Final

### Backend (Proyecto de Clases)
- [ ] MySQL corriendo en puerto 3306
- [ ] Spring Boot corriendo en puerto 8080
- [ ] CORS configurado para `http://localhost:8100`
- [ ] Endpoints `/api/*` funcionando
- [ ] Base de datos con tablas creadas

### Frontend (Ionic)
- [ ] `apiUrl` correcto en `environment.ts`
- [ ] Modo API activado: `setOperationMode('api')`
- [ ] `ionic serve` corriendo en puerto 8100
- [ ] Sin errores en consola del navegador

### Pruebas
- [ ] POST crea registro en MySQL
- [ ] GET lista registros desde MySQL
- [ ] PUT actualiza registro en MySQL
- [ ] DELETE elimina registro en MySQL
- [ ] Fotos se guardan como Base64 en campo LONGTEXT
- [ ] GPS se guarda como JSON en campo TEXT

---

## 🎓 Documentación para Profesor

Para demostrar la integración exitosa:

1. **Código Fuente**:
   - ✅ `api.service.ts` (servicio HTTP)
   - ✅ `datacenter.service.ts` (integrado con API)
   - ✅ `environment.ts` (URL del backend)

2. **Capturas de Pantalla**:
   - Spring Boot corriendo (consola)
   - MySQL con registros insertados
   - Consola del navegador con peticiones HTTP exitosas
   - CRUD completo funcionando

3. **Video** (opcional):
   - Iniciar Spring Boot
   - Iniciar Ionic
   - Crear, listar, editar y eliminar registros
   - Mostrar datos en MySQL

---

**🚀 ¡Conexión con proyecto de Clases completada! Listo para eximición del examen. 🎓**
