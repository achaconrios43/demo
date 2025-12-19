import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonCard, 
  IonCardContent, 
  IonCardHeader, 
  IonCardTitle, 
  IonCardSubtitle, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonTextarea, 
  IonSelect, 
  IonSelectOption, 
  IonButton, 
  IonButtons, 
  IonBackButton, 
  IonIcon, 
  IonSpinner,
  IonText,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  personAdd, 
  person, 
  card, 
  business, 
  construct, 
  layers, 
  documentText, 
  clipboard, 
  personCircle, 
  shieldCheckmark, 
  chatbubbleEllipses, 
  close, 
  save,
  cameraOutline,
  locationOutline
} from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { DataCenterService } from '../../services/datacenter.service';
import { 
  TipoTicket, 
  EstadoIngreso,
  RegistroIngreso,
  DataCenter,
  Tecnico
} from '../../interfaces/datacenter.interface';
import { environment } from '../../../environments/environment';

// Interfaz que coincide con la tabla ingresoap en MySQL
interface FormularioIngresoTecnico {
  // Campos básicos de control
  turno: string; // AM / PM
  nombreUsuario: string; // Usuario que registra
  fechaInicio: string; // DATE
  horaInicio: string; // TIME
  fechaTermino?: string;
  horaTermino?: string;
  // Campos requeridos por backend
  fechaFinFicticia: string; // DATE (requerido)
  horaFinFicticia: string; // TIME (requerido)
  
  // Datos del técnico
  nombreTecnico: string;
  rutTecnico: string;
  empresaDemandante: string;
  empresaContratista: string;
  cargoTecnico: string;
  
  // Ubicación
  sitioIngreso: string; // DC San Martin, DC Apoquindo, etc.
  salaRemedy: string; // Salas de RED, Salas TI, Salas TI & RED
  salaIngresa: string; // Salas específicas (pueden ser múltiples)
  rackIngresa?: string;
  
  // Ticket
  tipoTicket: string; // CRQ / INC / Visita Inspectiva / Ronda Rutinaria
  numeroTicket: string;
  
  // Autorización
  aprobador: string; // Paulo Hernandez / Arturo Chacón / etc.
  escolta: string; // Operador de Turno / Guardia / Personal de Facilities
  
  // Actividad
  motivoIngreso: string; // Inspectiva / Actividad Rutinaria / etc.
  guiaDespacho?: string;
  actividadRemedy: string;
}

// Validador personalizado para RUT chileno
function rutValidator(control: any) {
  const rut = control.value;
  if (!rut) return null;
  
  // Remover puntos y guión para validar
  const rutLimpio = rut.replace(/\./g, '').replace('-', '');
  if (rutLimpio.length < 8) return { rutInvalido: true };
  
  const cuerpo = rutLimpio.slice(0, -1);
  const dv = rutLimpio.slice(-1).toLowerCase();
  
  // Validar que el cuerpo sea numérico
  if (!/^\d+$/.test(cuerpo)) return { rutInvalido: true };
  
  // Calcular dígito verificador
  let suma = 0;
  let multiplicador = 2;
  
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  
  const dvCalculado = 11 - (suma % 11);
  let dvEsperado = dvCalculado === 11 ? '0' : dvCalculado === 10 ? 'k' : dvCalculado.toString();
  
  return dv === dvEsperado ? null : { rutInvalido: true };
}

@Component({
  selector: 'app-agregar',
  templateUrl: './agregar.page.html',
  styleUrls: ['./agregar.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonCard, 
    IonCardContent, 
    IonCardHeader, 
    IonCardTitle, 
    IonCardSubtitle, 
    IonItem, 
    IonLabel, 
    IonInput, 
    IonTextarea, 
    IonSelect, 
    IonSelectOption, 
    IonButton, 
    IonButtons, 
    IonBackButton, 
    IonIcon, 
    IonSpinner,
    IonText,
    CommonModule, 
    ReactiveFormsModule
  ]
})
export class AgregarPage implements OnInit {
  ingresoForm: FormGroup;
  isLoading = false;
  fotoTecnico: string | undefined;
  coordenadasGPS: { latitud: number; longitud: number; accuracy: number; timestamp: number } | undefined;
  capturandoFoto = false;
  obteniendoUbicacion = false;

  // Datos para los selectores (valores exactos de MySQL)
  turnos = ['AM', 'PM'];
  
  sitiosIngreso = [
    'DC San Martin',
    'DC Apoquindo',
    'MC La Florida',
    'MC Providencia',
    'MC Pedro de Valdivia',
    'MC Manuel Montt',
    'MC Independencia',
    'MC Chiloé'
  ];
  
  salasRemedy = [
    'Salas de RED',
    'Salas TI',
    'Salas TI & RED'
  ];
  
  salasEspecificas = [
    'Conmutación',
    'Mainframe',
    'CPD2',
    'CPD1',
    'CrossConnect',
    'GSM',
    'Otras'
  ];
  
  tiposTicket = [
    'CRQ',
    'INC',
    'Visita Inspectiva',
    'Ronda Rutinaria'
  ];
  
  aprobadores = [
    'Paulo Hernandez',
    'Arturo Chacón',
    'Marcelo Robles',
    'Facilities',
    'Rodrigo Aguilera',
    'Operador Turno',
    'No Autorizado'
  ];
  
  escoltas = [
    'Operador de Turno',
    'Guardia',
    'Personal de Facilities'
  ];
  
  motivosIngreso = [
    'Inspectiva',
    'Actividad Rutinaria',
    'Instalación',
    'Mediciones',
    'Sin ticket',
    'ticket de Empresa',
    'ticket de Otro Sitio'
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private dataCenterService: DataCenterService,
    private toastController: ToastController
  ) {
    addIcons({ 
      personAdd, 
      person, 
      card, 
      business, 
      construct, 
      layers,
      documentText, 
      clipboard, 
      personCircle, 
      shieldCheckmark, 
      chatbubbleEllipses, 
      close, 
      save,
      cameraOutline,
      locationOutline
    });

    // Obtener valores por defecto
    const usuarioActual = localStorage.getItem('datacenter_username') || 'Usuario';
    const fechaActual = new Date().toISOString().split('T')[0];
    const horaActual = new Date().toTimeString().split(' ')[0].substring(0, 5);
    const turnoActual = new Date().getHours() < 14 ? 'AM' : 'PM';
    
    this.ingresoForm = this.formBuilder.group({
      // Campos de control
      turno: [turnoActual, [Validators.required]],
      nombreUsuario: [usuarioActual, [Validators.required]],
      fechaInicio: [fechaActual, [Validators.required]],
      horaInicio: [horaActual, [Validators.required]],
      fechaTermino: [''],
      horaTermino: [''],
      // Campos requeridos por backend
      fechaFinFicticia: [fechaActual, [Validators.required]],
      horaFinFicticia: ['23:59', [Validators.required]],
      
      // Datos del técnico
      nombreTecnico: ['', [Validators.required, Validators.minLength(3)]],
      rutTecnico: ['', [Validators.required, rutValidator]],
      empresaDemandante: ['', [Validators.required]],
      empresaContratista: ['', [Validators.required]],
      cargoTecnico: ['', [Validators.required]],
      
      // Ubicación
      sitioIngreso: ['', [Validators.required]],
      salaRemedy: ['', [Validators.required]],
      salaIngresa: ['', [Validators.required]],
      rackIngresa: [''],
      
      // Ticket
      tipoTicket: ['', [Validators.required]],
      numeroTicket: ['', [Validators.required]],
      
      // Autorización
      aprobador: ['', [Validators.required]],
      escolta: ['', [Validators.required]],
      
      // Actividad
      motivoIngreso: ['', [Validators.required]],
      guiaDespacho: [''],
      actividadRemedy: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    // Verificar autenticación del Data Center
    const isLoggedIn = localStorage.getItem('datacenter_logged_in');
    if (!isLoggedIn) {
      this.router.navigate(['/login']);
    }
  }

  async onSubmit() {
    if (this.ingresoForm.valid) {
      this.isLoading = true;

      try {
        const formData = this.ingresoForm.value as FormularioIngresoTecnico;
        
        // Crear el objeto que coincide con la tabla ingresoap de MySQL
        // Enviar en AMBOS formatos (snake_case y camelCase) para compatibilidad
        const registroAPI = {
          // Campos básicos (ambos formatos)
          turno: formData.turno,
          nombre_usuario: formData.nombreUsuario,
          nombreUsuario: formData.nombreUsuario,
          fecha_inicio: formData.fechaInicio,
          fechaInicio: formData.fechaInicio,
          hora_inicio: formData.horaInicio + ':00',
          horaInicio: formData.horaInicio + ':00',
          fecha_fin_ficticia: formData.fechaFinFicticia,
          fechaFinFicticia: formData.fechaFinFicticia,
          hora_fin_ficticia: formData.horaFinFicticia + ':00',
          horaFinFicticia: formData.horaFinFicticia + ':00',
          
          // Datos del técnico (ambos formatos)
          nombre_tecnico: formData.nombreTecnico,
          nombreTecnico: formData.nombreTecnico,
          rut_tecnico: formData.rutTecnico,
          rutTecnico: formData.rutTecnico,
          empresa_demandante: formData.empresaDemandante,
          empresaDemandante: formData.empresaDemandante,
          empresa_contratista: formData.empresaContratista,
          empresaContratista: formData.empresaContratista,
          cargo_tecnico: formData.cargoTecnico,
          cargoTecnico: formData.cargoTecnico,
          
          // Ubicación (ambos formatos)
          sitio_ingreso: formData.sitioIngreso,
          sitioIngreso: formData.sitioIngreso,
          sala_remedy: formData.salaRemedy,
          salaRemedy: formData.salaRemedy,
          sala_ingresa: formData.salaIngresa,
          salaIngresa: formData.salaIngresa,
          rack_ingresa: formData.rackIngresa || null,
          rackIngresa: formData.rackIngresa || null,
          
          // Ticket (ambos formatos)
          tipo_ticket: formData.tipoTicket,
          tipoTicket: formData.tipoTicket,
          numero_ticket: formData.numeroTicket,
          numeroTicket: formData.numeroTicket,
          
          // Autorización (ambos formatos)
          aprobador: formData.aprobador,
          escolta: formData.escolta,
          
          // Actividad (ambos formatos)
          motivo_ingreso: formData.motivoIngreso,
          motivoIngreso: formData.motivoIngreso,
          guia_despacho: formData.guiaDespacho || null,
          guiaDespacho: formData.guiaDespacho || null,
          actividad_remedy: formData.actividadRemedy,
          actividadRemedy: formData.actividadRemedy,
          
          activo: true,
          
          // Periféricos (ambos formatos)
          foto_tecnico: this.fotoTecnico || null,
          fotoTecnico: this.fotoTecnico || null,
          coordenadas_gps: this.coordenadasGPS ? JSON.stringify(this.coordenadasGPS) : null,
          coordenadasGps: this.coordenadasGPS ? JSON.stringify(this.coordenadasGPS) : null
        };

        console.log('📤 Enviando al backend:', JSON.stringify(registroAPI, null, 2));

        // Guardar usando el servicio (que enviará al endpoint /api/ingresos)
        this.dataCenterService.registrarIngresoAPI(registroAPI).subscribe({
          next: async () => {
            const toast = await this.toastController.create({
              message: '✅ Ingreso registrado exitosamente en MySQL',
              duration: 2000,
              color: 'success',
              position: 'top'
            });
            toast.present();
            this.ingresoForm.reset();
            this.router.navigate(['/listar']);
          },
          error: async (error) => {
            console.error('❌ Error completo:', error);
            console.error('❌ Status:', error.status);
            console.error('❌ Mensaje:', error.message);
            console.error('❌ Response:', error.error);
            
            let mensaje = 'Error al registrar el ingreso';
            
            if (error.status === 401 || error.status === 403) {
              mensaje = '🔒 El backend requiere autenticación. Debes hacer login primero.';
            } else if (error.status === 404) {
              mensaje = '❌ El endpoint /api/ingresos no existe en el backend';
            } else if (error.status === 500) {
              mensaje = `❌ Error en el servidor: ${error.error?.message || error.message || 'Error interno'}`;
              console.error('📋 Detalles del error 500:', JSON.stringify(error.error, null, 2));
            } else if (error.status === 400) {
              mensaje = `❌ Datos incorrectos: ${error.error?.message || error.message || 'Verifique los campos'}`;
              console.error('📋 Detalles del error 400:', JSON.stringify(error.error, null, 2));
            } else if (error.status === 0) {
              mensaje = '🌐 No se puede conectar con el servidor. Verifique que el backend esté corriendo.';
            } else if (error.error && typeof error.error === 'string' && error.error.includes('<!DOCTYPE')) {
              mensaje = '⚠️ El servidor devolvió HTML en lugar de JSON. Probablemente requiere login.';
            } else {
              mensaje = `Error: ${error.status || 'desconocido'} - ${error.message || 'Sin detalles'}`;
            }
            
            const toast = await this.toastController.create({
              message: mensaje,
              duration: 5000,
              color: 'danger',
              position: 'top'
            });
            toast.present();
          }
        });
      } catch (error) {
        console.error('Error al procesar formulario:', error);
        const toast = await this.toastController.create({
          message: 'Error al procesar el formulario',
          duration: 3000,
          color: 'danger',
          position: 'top'
        });
        toast.present();
      } finally {
        this.isLoading = false;
      }
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.ingresoForm.controls).forEach(key => {
        this.ingresoForm.get(key)?.markAsTouched();
      });

      const toast = await this.toastController.create({
        message: 'Por favor complete todos los campos requeridos',
        duration: 3000,
        color: 'warning',
        position: 'top'
      });
      toast.present();
    }
  }

  cancelar() {
    this.router.navigate(['/home']);
  }

  // Capturar foto del técnico
  async capturarFoto() {
    if (this.capturandoFoto) return;
    
    this.capturandoFoto = true;
    
    try {
      const foto = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });
      
      this.fotoTecnico = foto.dataUrl;
      
      if (environment.enableLogs) {
        console.log('📸 Foto del técnico capturada');
      }
      
      const toast = await this.toastController.create({
        message: 'Foto capturada exitosamente',
        duration: 2000,
        color: 'success',
        position: 'top'
      });
      toast.present();
      
    } catch (error: any) {
      if (environment.enableLogs && error.message && !error.message.includes('cancel')) {
        console.error('Error al capturar foto:', error);
      }
    } finally {
      setTimeout(() => {
        this.capturandoFoto = false;
      }, 100);
    }
  }

  // Obtener coordenadas GPS
  async obtenerUbicacion() {
    if (this.obteniendoUbicacion) return;
    
    this.obteniendoUbicacion = true;
    
    try {
      // Solicitar permisos
      try {
        const permisos = await Geolocation.requestPermissions();
        if (permisos.location !== 'granted') {
          throw new Error('Permisos de ubicación denegados');
        }
      } catch (permError: any) {
        if (!permError.message?.includes('Not implemented')) {
          throw permError;
        }
      }

      // Obtener posición
      const posicion = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      });
      
      this.coordenadasGPS = {
        latitud: posicion.coords.latitude,
        longitud: posicion.coords.longitude,
        accuracy: posicion.coords.accuracy,
        timestamp: posicion.timestamp
      };
      
      if (environment.enableLogs) {
        console.log('📍 Ubicación GPS obtenida:', this.coordenadasGPS);
      }
      
      const toast = await this.toastController.create({
        message: 'Ubicación GPS obtenida exitosamente',
        duration: 2000,
        color: 'success',
        position: 'top'
      });
      toast.present();
      
    } catch (error: any) {
      if (environment.enableLogs) {
        console.error('Error al obtener ubicación:', error);
      }
      
      const toast = await this.toastController.create({
        message: 'Error al obtener ubicación GPS',
        duration: 3000,
        color: 'danger',
        position: 'top'
      });
      toast.present();
    } finally {
      this.obteniendoUbicacion = false;
    }
  }

  // Eliminar foto capturada
  eliminarFoto() {
    this.fotoTecnico = undefined;
  }

  // Eliminar coordenadas GPS
  eliminarUbicacion() {
    this.coordenadasGPS = undefined;
  }
}
