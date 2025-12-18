# 🔍 Cómo Verificar la Estructura de tu Tabla MySQL

Para adaptar el formulario "Agregar" a los campos exactos de tu base de datos, necesito que me proporciones la estructura de tu tabla.

## Opción 1: Ver la Entidad en Spring Boot

Si tienes acceso al código de tu proyecto "Clases":

1. **Buscar el archivo de la entidad:**
   ```
   src/main/java/com/tu/paquete/model/Registro.java
   src/main/java/com/tu/paquete/entity/RegistroIngreso.java
   ```

2. **Copiar la clase completa** y pegarla aquí para que pueda ver todos los campos.

---

## Opción 2: Conectar a TiDB Cloud y Ejecutar SQL

Desde PowerShell:

```powershell
# Conectar a TiDB Cloud
mysql -h gateway01.us-east-1.prod.aws.tidbcloud.com -P 4000 -u Tx5LgXBUqorHfYX.root -p test
# Password: SGRAbutT9e8sGwdD

# Una vez conectado, ejecutar:
SHOW TABLES;

# Luego ver la estructura de la tabla (reemplazar con el nombre real):
DESCRIBE registros_ingreso;
# O también:
SHOW CREATE TABLE registros_ingreso;
```

---

## Opción 3: Ver en el Controlador Spring Boot

Si tienes el controlador:

```java
// Archivo: RegistroController.java o IngresoController.java
@RestController
@RequestMapping("/api")
public class RegistroController {
    
    @PostMapping("/ingresos")  // o "/registros"
    public Registro crear(@RequestBody Registro registro) {
        // ...
    }
}
```

Necesito ver:
- Nombre de la clase (`Registro`, `RegistroIngreso`, etc.)
- Todos los campos con sus tipos
- Anotaciones `@Column` si las tiene

---

## Opción 4: Hacer una Petición GET al API

Desde PowerShell:

```powershell
# Ver qué devuelve el endpoint
curl -UseBasicParsing "https://few-laureen-webipss-1b5927a6.koyeb.app/api/ingresos" | ConvertFrom-Json

# O si el endpoint es diferente:
curl -UseBasicParsing "https://few-laureen-webipss-1b5927a6.koyeb.app/api/registros" | ConvertFrom-Json
```

---

## 📋 Campos que probablemente tiene tu tabla

Basándome en tu configuración de TiDB Cloud y el sistema "DATA CENTER COMMODITIES", probablemente tu tabla tiene campos como:

```sql
-- Ejemplo (puede ser diferente)
CREATE TABLE registros_ingreso (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  
  -- Información del técnico
  tecnico_nombre VARCHAR(100),
  tecnico_rut VARCHAR(12),
  tecnico_empresa VARCHAR(100),
  
  -- Información del ingreso
  data_center VARCHAR(100),
  sala VARCHAR(100),
  tipo_ticket VARCHAR(50),
  numero_ticket VARCHAR(50),
  
  -- Fechas
  fecha_ingreso DATETIME,
  fecha_salida DATETIME,
  
  -- Actividad
  motivo_visita TEXT,
  actividad TEXT,
  observaciones TEXT,
  
  -- Autorización
  responsable_actividad VARCHAR(100),
  autorizador_ingreso VARCHAR(100),
  
  -- Estado
  estado VARCHAR(50),
  
  -- Periféricos (desde app móvil)
  foto_tecnico LONGTEXT,      -- Base64
  coordenadas_gps TEXT,         -- JSON
  
  -- Auditoría
  fecha_creacion DATETIME,
  fecha_actualizacion DATETIME
);
```

---

## ✅ Lo que necesito de ti:

**Por favor, ejecuta una de las opciones anteriores y comparte conmigo:**

1. La estructura completa de la tabla (salida de `DESCRIBE` o `SHOW CREATE TABLE`)
2. O el código de la entidad Java completa
3. O un ejemplo de JSON devuelto por el endpoint GET

Con esa información, puedo:
- ✅ Adaptar el formulario "Agregar" para que coincida exactamente con tu tabla
- ✅ Ajustar el mapeo de campos en `DataCenterService`
- ✅ Asegurar que los datos se guarden correctamente en TiDB Cloud

---

## 🚀 Mientras tanto...

Si no puedes obtener esa información ahora, dime qué campos **SÍ tiene** tu tabla y trabajamos con esos. Por ejemplo:

- ¿Tiene campo `nombre` o `tecnico_nombre`?
- ¿Tiene `rut` o `tecnico_rut`?
- ¿Tiene `actividad` o `motivo_visita`?
- ¿Tiene `data_center` o `datacenter_id`?
- ¿Usa IDs numéricos (`BIGINT`) o UUIDs (`VARCHAR`)?

Así puedo hacer los ajustes necesarios. 💪
