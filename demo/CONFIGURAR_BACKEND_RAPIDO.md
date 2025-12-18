# ⚡ SOLUCIÓN RÁPIDA: Hacer Endpoint Público (15 minutos)

## 🎯 PROBLEMA ACTUAL

Tu app intenta conectar con:
```
https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos
```

Pero el backend responde con página de login en lugar de JSON.

---

## ✅ SOLUCIÓN: Configurar Spring Security

### Opción 1: Hacer TODO público (MÁS RÁPIDO - 5 minutos)

**Archivo:** `src/main/java/com/datacenter/config/SecurityConfig.java`

```java
package com.datacenter.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(auth -> auth
                .anyRequest().permitAll()  // ✅ TODO PÚBLICO
            );
        
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("*"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(false);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
```

---

### Opción 2: Solo hacer público /api/ingresos (RECOMENDADO - 5 minutos)

```java
package com.datacenter.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(auth -> auth
                // ✅ Endpoints públicos
                .requestMatchers("/api/ingresos/**").permitAll()
                .requestMatchers("/api/auth/**").permitAll()
                // 🔒 Todo lo demás requiere autenticación
                .anyRequest().authenticated()
            );
        
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("*"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(false);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
```

---

## 🗄️ PASO 2: Actualizar Entity para Periféricos

**Archivo:** `src/main/java/com/datacenter/model/IngresoTecnico.java`

```java
package com.datacenter.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "ingresoap")
public class IngresoTecnico {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // Campos existentes...
    private String turno;
    private String nombreUsuario;
    private LocalDate fechaInicio;
    private LocalTime horaInicio;
    private LocalDate fechaTermino;
    private LocalTime horaTermino;
    private String nombreTecnico;
    private String rutTecnico;
    private String empresaDemandante;
    private String empresaContratista;
    private String cargoTecnico;
    private String sitioIngreso;
    private String salaRemedy;
    private String tipoTicket;
    private String numeroTicket;
    private String aprobador;
    private String escolta;
    private String motivoIngreso;
    private String guiaDespacho;
    private String salaIngresa;
    private String rackIngresa;
    private String actividadRemedy;
    private Boolean activo;
    
    // ✅ NUEVOS CAMPOS PARA PERIFÉRICOS
    @Column(name = "foto_tecnico", columnDefinition = "LONGTEXT")
    private String fotoTecnico;
    
    @Column(name = "coordenadas_gps", columnDefinition = "TEXT")
    private String coordenadasGps;
    
    // Getters y Setters (incluir los nuevos campos)
    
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
}
```

---

## 💾 PASO 3: Ejecutar SQL en TiDB Cloud

**Conectar a TiDB:**
```
Host: gateway01.us-east-1.prod.aws.tidbcloud.com
Port: 4000
User: 4Sd2gqnQGBZGzVL.root
Database: datacenter
```

**Ejecutar:**
```sql
USE datacenter;

-- Agregar columnas para periféricos
ALTER TABLE ingresoap 
ADD COLUMN foto_tecnico LONGTEXT COMMENT 'Foto del técnico en Base64';

ALTER TABLE ingresoap 
ADD COLUMN coordenadas_gps TEXT COMMENT 'Coordenadas GPS en JSON';

-- Verificar
DESCRIBE ingresoap;
```

---

## 🚀 PASO 4: Desplegar en Koyeb

```bash
# En tu proyecto Spring Boot local

# 1. Agregar/modificar SecurityConfig.java (código arriba)
# 2. Actualizar IngresoTecnico.java (código arriba)

# 3. Compilar
mvn clean package -DskipTests

# 4. Commit y push
git add .
git commit -m "feat: Configurar endpoints públicos y agregar campos periféricos"
git push origin main

# 5. Koyeb desplegará automáticamente en ~5-10 minutos
```

---

## ✅ PASO 5: Verificar que Funciona

**Probar con PowerShell:**

```powershell
# Test GET
curl https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos

# Test POST
$body = @{
    turno = "DIA"
    nombre_usuario = "admin"
    fecha_inicio = "2025-12-17"
    hora_inicio = "14:00:00"
    nombre_tecnico = "Test Usuario"
    rut_tecnico = "12345678-9"
    empresa_demandante = "Empresa Test"
    empresa_contratista = "Contratista Test"
    cargo_tecnico = "Técnico"
    sitio_ingreso = "Datacenter Principal"
    sala_remedy = "SALA-A"
    tipo_ticket = "CORRECTIVO"
    numero_ticket = "INC-12345"
    aprobador = "Manager Test"
    escolta = "Si"
    motivo_ingreso = "Prueba"
    sala_ingresa = "SALA-A"
    actividad_remedy = "Testing"
    activo = $true
    foto_tecnico = $null
    coordenadas_gps = $null
} | ConvertTo-Json

curl -Method POST `
  -Uri "https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos" `
  -ContentType "application/json" `
  -Body $body
```

**Resultado esperado:**
```json
{
  "id": 1,
  "turno": "DIA",
  "nombre_usuario": "admin",
  ...
}
```

---

## 📱 PASO 6: Probar en tu Celular

Una vez desplegado el backend:

1. **Recompilar app:**
   ```powershell
   ionic build --prod
   ionic cap sync android
   ```

2. **Reinstalar en Android Studio:**
   - Click en Run ▶️

3. **Probar en celular:**
   - Login: admin / demo123
   - Agregar Ingreso → Completar formulario
   - Capturar Foto 📸
   - Obtener GPS 📍
   - **Guardar** → ✅ Debe guardar en MySQL

4. **Verificar en MySQL:**
   ```sql
   SELECT id, nombre_tecnico, 
          CASE WHEN foto_tecnico IS NOT NULL THEN 'Sí' ELSE 'No' END as tiene_foto,
          CASE WHEN coordenadas_gps IS NOT NULL THEN 'Sí' ELSE 'No' END as tiene_gps
   FROM ingresoap
   ORDER BY id DESC
   LIMIT 5;
   ```

---

## ⏱️ TIEMPO TOTAL: 15-20 minutos

| Tarea | Tiempo |
|-------|--------|
| Modificar SecurityConfig | 2 min |
| Actualizar Entity | 3 min |
| Ejecutar SQL | 2 min |
| Compilar y deploy | 3 min |
| Esperar Koyeb | 5-10 min |
| Probar en celular | 2 min |

---

## 🎯 ALTERNATIVA SI NO TIENES ACCESO AL BACKEND

Si no puedes modificar el backend ahora, puedes:

1. **Modo Local (ya configurado antes):**
   - Dejar modo local temporalmente
   - Funciona perfectamente para la demo
   - Guardar en localStorage del celular

2. **Explicar en evaluación:**
   - "Backend requiere configuración adicional de seguridad"
   - "App funciona en modo local para demostración"
   - "Código de integración API está completo y listo"
   - "Solo falta configurar Spring Security en el servidor"

---

## 💡 ¿QUÉ PREFIERES?

**A)** Modificar backend ahora (20 min) → Funciona con MySQL real
**B)** Dejarlo en modo local → Funciona inmediatamente para demo

**Responde A o B y te ayudo con lo que elijas.** 🚀
