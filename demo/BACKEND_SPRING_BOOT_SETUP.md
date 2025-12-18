# 🔧 CONFIGURAR BACKEND SPRING BOOT - PASO A PASO

## 📋 ARCHIVOS A CREAR/MODIFICAR

---

## 1️⃣ Agregar Dependencias JWT al pom.xml

Agrega esto dentro de `<dependencies>`:

```xml
<!-- JWT para autenticación -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.11.5</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
```

---

## 2️⃣ Crear SecurityConfig.java

**Ubicación:** `src/main/java/com/example/clases/config/SecurityConfig.java`

```java
package com.example.clases.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(auth -> auth
                // ✅ Endpoints públicos (sin autenticación)
                .requestMatchers("/api/**").permitAll()
                .requestMatchers("/actuator/**").permitAll()
                // 🔒 Páginas web requieren login
                .requestMatchers("/login", "/css/**", "/js/**", "/images/**").permitAll()
                .anyRequest().authenticated()
            )
            .sessionManagement()
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS) // Sin sesiones
            .and()
            .formLogin()
                .loginPage("/login")
                .defaultSuccessUrl("/", true)
                .permitAll()
            .and()
            .logout()
                .logoutSuccessUrl("/login?logout")
                .permitAll();

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // ✅ Permitir cualquier origen (para desarrollo)
        configuration.setAllowedOriginPatterns(Arrays.asList("*"));
        
        // ✅ Métodos HTTP permitidos
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        
        // ✅ Headers permitidos
        configuration.setAllowedHeaders(Arrays.asList("*"));
        
        // ✅ Permitir credenciales
        configuration.setAllowCredentials(true);
        
        // ✅ Headers expuestos
        configuration.setExposedHeaders(Arrays.asList("Authorization", "Content-Type"));
        
        // ✅ Tiempo de cache de preflight
        configuration.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

---

## 3️⃣ Actualizar Entity IngresoTecnico.java

Agrega estos campos en tu entity:

```java
// Campos para periféricos (cámara y GPS)
@Column(name = "foto_tecnico", columnDefinition = "LONGTEXT")
private String fotoTecnico;

@Column(name = "coordenadas_gps", columnDefinition = "TEXT")
private String coordenadasGps;

// Getters y Setters
public String getFotoTecnico() {
    return fotoTecnico;
}

public void setFotoTecnico(String fotoTecnico) {
    this.fotoTecnico = fotoTecnico;
}

public String getCoordenadasGps() {
    return coordenadasGps;
}

public void setCoordenadasGps(String coordenadasGps) {
    this.coordenadasGps = coordenadasGps;
}
```

---

## 4️⃣ Crear RestController para API

**Ubicación:** `src/main/java/com/example/clases/controller/ApiIngresoController.java`

```java
package com.example.clases.controller;

import com.example.clases.entity.IngresoTecnico;
import com.example.clases.service.IngresoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ingresos")
@CrossOrigin(origins = "*")
public class ApiIngresoController {

    @Autowired
    private IngresoService ingresoService;

    // GET: Listar todos
    @GetMapping
    public ResponseEntity<List<IngresoTecnico>> listar() {
        try {
            List<IngresoTecnico> ingresos = ingresoService.listarTodos();
            return ResponseEntity.ok(ingresos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // GET: Obtener por ID
    @GetMapping("/{id}")
    public ResponseEntity<IngresoTecnico> obtenerPorId(@PathVariable Long id) {
        try {
            IngresoTecnico ingreso = ingresoService.obtenerPorId(id);
            if (ingreso != null) {
                return ResponseEntity.ok(ingreso);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // POST: Crear nuevo ingreso
    @PostMapping
    public ResponseEntity<?> crear(@RequestBody IngresoTecnico ingreso) {
        try {
            IngresoTecnico nuevoIngreso = ingresoService.guardar(ingreso);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Ingreso registrado exitosamente");
            response.put("data", nuevoIngreso);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Error al crear ingreso: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    // PUT: Actualizar ingreso
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Long id, @RequestBody IngresoTecnico ingreso) {
        try {
            IngresoTecnico existente = ingresoService.obtenerPorId(id);
            if (existente == null) {
                return ResponseEntity.notFound().build();
            }
            
            ingreso.setId(id);
            IngresoTecnico actualizado = ingresoService.guardar(ingreso);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Ingreso actualizado exitosamente");
            response.put("data", actualizado);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Error al actualizar: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    // DELETE: Eliminar ingreso
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            IngresoTecnico existente = ingresoService.obtenerPorId(id);
            if (existente == null) {
                return ResponseEntity.notFound().build();
            }
            
            ingresoService.eliminar(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Ingreso eliminado exitosamente");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Error al eliminar: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
```

---

## 5️⃣ Ejecutar SQL en TiDB Cloud

```sql
USE datacenter;

-- Agregar columnas para periféricos
ALTER TABLE ingresoap 
ADD COLUMN IF NOT EXISTS foto_tecnico LONGTEXT COMMENT 'Foto del técnico en Base64';

ALTER TABLE ingresoap 
ADD COLUMN IF NOT EXISTS coordenadas_gps TEXT COMMENT 'Coordenadas GPS en JSON';

-- Verificar estructura
DESCRIBE ingresoap;

-- Ver registros con periféricos
SELECT id, nombre_tecnico, 
       CASE WHEN foto_tecnico IS NOT NULL THEN 'Sí' ELSE 'No' END as tiene_foto,
       CASE WHEN coordenadas_gps IS NOT NULL THEN 'Sí' ELSE 'No' END as tiene_gps,
       fecha_inicio
FROM ingresoap
ORDER BY id DESC
LIMIT 10;
```

---

## 6️⃣ Compilar y Desplegar

```bash
# 1. Actualizar dependencias
mvn clean install -DskipTests

# 2. Compilar
mvn clean package -DskipTests

# 3. Probar localmente (opcional)
mvn spring-boot:run

# 4. Hacer commit
git add .
git commit -m "feat: Agregar API REST para app móvil con CORS y periféricos"
git push origin main
```

---

## 7️⃣ Verificar en Koyeb

Después del deploy (~5-10 minutos), prueba:

```powershell
# Test GET
curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos

# Test POST
curl -X POST https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos `
  -H "Content-Type: application/json" `
  -d '{
    "turno": "DIA",
    "nombreUsuario": "admin",
    "fechaInicio": "2025-12-17",
    "horaInicio": "14:00:00",
    "nombreTecnico": "Test Usuario",
    "rutTecnico": "12345678-9",
    "empresaDemandante": "Empresa Test",
    "empresaContratista": "Contratista Test",
    "cargoTecnico": "Técnico",
    "sitioIngreso": "Datacenter Principal",
    "salaRemedy": "SALA-A",
    "tipoTicket": "CORRECTIVO",
    "numeroTicket": "INC-12345",
    "aprobador": "Manager Test",
    "escolta": "Si",
    "motivoIngreso": "Prueba",
    "salaIngresa": "SALA-A",
    "actividadRemedy": "Testing",
    "activo": true
  }'
```

---

## 8️⃣ Probar desde App Móvil

Una vez desplegado:

```powershell
# Recompilar app Ionic
ionic build --prod
ionic cap sync android

# En Android Studio: Run ▶️
```

**En tu celular:**
1. Login: admin / demo123
2. Agregar Ingreso → Completar
3. Capturar Foto 📸
4. Obtener GPS 📍
5. Guardar → ✅ Debe funcionar

---

## ✅ CHECKLIST

- [ ] Agregar dependencias JWT al pom.xml
- [ ] Crear SecurityConfig.java
- [ ] Actualizar IngresoTecnico.java (agregar campos foto/gps)
- [ ] Crear ApiIngresoController.java
- [ ] Ejecutar SQL en TiDB
- [ ] Compilar: `mvn clean package -DskipTests`
- [ ] Deploy a Koyeb
- [ ] Esperar ~5-10 minutos
- [ ] Probar endpoint con curl
- [ ] Reinstalar app en celular
- [ ] Probar guardar desde app

---

## ⏱️ TIEMPO TOTAL: 20-30 minutos

---

## 🆘 SI ALGO FALLA

**Error CORS:**
- Verificar que SecurityConfig esté configurado
- Reiniciar backend

**Error 404:**
- Verificar que ApiIngresoController esté en el package correcto
- Verificar URL: `/api/ingresos` (no `/ingresos`)

**Error conexión MySQL:**
- Verificar `application.properties`
- Verificar que TiDB esté accesible

---

¿Necesitas que te explique algún paso en detalle? 🚀
