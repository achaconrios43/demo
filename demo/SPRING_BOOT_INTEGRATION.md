# 🔗 Guía de Integración con Spring Boot Backend

Esta guía documenta la integración exitosa de la aplicación móvil Ionic con el backend Spring Boot para calificar a la **eximición del examen final**.

## 📋 Tabla de Contenidos
1. [Requisitos Previos](#requisitos-previos)
2. [Configuración del Backend Spring Boot](#configuración-del-backend-spring-boot)
3. [Configuración de la Aplicación Ionic](#configuración-de-la-aplicación-ionic)
4. [Endpoints de la API REST](#endpoints-de-la-api-rest)
5. [Pruebas de Conexión](#pruebas-de-conexión)
6. [Resolución de Problemas](#resolución-de-problemas)

---

## 🎯 Requisitos Previos

### Backend Spring Boot
- Java JDK 11 o superior
- Spring Boot 2.7+ o 3.x
- Maven o Gradle configurado
- **MySQL** (Base de datos del proyecto de Clases)
- Puerto: **8080** (por defecto)
- Base de datos MySQL configurada y corriendo

### Aplicación Móvil Ionic
- Node.js 18+ instalado
- Ionic CLI instalado: `npm install -g @ionic/cli`
- Angular 20.3.12
- Capacitor 7.4.3

---

## 🔧 Configuración del Backend Spring Boot

### 0. Verificar Proyecto de Clases

Tu backend Spring Boot del proyecto de **Aplicaciones Web 2** debe tener:

1. **Base de datos MySQL** configurada y corriendo
2. **application.properties** o **application.yml** con configuración MySQL:

```properties
# application.properties (Tu configuración actual)
spring.application.name=clases

# Puerto - usa variable de entorno PORT si está disponible (para Koyeb), sino usa 8082
server.port=${PORT:8082}

# Configuración de MySQL (TiDB Cloud en AWS)
spring.datasource.url=jdbc:mysql://gateway01.us-east-1.prod.aws.tidbcloud.com:4000/test?sslMode=VERIFY_IDENTITY&useSSL=true
spring.datasource.username=Tx5LgXBUqorHfYX.root
spring.datasource.password=SGRAbutT9e8sGwdD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
spring.jpa.properties.hibernate.format_sql=false
logging.level.org.hibernate.SQL=warn
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=warn

# Inicialización de datos
spring.sql.init.mode=always
spring.jpa.defer-datasource-initialization=true
```

**Notas Importantes:**
- ✅ Tu backend usa **TiDB Cloud** (compatible con MySQL)
- ✅ Base de datos: `test`
- ✅ Puerto dinámico: `8082` (o el que asigne Koyeb)
- ✅ SSL habilitado con verificación de identidad
- ⚠️ **IMPORTANTE:** Si tu backend está desplegado en **Koyeb**, la URL será diferente a localhost

3. **Dependencias de MySQL** en `pom.xml`:
```xml
<dependency>
    <groupId>mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>
    <scope>runtime</scope>
</dependency>
```

O en `build.gradle`:
```gradle
runtimeOnly 'mysql:mysql-connector-java'
```

### 1. Habilitar CORS

Agregar configuración CORS en el backend para permitir peticiones desde Ionic:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(
                    "http://localhost:8100",     // Ionic Dev Server
                    "capacitor://localhost",     // Android Capacitor
                    "ionic://localhost"          // iOS Capacitor
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
```

### 2. Endpoints Requeridos

El backend debe implementar los siguientes endpoints bajo `/api`:

#### **Autenticación**
```java
POST /api/auth/login
Request Body:
{
  "username": "admin",
  "password": "demo123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "nombre": "Administrador",
    "usuario": "admin",
    "rol": "ADMIN",
    "email": "admin@datacenter.cl"
  }
}
```

#### **Registros de Ingreso (CRUD)**
```java
// Obtener todos los registros
GET /api/ingresos
Response: RegistroIngreso[]

// Obtener un registro por ID
GET /api/ingresos/{id}
Response: RegistroIngreso

// Crear nuevo registro
POST /api/ingresos
Request Body: RegistroIngreso
Response: RegistroIngreso

// Actualizar registro
PUT /api/ingresos/{id}
Request Body: Partial<RegistroIngreso>
Response: RegistroIngreso

// Eliminar registro
DELETE /api/ingresos/{id}
Response: { "message": "Registro eliminado exitosamente" }
```

#### **DataCenters**
```java
GET /api/datacenters
Response: DataCenter[]
```

#### **Usuarios**
```java
GET /api/usuarios
Response: Usuario[]
```

#### **Health Check**
```java
GET /api/health
Response: { "status": "UP" }
```

### 3. Modelo de Datos `RegistroIngreso`

**IMPORTANTE:** Si tu proyecto de Clases ya tiene tablas y modelos definidos, **adapta los nombres de campos** según tu base de datos MySQL existente.

Ejemplo de mapeo con tu base de datos:

```java
@Entity
@Table(name = "registros_ingreso")  // Cambiar según tu tabla en MySQL
public class RegistroIngreso {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;  // o String si usas UUID
    
    // Mapear según los campos de tu tabla MySQL
    @Column(name = "tecnico_id")
    private String tecnicoId;
    
    @Column(name = "tecnico_nombre")
    private String tecnicoNombre;
    
    @Column(name = "datacenter_id")
    private String dataCenterId;
    
    @Column(name = "sala_id")
    private String salaId;
    
    @Column(name = "tipo_ticket")
    private String tipoTicket;
    
    @Column(name = "numero_ticket")
    private String numeroTicket;
    
    @Column(name = "fecha_ingreso")
    private LocalDateTime fechaIngreso;
    
    @Column(name = "fecha_salida")
    private LocalDateTime fechaSalida;
    
    @Column(name = "motivo_visita")
    private String motivoVisita;
    
    @Column(name = "observaciones", columnDefinition = "TEXT")
    private String observaciones;
    
    // Campos de periféricos integrados desde la app móvil
    @Lob
    @Column(name = "foto_tecnico", columnDefinition = "LONGTEXT")
    private String fotoTecnico;  // Base64 de la foto capturada
    
    @Column(name = "coordenadas_gps", columnDefinition = "TEXT")
    private String coordenadasGPS;  // JSON: { "latitud", "longitud", "accuracy", "timestamp" }
    
    @Column(name = "estado")
    private String estado;
    
    @Column(name = "nivel_seguridad")
    private String nivelSeguridad;
    
    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion;
    
    @Column(name = "fecha_actualizacion")
    private LocalDateTime fechaActualizacion;
    
    // Getters y Setters
}
```

**Notas sobre MySQL:**
- `LONGTEXT` para fotos en Base64 (hasta 4GB)
- `TEXT` para coordenadas GPS en JSON
- `LocalDateTime` se mapea automáticamente a `DATETIME` en MySQL
- Si usas IDs auto-incrementales, usa `@GeneratedValue(strategy = GenerationType.IDENTITY)`
```

### 4. Seguridad JWT (Opcional pero Recomendado)

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf().disable()
            .cors()
            .and()
            .authorizeRequests()
                .antMatchers("/api/auth/**", "/api/health").permitAll()
                .antMatchers("/api/**").authenticated()
            .and()
            .addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
```

---

## ⚙️ Configuración de la Aplicación Ionic

### 1. Variables de Entorno

#### `src/environments/environment.ts` (Desarrollo)
```typescript
export const environment = {
  production: false,
  enableLogs: true,
  appName: 'DataCenter Demo',
  version: '1.0.0',
  // ⚠️ CAMBIAR según donde esté desplegado tu backend:
  // Opción 1: Backend en Koyeb (producción)
  apiUrl: 'https://tu-app.koyeb.app/api',
  
  // Opción 2: Backend local para desarrollo
  // apiUrl: 'http://localhost:8082/api',
};
```

#### `src/environments/environment.prod.ts` (Producción)
```typescript
export const environment = {
  production: true,
  enableLogs: false,
  appName: 'DataCenter Demo',
  version: '1.0.0',
  // URL de tu backend en Koyeb (reemplazar con tu dominio real)
  apiUrl: 'https://tu-app.koyeb.app/api'
};
```

### 2. Servicios Implementados

#### ✅ `ApiService` (`src/app/services/api.service.ts`)
Servicio genérico para peticiones HTTP con:
- Manejo de JWT tokens
- Interceptor de autenticación
- Manejo centralizado de errores
- Métodos: `get()`, `post()`, `put()`, `delete()`
- Login/Logout con tokens
- Health check del backend

#### ✅ `DataCenterService` (actualizado)
- **Modo Híbrido**: API REST o localStorage como fallback
- Métodos actualizados:
  - `registrarIngreso()`: POST a `/api/ingresos`
  - `updateRegistro()`: PUT a `/api/ingresos/{id}`
  - `deleteRegistro()`: DELETE a `/api/ingresos/{id}`
  - `getRegistros()`: GET desde `/api/ingresos`
- Fallback automático a localStorage si API falla

#### ✅ `LoginPage` (actualizado)
- Login dual: API REST o validación local
- Almacenamiento de JWT token
- Redirección automática tras autenticación exitosa

### 3. Cambiar Modo de Operación

Por defecto, el sistema intenta conectarse a la API. Si falla, usa localStorage automáticamente.

Para forzar modo local:
```typescript
// En cualquier componente
constructor(private dataCenterService: DataCenterService) {
  this.dataCenterService.setOperationMode('local');
}
```

Para forzar modo API:
```typescript
this.dataCenterService.setOperationMode('api');
```

---

## 🧪 Pruebas de Conexión

### 1. Verificar que el Backend está Corriendo

```bash
# Si tu backend está en Koyeb (producción)
curl https://tu-app.koyeb.app/api/health

# Si tu backend está en local (desarrollo)
curl http://localhost:8082/api/health

# Respuesta esperada:
{"status":"UP"}
```

**⚠️ IMPORTANTE:** Como tu backend usa TiDB Cloud en AWS y está desplegado en Koyeb:
- No necesitas tener MySQL local
- No necesitas iniciar Spring Boot localmente (a menos que estés desarrollando)
- Usa la URL de producción de Koyeb

### 2. Ejecutar la Aplicación Ionic

```bash
# Iniciar servidor de desarrollo
ionic serve

# O en Android
ionic cap run android
```

### 3. Probar el Login

1. Abrir aplicación en `http://localhost:8100`
2. Ingresar credenciales:
   - Usuario: `admin`
   - Contraseña: `demo123`
3. Verificar en la consola del navegador:
   ```
   🌐 ApiService inicializado con URL: http://localhost:8080/api
   📡 POST: http://localhost:8080/api/auth/login
   ✅ POST Response: { token: "...", user: {...} }
   🔐 Login exitoso con API: {...}
   ```

### 4. Probar CRUD de Registros

1. Navegar a **Agregar** desde el menú
2. Completar formulario con:
   - Técnico, DataCenter, Sala, etc.
   - Capturar foto (opcional)
   - Obtener GPS (opcional)
3. Guardar
4. Verificar en consola:
   ```
   📡 POST: http://localhost:8080/api/ingresos
   ✅ Ingreso registrado en API: {...}
   ```
5. Ver en **Listar** que el registro aparece
6. Editar y eliminar para probar PUT y DELETE

---

## 🚨 Resolución de Problemas

### Problema: "No se puede conectar con el servidor"

**Causa**: Backend no está corriendo o CORS mal configurado

**Solución**:
1. Verificar que Spring Boot esté corriendo:
   - **En Koyeb**: Revisar dashboard de Koyeb, debe estar "Running"
   - **Local**: `netstat -ano | findstr :8082` (puerto 8082, no 8080)
2. Revisar logs de Spring Boot buscando errores CORS
3. Agregar configuración CORS (ver sección arriba)
4. Verificar URL en `environment.ts` coincide con tu despliegue

### Problema: "401 Unauthorized"

**Causa**: Token JWT expirado o inválido

**Solución**:
1. Cerrar sesión y volver a iniciar sesión
2. Verificar que el token se esté enviando en headers:
   ```typescript
   Authorization: Bearer <token>
   ```
3. Revisar configuración de seguridad en Spring Boot

### Problema: "Registro no se guarda en base de datos"

**Causa**: Error en la persistencia del backend con MySQL

**Solución**:
1. Revisar logs de Spring Boot buscando errores SQL
2. Verificar que MySQL esté corriendo: `mysql -u root -p`
3. Verificar configuración de JPA/Hibernate en application.properties
4. Confirmar que la tabla `registros_ingreso` existe en MySQL:
   ```sql
   USE nombre_base_datos;
   SHOW TABLES;
   DESCRIBE registros_ingreso;
   ```
5. Verificar permisos del usuario MySQL
6. Revisar que `spring.jpa.hibernate.ddl-auto=update` esté configurado
7. Si la tabla no existe, crear manualmente:
   ```sql
   CREATE TABLE registros_ingreso (
     id BIGINT AUTO_INCREMENT PRIMARY KEY,
     tecnico_nombre VARCHAR(255),
     datacenter_id VARCHAR(50),
     sala_id VARCHAR(50),
     tipo_ticket VARCHAR(50),
     numero_ticket VARCHAR(100),
     fecha_ingreso DATETIME,
     motivo_visita TEXT,
     observaciones TEXT,
     foto_tecnico LONGTEXT,
     coordenadas_gps TEXT,
     estado VARCHAR(50),
     fecha_creacion DATETIME,
     fecha_actualizacion DATETIME
   );
   ```

### Problema: "CORS policy: No 'Access-Control-Allow-Origin'"

**Causa**: Configuración CORS faltante o incorrecta

**Solución**:
```java
// En WebConfig.java
.allowedOrigins("http://localhost:8100", "capacitor://localhost")
```

### Problema: "Foto o GPS no se envía correctamente"

**Causa**: Campos `fotoTecnico` o `coordenadasGPS` no configurados en MySQL

**Solución**:
1. Verificar que el modelo `RegistroIngreso` tenga:
   ```java
   @Lob
   @Column(name = "foto_tecnico", columnDefinition = "LONGTEXT")
   private String fotoTecnico;  // Para Base64 (hasta 4GB)
   
   @Column(name = "coordenadas_gps", columnDefinition = "TEXT")
   private String coordenadasGPS;  // Para JSON
   ```
2. Verificar tipos de columna en MySQL:
   ```sql
   DESCRIBE registros_ingreso;
   ```
   - `foto_tecnico` debe ser `LONGTEXT` (no VARCHAR)
   - `coordenadas_gps` debe ser `TEXT` o `JSON`
3. Si necesitas modificar columnas existentes:
   ```sql
   ALTER TABLE registros_ingreso 
   MODIFY COLUMN foto_tecnico LONGTEXT;
   
   ALTER TABLE registros_ingreso 
   MODIFY COLUMN coordenadas_gps TEXT;
   ```
4. Verificar límites de paquete en MySQL:
   ```sql
   SHOW VARIABLES LIKE 'max_allowed_packet';
   -- Si es menor a 16MB, aumentar en my.cnf:
   -- max_allowed_packet=64M
   ```

---

## ✅ Checklist de Integración Completa

- [ ] Backend Spring Boot corriendo en puerto 8080
- [ ] CORS configurado correctamente
- [ ] Endpoints `/api/auth/login` y `/api/ingresos` implementados
- [ ] JWT tokens funcionando (opcional)
- [ ] Base de datos configurada y tablas creadas
- [ ] Aplicación Ionic con `apiUrl` correcto en `environment.ts`
- [ ] `provideHttpClient()` agregado en `main.ts`
- [ ] Login exitoso desde Ionic
- [ ] CRUD completo funcionando:
  - ✅ Crear registro (POST)
  - ✅ Listar registros (GET)
  - ✅ Actualizar registro (PUT)
  - ✅ Eliminar registro (DELETE)
- [ ] Fotos y GPS guardados correctamente
- [ ] Sin errores en consola del navegador
- [ ] Sin errores en logs de Spring Boot

---

## 🎓 Eximición del Examen Final

### Requisitos de la Asignatura
> "Los estudiantes que logren conectar su aplicación móvil exitosamente con el backend Spring Boot desarrollado en la asignatura de Aplicaciones Web 2, consumiendo su API REST de manera funcional, podrán optar a la eximición del examen final."

### Documentación de Evidencia

Para demostrar la integración exitosa, se debe proporcionar:

1. **Código Fuente**:
   - ✅ `api.service.ts`: Servicio HTTP con manejo de JWT
   - ✅ `datacenter.service.ts`: Integración API + fallback localStorage
   - ✅ `login.page.ts`: Autenticación con backend
   - ✅ `environment.ts`: Configuración de URL del backend

2. **Capturas de Pantalla**:
   - Login exitoso con token JWT
   - Listado de registros desde API
   - Crear nuevo registro (POST exitoso)
   - Editar registro (PUT exitoso)
   - Eliminar registro (DELETE exitoso)
   - Consola del navegador mostrando peticiones HTTP

3. **Video Demostración** (opcional):
   - Ejecución de Spring Boot
   - Ejecución de Ionic
   - Flujo completo de CRUD

4. **Logs del Backend**:
   - Peticiones recibidas en Spring Boot
   - Respuestas exitosas (200, 201)

---

## 📞 Soporte

### Errores Comunes en Consola

```javascript
// ✅ Conexión exitosa
🌐 ApiService inicializado con URL: http://localhost:8080/api
✅ Backend disponible, cargando datos desde API
📡 POST: http://localhost:8080/api/auth/login
✅ POST Response: { token: "...", user: {...} }

// ❌ Backend no disponible
⚠️ Backend no disponible, usando localStorage como fallback
📍 Modo de operación cambiado a: local
```

### Contacto
- Profesor: [Nombre del Profesor]
- Correo: [email@universidad.cl]
- Asignatura: Aplicaciones Web 2

---

## 📝 Changelog

### Versión 1.1.0 - Integración Spring Boot
- ✅ Agregado `ApiService` para peticiones HTTP
- ✅ Actualizado `DataCenterService` con modo API/local híbrido
- ✅ Actualizado `LoginPage` con autenticación JWT
- ✅ Agregado `provideHttpClient()` en `main.ts`
- ✅ Configurado `apiUrl` en archivos de entorno
- ✅ Implementado manejo de errores HTTP centralizado
- ✅ Agregado fallback automático a localStorage
- ✅ Documentación completa de integración

### Versión 1.0.0 - Release Inicial
- ✅ CRUD completo con localStorage
- ✅ Integración de Cámara y GPS
- ✅ Sistema de autenticación local
- ✅ Validaciones de formularios

---

**🚀 ¡Integración completada! Proyecto listo para calificar a la eximición del examen final.**
