import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, 
  IonBackButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonItem, IonLabel, IonInput, IonSelect, IonSelectOption, IonButton,
  IonIcon, IonSpinner, IonText, ToastController, AlertController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personAddOutline, saveOutline, closeCircleOutline } from 'ionicons/icons';

import { UsuarioService } from '../../../services/usuario.service';
import { UsuarioForm, RolUsuario } from '../../../interfaces/usuario.interface';

@Component({
  selector: 'app-agregar-usuario',
  templateUrl: './agregar-usuario.page.html',
  styleUrls: ['./agregar-usuario.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, 
    IonBackButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonItem, IonLabel, IonInput, IonSelect, IonSelectOption, IonButton,
    IonIcon, IonSpinner, IonText
  ]
})
export class AgregarUsuarioPage implements OnInit {
  usuarioForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  roles = Object.values(RolUsuario);

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
  ) {
    addIcons({ personAddOutline, saveOutline, closeCircleOutline });
  }

  ngOnInit() {
    this.inicializarFormulario();
  }

  inicializarFormulario() {
    this.usuarioForm = this.fb.group({
      rut: ['', [Validators.required, this.validarRutFormato.bind(this)]],
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      apellido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      rol: [RolUsuario.USUARIO, [Validators.required]]
    }, {
      validators: this.validarPasswordsIguales
    });
  }

  /**
   * Validador de formato RUT
   */
  validarRutFormato(control: any) {
    const rut = control.value;
    if (!rut) {
      return null;
    }

    if (!this.usuarioService.validarRut(rut)) {
      return { rutInvalido: true };
    }

    return null;
  }

  /**
   * Validador de passwords iguales
   */
  validarPasswordsIguales(group: FormGroup) {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    return password === confirmPassword ? null : { passwordsNoCoinciden: true };
  }

  /**
   * Formatear RUT mientras se escribe
   */
  onRutInput(event: any) {
    const input = event.target as HTMLIonInputElement;
    const rutFormateado = this.usuarioService.formatearRut(input.value as string);
    this.usuarioForm.patchValue({ rut: rutFormateado });
  }

  /**
   * Toggle mostrar/ocultar contraseña
   */
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Guardar nuevo usuario
   */
  async guardarUsuario() {
    if (this.usuarioForm.invalid) {
      await this.mostrarToast('Por favor complete todos los campos correctamente', 'warning');
      return;
    }

    const confirmacion = await this.confirmarCreacion();
    if (!confirmacion) {
      return;
    }

    this.isLoading = true;

    try {
      const formData = this.usuarioForm.value;
      
      // Crear objeto usuario sin confirmPassword
      const nuevoUsuario: UsuarioForm = {
        rut: formData.rut,
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        password: formData.password,
        rol: formData.rol
      };

      console.log('📤 Enviando nuevo usuario:', { ...nuevoUsuario, password: '***' });

      this.usuarioService.crearUsuario(nuevoUsuario).subscribe({
        next: async (usuario) => {
          console.log('✅ Usuario creado:', usuario);
          await this.mostrarToast('Usuario creado exitosamente', 'success');
          this.router.navigate(['/usuarios/listar']);
        },
        error: async (error) => {
          console.error('❌ Error al crear usuario:', error);
          let mensaje = 'Error al crear el usuario';

          if (error.status === 400) {
            mensaje = error.error?.message || 'Datos inválidos. Verifique RUT y Email';
          } else if (error.status === 409) {
            mensaje = 'El RUT o Email ya está registrado';
          } else if (error.status === 401) {
            mensaje = 'No tiene permisos para crear usuarios';
          }

          await this.mostrarToast(mensaje, 'danger');
        },
        complete: () => {
          this.isLoading = false;
        }
      });

    } catch (error) {
      console.error('❌ Error inesperado:', error);
      await this.mostrarToast('Error inesperado al crear usuario', 'danger');
      this.isLoading = false;
    }
  }

  /**
   * Confirmar creación de usuario
   */
  async confirmarCreacion(): Promise<boolean> {
    const alert = await this.alertController.create({
      header: 'Confirmar creación',
      message: `¿Está seguro de crear el usuario ${this.usuarioForm.get('nombre')?.value} ${this.usuarioForm.get('apellido')?.value}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Crear',
          role: 'confirm'
        }
      ]
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }

  /**
   * Limpiar formulario
   */
  async limpiarFormulario() {
    const alert = await this.alertController.create({
      header: 'Limpiar formulario',
      message: '¿Está seguro de limpiar todos los campos?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Limpiar',
          role: 'confirm',
          handler: () => {
            this.usuarioForm.reset({
              rol: RolUsuario.USUARIO
            });
          }
        }
      ]
    });

    await alert.present();
  }

  /**
   * Mostrar toast
   */
  async mostrarToast(mensaje: string, color: 'success' | 'danger' | 'warning') {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 3000,
      position: 'top',
      color: color,
      buttons: [
        {
          text: 'Cerrar',
          role: 'cancel'
        }
      ]
    });

    await toast.present();
  }

  /**
   * Cancelar y volver
   */
  cancelar() {
    this.router.navigate(['/usuarios/listar']);
  }
}
