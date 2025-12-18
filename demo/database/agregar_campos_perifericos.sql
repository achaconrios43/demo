-- =====================================================
-- Script SQL: Agregar Campos de Periféricos
-- Base de Datos: MySQL / TiDB Cloud
-- Tabla: ingresoap
-- Fecha: 17 de Diciembre, 2025
-- =====================================================

USE datacenter;

-- Agregar columna para foto del técnico (Base64 DataURL)
ALTER TABLE ingresoap 
ADD COLUMN foto_tecnico LONGTEXT COMMENT 'Foto del técnico en formato Base64 capturada con cámara del dispositivo';

-- Agregar columna para coordenadas GPS
ALTER TABLE ingresoap 
ADD COLUMN coordenadas_gps TEXT COMMENT 'Coordenadas GPS en formato JSON: {latitud, longitud, accuracy, timestamp}';

-- Verificar que las columnas se agregaron correctamente
DESCRIBE ingresoap;

-- Ejemplo de consulta para verificar datos con periféricos
SELECT 
    id,
    nombre_tecnico,
    fecha_inicio,
    CASE 
        WHEN foto_tecnico IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS tiene_foto,
    CASE 
        WHEN coordenadas_gps IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS tiene_gps,
    coordenadas_gps
FROM ingresoap
ORDER BY fecha_inicio DESC
LIMIT 10;

-- =====================================================
-- NOTAS IMPORTANTES:
-- =====================================================
-- 1. foto_tecnico: Tipo LONGTEXT para almacenar imágenes Base64 grandes
--    - Formato: data:image/jpeg;base64,/9j/4AAQSkZJRg...
--    - Peso aproximado: 100KB - 2MB por foto
--
-- 2. coordenadas_gps: Tipo TEXT para JSON
--    - Formato: {"latitud": -33.4372, "longitud": -70.6506, "accuracy": 10, "timestamp": 1734480000000}
--    - Se debe parsear como JSON en el backend
--
-- 3. Backend Spring Boot debe aceptar estos campos en el DTO:
--    @Column(columnDefinition = "LONGTEXT")
--    private String fotoTecnico;
--    
--    @Column(columnDefinition = "TEXT")
--    private String coordenadasGps;
--
-- 4. Para consultar las coordenadas como JSON en MySQL:
--    SELECT 
--        nombre_tecnico,
--        JSON_EXTRACT(coordenadas_gps, '$.latitud') AS latitud,
--        JSON_EXTRACT(coordenadas_gps, '$.longitud') AS longitud
--    FROM ingresoap
--    WHERE coordenadas_gps IS NOT NULL;
-- =====================================================
