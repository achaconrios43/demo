# 📱 Guía: Probar Aplicación en Emulador Android

## ✅ ESTADO ACTUAL

- ✅ Plataforma Android ya está agregada (carpeta `android/` existe)
- ✅ Capacitor configurado
- ✅ Aplicación compilada exitosamente

---

## 🚀 PASOS PARA PROBAR EN EMULADOR

### Paso 1: Compilar la Aplicación Web

```powershell
# Compilar el proyecto Ionic a archivos estáticos
ionic build --prod
```

**Resultado esperado:**
- ✅ Build exitoso
- ✅ Archivos generados en carpeta `www/`

---

### Paso 2: Sincronizar con Android

```powershell
# Copiar archivos web a la carpeta Android
ionic cap sync android
```

**Este comando hace:**
1. Copia archivos de `www/` a `android/app/src/main/assets/public/`
2. Actualiza plugins de Capacitor
3. Sincroniza configuración

---

### Paso 3: Abrir en Android Studio

```powershell
# Abrir el proyecto Android en Android Studio
ionic cap open android
```

**Esto abrirá Android Studio automáticamente.**

---

### Paso 4: Configurar Emulador en Android Studio

Si no tienes un emulador configurado:

1. En Android Studio, click en **Device Manager** (icono de teléfono)
2. Click en **Create Device**
3. Selecciona un dispositivo (recomendado: **Pixel 5**)
4. Selecciona una imagen del sistema:
   - **Recomendado:** Android 13 (API 33) o superior
   - Click en **Download** si no está instalado
5. Click en **Finish**

---

### Paso 5: Ejecutar la Aplicación

En Android Studio:

1. Selecciona el emulador en el dropdown superior
2. Click en el botón **Run** (▶️ verde)
3. Espera a que:
   - Se inicie el emulador (~30-60 segundos)
   - Se instale la app (~20 segundos)
   - Se abra la aplicación

---

## 🧪 PRUEBAS A REALIZAR

### 1. Prueba de Login

- [ ] Abrir aplicación
- [ ] Ir a página de Login
- [ ] Ingresar credenciales: `admin` / `demo123`
- [ ] Verificar mensaje de éxito o fallback local
- [ ] Confirmar redirección a Home

### 2. Prueba de CRUD - Agregar Registro

- [ ] Click en "Agregar Ingreso"
- [ ] Completar todos los campos requeridos:
  - Turno: DIA
  - Nombre Técnico: Juan Pérez
  - RUT: 12.345.678-5
  - Empresa Demandante: Empresa Test
  - Empresa Contratista: Contratista Test
  - Cargo: Técnico Senior
  - Sitio: Data Center Principal
  - Sala Remedy: SALA-A
  - Tipo Ticket: CORRECTIVO
  - Número Ticket: INC-12345
  - Aprobador: Manager Test
  - Escolta: Sí
  - Motivo: Mantenimiento preventivo
  - Sala Ingresa: SALA-A
  - Actividad: Revisión de servidores

### 3. Prueba de Cámara

- [ ] En formulario "Agregar Ingreso"
- [ ] Click en botón "Capturar Foto"
- [ ] **IMPORTANTE:** En emulador, usar imagen de prueba
- [ ] Verificar que foto se muestre en miniatura

**Nota Emulador:** El emulador Android puede simular cámara con imágenes virtuales.

### 4. Prueba de GPS

- [ ] En formulario "Agregar Ingreso"
- [ ] Click en botón "Obtener Ubicación"
- [ ] Verificar que coordenadas se muestren
- [ ] Formato esperado: "Latitud: -33.xxxx, Longitud: -70.xxxx"

**Configurar GPS en Emulador:**

1. En emulador, abrir **Extended Controls** (⋮ en la barra lateral)
2. Ir a **Location**
3. Ingresar coordenadas manualmente:
   - Latitude: `-33.4372`
   - Longitude: `-70.6506`
4. Click en **Send**

### 5. Prueba de Guardar con Periféricos

- [ ] Completar formulario
- [ ] Capturar foto
- [ ] Obtener ubicación GPS
- [ ] Click en "Registrar Ingreso"
- [ ] Verificar mensaje de éxito o error de autenticación

**Resultado esperado:**
- ⚠️ Si backend requiere auth: "El backend requiere autenticación"
- ✅ Si backend público: "Ingreso registrado exitosamente"

### 6. Prueba de Listar Registros

- [ ] Ir a "Listar Ingresos"
- [ ] Verificar que se carguen registros (si hay)
- [ ] Probar búsqueda
- [ ] Probar filtros

### 7. Prueba de Editar

- [ ] Seleccionar un registro
- [ ] Click en "Editar"
- [ ] Modificar algún campo
- [ ] Guardar cambios
- [ ] Verificar actualización

### 8. Prueba de Eliminar

- [ ] Seleccionar un registro
- [ ] Click en "Eliminar"
- [ ] Confirmar eliminación
- [ ] Verificar que desaparece de la lista

---

## 📸 CAPTURAR EVIDENCIAS

Para la evaluación académica, captura:

### Screenshots Requeridos:

1. **Pantalla de Login**
   - Mostrar formulario de login

2. **Pantalla Home/Dashboard**
   - Mostrar estadísticas

3. **Formulario Agregar**
   - Mostrar formulario completo con todos los campos

4. **Foto Capturada**
   - Mostrar miniatura de foto capturada

5. **GPS Obtenido**
   - Mostrar coordenadas en pantalla

6. **Lista de Registros**
   - Mostrar registros guardados

7. **Detalle de Registro**
   - Mostrar un registro específico

8. **Mensaje de Éxito**
   - Mostrar toast de "Registro exitoso"

### En Android Studio:

**Tomar Screenshot:**
- Click en botón de cámara en la barra del emulador
- O presiona `Ctrl + S`

**Grabar Video:**
- Click en botón de grabar (círculo rojo)
- Realizar acciones
- Click en "Stop" para finalizar

---

## 🔧 SOLUCIÓN DE PROBLEMAS COMUNES

### Error: "BUILD FAILED"

**Solución:**
```powershell
# Limpiar y reconstruir
cd android
./gradlew clean
cd ..
ionic build --prod
ionic cap sync android
```

### Error: "SDK not found"

**Solución:**
1. Abrir Android Studio
2. Tools → SDK Manager
3. Instalar Android SDK 33 o superior
4. Configurar variable `ANDROID_HOME`

### Error: "Emulator muy lento"

**Solución:**
1. Habilitar HAXM (Intel) o WHPX (Windows)
2. En BIOS, habilitar VT-x/AMD-V
3. Usar emulador con CPU x86_64

### Cámara no funciona en emulador

**Normal:** Emuladores usan cámara virtual.
**Alternativa:** Probar en dispositivo físico conectado por USB.

### GPS no funciona

**Solución:**
1. Extended Controls → Location
2. Activar "Use Host Location"
3. O ingresar coordenadas manualmente

---

## 🎯 PRUEBA COMPLETA EN DISPOSITIVO FÍSICO (OPCIONAL)

Para prueba más realista:

### 1. Habilitar USB Debugging en dispositivo:

- Ajustes → Acerca del teléfono
- Tocar 7 veces en "Número de compilación"
- Volver → Opciones de desarrollador
- Activar "Depuración USB"

### 2. Conectar dispositivo:

```powershell
# Verificar conexión
adb devices
```

### 3. Ejecutar en dispositivo:

En Android Studio:
- Seleccionar tu dispositivo físico en el dropdown
- Click en Run ▶️

---

## ✅ CHECKLIST FINAL

Antes de entregar el proyecto, verifica:

- [ ] Aplicación compila sin errores
- [ ] Login funciona (backend o local)
- [ ] Formulario guarda datos
- [ ] Cámara captura foto
- [ ] GPS obtiene coordenadas
- [ ] Lista muestra registros
- [ ] Editar funciona
- [ ] Eliminar funciona
- [ ] Capturas de pantalla tomadas
- [ ] Video de demo grabado (opcional)

---

## 📊 TIEMPOS ESTIMADOS

| Tarea | Tiempo |
|-------|--------|
| Compilar proyecto | 2-3 min |
| Sincronizar Capacitor | 1 min |
| Abrir Android Studio | 30 seg |
| Iniciar emulador | 1-2 min |
| Instalar app | 30 seg |
| Pruebas completas | 15-20 min |
| Capturar evidencias | 5-10 min |
| **TOTAL** | **25-40 min** |

---

## 🎓 PARA LA EVALUACIÓN

**Muestra al profesor:**

1. ✅ Aplicación corriendo en emulador
2. ✅ CRUD funcionando completamente
3. ✅ Cámara capturando foto
4. ✅ GPS obteniendo ubicación
5. ✅ Intento de conexión con backend (aunque falle por auth)
6. ✅ Modo fallback funcionando
7. ✅ Screenshots como evidencia

**Explica:**
- "El backend requiere configuración JWT adicional"
- "La app tiene modo fallback local mientras se configura"
- "Los periféricos funcionan correctamente (cámara + GPS)"
- "El formulario está 100% adaptado a la base de datos MySQL"

---

## 🚀 COMANDOS RÁPIDOS

```powershell
# Compilar y sincronizar en un solo comando
ionic build --prod; ionic cap sync android; ionic cap open android

# O paso a paso:
ionic build --prod
ionic cap sync android
ionic cap open android
```

---

## 💡 TIPS FINALES

1. **Primera vez:** El emulador puede tardar en iniciar
2. **Hot Reload:** Cambios en código requieren rebuild + sync
3. **Logs:** Ver errores en Android Studio → Logcat
4. **Permisos:** Aceptar permisos de cámara y ubicación
5. **Red:** Emulador usa conexión de tu PC

---

## 📞 SIGUIENTE PASO

**Ejecuta ahora:**

```powershell
ionic build --prod
ionic cap sync android
ionic cap open android
```

Y sigue las instrucciones en Android Studio para ejecutar en el emulador.

¡Éxito en tu evaluación! 🎓
