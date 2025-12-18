# 🔐 AUTENTICACIÓN REAL CON MYSQL

## Archivos a crear en tu backend Spring Boot

---

## 1. Usuario.java (Entidad)

**Ubicación:** `src/main/java/com/example/clases/model/Usuario.java`

```java
package com.example.clases.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 12)
    private String rut;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 100)
    private String apellido;

    @Column(unique = true, nullable = false, length = 150)
    private String email;

    @Column(nullable = false, length = 255)
    private String password;

    @Column(nullable = false, length = 20)
    private String rol = "USER";

    @Column(name = "creat_at")
    private LocalDateTime creatAt;

    @Column(name = "update_at")
    private LocalDateTime updateAt;

    // Constructor vacío
    public Usuario() {
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRut() {
        return rut;
    }

    public void setRut(String rut) {
        this.rut = rut;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getApellido() {
        return apellido;
    }

    public void setApellido(String apellido) {
        this.apellido = apellido;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRol() {
        return rol;
    }

    public void setRol(String rol) {
        this.rol = rol;
    }

    public LocalDateTime getCreatAt() {
        return creatAt;
    }

    public void setCreatAt(LocalDateTime creatAt) {
        this.creatAt = creatAt;
    }

    public LocalDateTime getUpdateAt() {
        return updateAt;
    }

    public void setUpdateAt(LocalDateTime updateAt) {
        this.updateAt = updateAt;
    }
}
```

---

## 2. UsuarioRepository.java (Repository)

**Ubicación:** `src/main/java/com/example/clases/repository/UsuarioRepository.java`

```java
package com.example.clases.repository;

import com.example.clases.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    
    Optional<Usuario> findByRut(String rut);
    
    Optional<Usuario> findByEmail(String email);
    
    boolean existsByRut(String rut);
}
```

---

## 3. UsuarioService.java (Service)

**Ubicación:** `src/main/java/com/example/clases/service/UsuarioService.java`

```java
package com.example.clases.service;

import com.example.clases.model.Usuario;
import com.example.clases.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    /**
     * Valida las credenciales del usuario
     * @param rut RUT del usuario (ej: 12345678-9)
     * @param passwordPlano Contraseña en texto plano
     * @return Usuario si credenciales correctas, null si incorrectas
     */
    public Usuario validarCredenciales(String rut, String passwordPlano) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByRut(rut);
        
        if (usuarioOpt.isEmpty()) {
            return null; // Usuario no existe
        }
        
        Usuario usuario = usuarioOpt.get();
        
        // Verificar password con BCrypt
        if (passwordEncoder.matches(passwordPlano, usuario.getPassword())) {
            return usuario; // Credenciales correctas
        }
        
        return null; // Password incorrecto
    }

    public Optional<Usuario> buscarPorRut(String rut) {
        return usuarioRepository.findByRut(rut);
    }
}
```

---

## 4. AuthController.java (Controlador de Autenticación)

**Ubicación:** `src/main/java/com/example/clases/controller/AuthController.java`

```java
package com.example.clases.controller;

import com.example.clases.model.Usuario;
import com.example.clases.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UsuarioService usuarioService;

    /**
     * POST /auth/login
     * Body: { "username": "12345678-9", "password": "demo123" }
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> credenciales) {
        
        String username = credenciales.get("username"); // RUT
        String password = credenciales.get("password");
        
        if (username == null || password == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "RUT y contraseña son requeridos");
            return ResponseEntity.badRequest().body(error);
        }
        
        // Validar contra base de datos
        Usuario usuario = usuarioService.validarCredenciales(username, password);
        
        if (usuario == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "RUT o contraseña incorrectos");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
        
        // Login exitoso
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Login exitoso");
        respuesta.put("token", "fake-jwt-token-" + System.currentTimeMillis()); // Token simple
        respuesta.put("usuario", Map.of(
            "id", usuario.getId(),
            "rut", usuario.getRut(),
            "nombre", usuario.getNombre(),
            "apellido", usuario.getApellido(),
            "email", usuario.getEmail(),
            "rol", usuario.getRol()
        ));
        
        return ResponseEntity.ok(respuesta);
    }
}
```

---

## 5. Actualizar SecurityConfig.java

**Agregar** `/auth/**` a los endpoints públicos:

```java
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf -> csrf.disable())
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/**").permitAll()  // API móvil
            .requestMatchers("/auth/**").permitAll()  // ✅ Login público
            .anyRequest().authenticated()
        );
    
    return http.build();
}
```

---

## ✅ RESUMEN DE CAMBIOS:

1. ✅ **Usuario.java** → Entidad JPA mapeada a tabla `usuario`
2. ✅ **UsuarioRepository.java** → Buscar por RUT
3. ✅ **UsuarioService.java** → Validar password con BCrypt
4. ✅ **AuthController.java** → Endpoint POST /auth/login
5. ✅ **SecurityConfig.java** → Permitir /auth/** público

---

## 🧪 PRUEBA DESDE POSTMAN:

```http
POST https://few-laureen-webipss-1b5927a6.koyeb.app/auth/login
Content-Type: application/json

{
  "username": "12345678-9",
  "password": "demo123"
}
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "token": "fake-jwt-token-1734...",
  "usuario": {
    "id": 1,
    "rut": "12345678-9",
    "nombre": "Admin",
    "apellido": "Sistema",
    "email": "admin@demo.com",
    "rol": "ADMIN"
  }
}
```

---

## 🚀 DESPUÉS DE CREAR ESTOS ARCHIVOS:

```bash
mvn clean package -DskipTests
git add .
git commit -m "Autenticación real con MySQL y BCrypt"
git push origin main
```

Espera deploy en Koyeb (~3-5 min) y tu app móvil se conectará automáticamente. 🔐✅
