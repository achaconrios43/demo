# 📱 Probar Aplicación en tu Celular Android

## ✅ VENTAJAS de usar tu celular:

- ✅ **Cámara real** - Fotos de verdad, no simuladas
- ✅ **GPS real** - Ubicación precisa, no coordenadas ficticias
- ✅ **Más rápido** - No esperar que cargue el emulador
- ✅ **Más realista** - Experiencia de usuario real
- ✅ **Mejor rendimiento** - Tu celular es más rápido que el emulador

---

## 🚀 PASOS RÁPIDOS (5 minutos)

### Paso 1: Habilitar Modo Desarrollador

**En tu celular Android:**

1. Ve a **Ajustes** o **Configuración**
2. Busca **"Acerca del teléfono"** o **"Información del teléfono"**
3. Busca **"Número de compilación"** o **"Build number"**
4. Toca **7 veces seguidas** en "Número de compilación"
5. ✅ Verás mensaje: "Ahora eres desarrollador"

---

### Paso 2: Activar Depuración USB

**En tu celular:**

1. Vuelve al menú principal de **Ajustes**
2. Busca **"Opciones de desarrollador"** o **"Developer options"**
   - Puede estar en: Sistema → Avanzado → Opciones de desarrollador
3. Activa el **interruptor principal** de Opciones de desarrollador
4. Busca **"Depuración USB"** o **"USB debugging"**
5. Activa **Depuración USB**
6. Acepta el mensaje de advertencia

---

### Paso 3: Conectar tu Celular a la PC

1. Conecta tu celular con cable USB a la computadora
2. En tu celular aparecerá un mensaje:
   - **"¿Permitir depuración USB?"**
   - Marca: **"Permitir siempre desde este equipo"**
   - Click en **"Permitir"**

---

### Paso 4: Verificar Conexión

**En PowerShell:**

```powershell
adb devices
```

**Deberías ver:**
```
List of devices attached
XXXXXXXXXX      device
```

Si ves `unauthorized`:
- Desbloquea tu celular
- Acepta el mensaje de depuración USB

Si no aparece nada:
```powershell
# Reiniciar servidor ADB
adb kill-server
adb start-server
adb devices
```

---

### Paso 5: Ejecutar en tu Celular

**Opción A: Desde PowerShell (Más Rápido)**

```powershell
# Compilar e instalar directamente
ionic cap run android --target=device
```

✅ Esto instalará la app automáticamente en tu celular

---

**Opción B: Desde Android Studio**

```powershell
# Abrir Android Studio
ionic cap open android
```

En Android Studio:
1. En el dropdown superior, selecciona tu celular (aparecerá el modelo)
2. Click en **Run ▶️**
3. La app se instalará en tu celular

---

## 🧪 PROBAR LA APLICACIÓN

Una vez instalada:

### 1. Login
- Usuario: `admin`
- Password: `demo123`

### 2. Agregar Ingreso
- Click en "Agregar Ingreso"
- Completar formulario
- **Click "Capturar Foto"** → 📸 Usa tu cámara real
- **Click "Obtener Ubicación"** → 📍 Usa tu GPS real
- Click "Registrar Ingreso"

### 3. Verificar Periféricos
- ✅ Foto debe aparecer en miniatura
- ✅ Coordenadas GPS deben ser tu ubicación actual
- ✅ Formulario se envía con foto y GPS

---

## 📸 CAPTURAR EVIDENCIAS

### Screenshots en el celular:

**Android genérico:**
- Presiona **Volumen Abajo + Botón Power** simultáneamente

**Samsung:**
- Desliza borde de la mano de lado a lado

**Xiaomi/Redmi:**
- Presiona **Volumen Abajo + Botón Power**
- O usa el botón de tres dedos deslizando hacia abajo

**Huawei:**
- Toca dos veces con nudillo en la pantalla

---

## 📂 Transferir Screenshots a la PC

**Opción 1: Cable USB**
1. Conecta celular con cable
2. En notificaciones, cambia a **"Transferencia de archivos"**
3. Abre **"Este equipo"** → Tu celular → DCIM → Screenshots
4. Copia las imágenes a tu PC

**Opción 2: ADB**
```powershell
# Ver screenshots disponibles
adb shell ls /sdcard/Pictures/Screenshots/

# Copiar todas las screenshots
adb pull /sdcard/Pictures/Screenshots/ ./screenshots/
```

**Opción 3: WhatsApp/Email**
- Envíate las fotos a ti mismo

---

## 🔧 SOLUCIÓN DE PROBLEMAS

### "ADB no reconocido"

**Opción A: Instalar ADB manualmente**
```powershell
# Descargar platform-tools
# URL: https://developer.android.com/studio/releases/platform-tools
# Extraer y agregar al PATH
```

**Opción B: Usar Android Studio**
- Android Studio incluye ADB automáticamente

---

### Celular no aparece en `adb devices`

**Soluciones:**

1. **Instalar drivers USB del fabricante:**
   - Samsung: [samsung.com/support](https://www.samsung.com)
   - Xiaomi: [mi.com/global](https://www.mi.com)
   - Huawei: [consumer.huawei.com](https://consumer.huawei.com)

2. **Cambiar modo USB en el celular:**
   - Conectar celular
   - Bajar notificaciones
   - Tocar en "USB para..."
   - Seleccionar **"Transferencia de archivos"** o **"MTP"**

3. **Reiniciar servicios:**
   ```powershell
   adb kill-server
   adb start-server
   ```

4. **Probar otro cable USB:**
   - Algunos cables solo cargan, no transfieren datos

---

### Permisos de Cámara y GPS

Al abrir la app por primera vez, acepta:
- ✅ **Permitir acceso a cámara**
- ✅ **Permitir acceso a ubicación**

Si no aparecen los permisos:
1. Ajustes → Aplicaciones → demo
2. Permisos → Activar Cámara y Ubicación

---

## ⚡ COMANDOS RÁPIDOS

```powershell
# Ver dispositivos conectados
adb devices

# Instalar directamente
ionic cap run android --target=device

# Ver logs en tiempo real
adb logcat | Select-String "Capacitor"

# Desinstalar app
adb uninstall io.ionic.starter
```

---

## 📊 COMPARACIÓN: Emulador vs Celular Real

| Característica | Emulador | Celular Real |
|----------------|----------|--------------|
| Cámara | ⚠️ Simulada | ✅ Real |
| GPS | ⚠️ Manual | ✅ Automático |
| Velocidad | 🐢 Lento | ⚡ Rápido |
| Rendimiento | ⚠️ Variable | ✅ Nativo |
| Setup | 🔧 Complejo | ✅ Simple |
| Portabilidad | ❌ Solo PC | ✅ Llevar app |

**Recomendación:** Usa tu celular para demos y evaluación 🎯

---

## 🎓 PARA LA EVALUACIÓN

### Muestra al profesor:

1. ✅ App instalada en tu celular
2. ✅ Login funcionando
3. ✅ **Foto real con tu cámara**
4. ✅ **GPS con tu ubicación actual**
5. ✅ Formulario guardando datos
6. ✅ CRUD completo

### Screenshots esenciales:

1. App instalada (icono en pantalla principal)
2. Pantalla de login
3. Formulario completo
4. Cámara capturando (foto real)
5. GPS con ubicación real
6. Lista de registros
7. Toast de éxito

---

## 💡 TIPS

1. **Mantén el celular desbloqueado** mientras pruebas
2. **Activa "Permanecer activo"** en opciones de desarrollador
3. **Desactiva ahorro de energía** temporalmente
4. **Usa WiFi** en lugar de datos móviles para backend

---

## 🚀 EJECUTAR AHORA

```powershell
# Verificar conexión
adb devices

# Instalar y ejecutar
ionic cap run android --target=device
```

**Eso es todo.** Tu app se instalará en tu celular en ~30 segundos. 📱✨

---

## 📞 SI ALGO NO FUNCIONA

**Método alternativo - Instalar APK manualmente:**

1. Compilar APK:
   ```powershell
   cd android
   .\gradlew assembleDebug
   ```

2. El APK estará en:
   `android\app\build\outputs\apk\debug\app-debug.apk`

3. Transferir a celular y abrir para instalar
   - Permitir "Instalar desde fuentes desconocidas"

---

**¡Listo! Ahora puedes demostrar tu app directamente desde tu celular.** 🎓📱
