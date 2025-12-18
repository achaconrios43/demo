# 🔐 Guía de Configuración: Autenticación Backend Spring Boot

## 📋 RESUMEN

Esta guía explica cómo configurar el backend Spring Boot para que la aplicación Ionic pueda autenticarse correctamente.

---

## 🎯 OPCIONES DE SOLUCIÓN

### OPCIÓN A: Implementar Login Completo con JWT (Recomendado)

**Ventajas:**
- ✅ Máxima seguridad
- ✅ Mejor nota en evaluación
- ✅ Cumple 100% con requisitos académicos
- ✅ Producción ready

**Tiempo estimado:** 2-3 horas

---

### OPCIÓN B: Hacer Endpoint Público Temporalmente (Rápido)

**Ventajas:**
- ✅ Implementación rápida (15 minutos)
- ✅ Permite probar funcionalidad inmediatamente
- ✅ Ideal para pruebas y demos

**Desventajas:**
- ⚠️ Menos puntos en seguridad
- ⚠️ No recomendado para producción

**Tiempo estimado:** 15-30 minutos

---

## 🚀 IMPLEMENTACIÓN OPCIÓN A: Login con JWT

### 1. Crear Controlador de Autenticación

Crear archivo: `src/main/java/com/datacenter/controller/AuthController.java`

```java
package com.datacenter.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil; // Implementar JwtUtil (ver paso 2)

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            // Autenticar usuario
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    loginRequest.getUsername(),
                    loginRequest.getPassword()
                )
            );

            // Generar token JWT
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String token = jwtUtil.generateToken(userDetails.getUsername());

            // Respuesta
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("user", Map.of(
                "username", userDetails.getUsername(),
                "nombre", userDetails.getUsername(), // Ajustar según tu modelo
                "rol", userDetails.getAuthorities().stream().findFirst().get().getAuthority()
            ));

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Credenciales incorrectas"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error en el servidor: " + e.getMessage()));
        }
    }
}

// Clase DTO para recibir credenciales
class LoginRequest {
    private String username;
    private String password;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
```

---

### 2. Crear Utilidad JWT

Crear archivo: `src/main/java/com/datacenter/security/JwtUtil.java`

```java
package com.datacenter.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    // Clave secreta (puedes cambiarla por cualquier string largo)
    private static final String SECRET_KEY = "MiClaveSecretaSuperLargaYSeguraParaJWT2025DataCenter";
    private static final long EXPIRATION_TIME = 86400000; // 24 horas en milisegundos

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
    }

    public String generateToken(String username) {
        Map<String, Object> claims = new HashMap<>();
        return createToken(claims, username);
    }

    private String createToken(Map<String, Object> claims, String subject) {
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    public Date extractExpiration(String token) {
        return extractAllClaims(token).getExpiration();
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public Boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    public Boolean validateToken(String token, String username) {
        final String extractedUsername = extractUsername(token);
        return (extractedUsername.equals(username) && !isTokenExpired(token));
    }
}
```

**Dependencia necesaria en `pom.xml`:**

```xml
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

### 3. Crear Filtro JWT

Crear archivo: `src/main/java/com/datacenter/security/JwtRequestFilter.java`

```java
package com.datacenter.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebSecurityConfigurerAdapter;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        final String authorizationHeader = request.getHeader("Authorization");

        String username = null;
        String jwt = null;

        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            jwt = authorizationHeader.substring(7);
            try {
                username = jwtUtil.extractUsername(jwt);
            } catch (Exception e) {
                logger.error("Error al extraer username del token: " + e.getMessage());
            }
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);

            if (jwtUtil.validateToken(jwt, userDetails.getUsername())) {
                UsernamePasswordAuthenticationToken authToken = 
                    new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
        chain.doFilter(request, response);
    }
}
```

---

### 4. Configurar Spring Security

Modificar archivo: `src/main/java/com/datacenter/config/SecurityConfig.java`

```java
package com.datacenter.config;

import com.datacenter.security.JwtRequestFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtRequestFilter jwtRequestFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()  // Login público
                .requestMatchers("/api/ingresos/**").authenticated()  // Requiere auth
                .anyRequest().authenticated()
            )
            .sessionManagement()
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS);

        // Agregar filtro JWT
        http.addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class);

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

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }
}
```

---

### 5. Crear UserDetailsService

Crear archivo: `src/main/java/com/datacenter/service/UserDetailsServiceImpl.java`

```java
package com.datacenter.service;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // USUARIOS DE PRUEBA (en producción, cargar desde base de datos)
        
        // Password encoder para generar contraseñas
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        if ("admin".equals(username)) {
            return new User(
                "admin",
                encoder.encode("demo123"), // Contraseña: demo123
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))
            );
        } else if ("seguridad".equals(username)) {
            return new User(
                "seguridad",
                encoder.encode("demo123"), // Contraseña: demo123
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_SEGURIDAD"))
            );
        }
        
        throw new UsernameNotFoundException("Usuario no encontrado: " + username);
    }
}
```

---

### 6. Actualizar Entity IngresoTecnico

Agregar campos foto y GPS al modelo:

```java
package com.datacenter.model;

import jakarta.persistence.*;

@Entity
@Table(name = "ingresoap")
public class IngresoTecnico {
    
    // ... campos existentes ...
    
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
}
```

---

## ⚡ IMPLEMENTACIÓN OPCIÓN B: Endpoint Público (Rápido)

Si necesitas una solución rápida para probar, simplemente modifica `SecurityConfig.java`:

```java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .cors().and()
        .csrf().disable()
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/**").permitAll()  // ✅ TODO PÚBLICO
            .anyRequest().authenticated()
        );
    
    return http.build();
}
```

**⚠️ NOTA:** Esto hace que todos los endpoints sean públicos. Úsalo solo para pruebas.

---

## 🧪 PROBAR LA AUTENTICACIÓN

### 1. Desde Postman:

```bash
POST https://few-laureen-webipss-1b5927a6.koyeb.app/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "demo123"
}
```

**Respuesta esperada:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "username": "admin",
    "nombre": "admin",
    "rol": "ROLE_ADMIN"
  }
}
```

### 2. Usar el token en requests:

```bash
POST https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "turno": "DIA",
  "nombre_usuario": "admin",
  ...
}
```

---

## ✅ VERIFICACIÓN

Después de implementar:

1. ✅ Login desde Ionic debe funcionar
2. ✅ Token se guarda en localStorage
3. ✅ Requests a `/api/ingresos` incluyen token
4. ✅ Backend valida token antes de procesar

---

## 📱 EN LA APLICACIÓN IONIC

**La aplicación ya está lista** - con los cambios anteriores, ahora:

1. ✅ Intenta autenticación con backend (Opción A)
2. ✅ Si backend no responde, usa modo local (fallback)
3. ✅ Token se guarda automáticamente
4. ✅ Todas las peticiones incluyen el token

---

## 🚀 SIGUIENTE PASO

Una vez implementado en el backend:

```bash
# Recompilar backend
mvn clean package

# Desplegar en Koyeb
git add .
git commit -m "feat: Agregar autenticación JWT"
git push
```

**Tiempo de despliegue en Koyeb:** ~5-10 minutos

---

## 💡 TIPS FINALES

1. **Para máxima nota:** Implementa Opción A (JWT completo)
2. **Para demo rápido:** Usa Opción B (público temporal)
3. **Recuerda:** Ejecutar el script SQL para agregar campos foto/GPS
4. **Testing:** Prueba login desde Ionic después de desplegar

---

## 📞 ¿NECESITAS AYUDA?

Si algo no funciona, necesito saber:

1. ¿Qué opción elegiste? (A o B)
2. ¿El backend ya está desplegado?
3. ¿Qué error específico ves?
