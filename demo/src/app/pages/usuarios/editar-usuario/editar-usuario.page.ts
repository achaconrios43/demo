import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons,
  IonBackButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonItem, IonLabel, IonInput, IonSelect, IonSelectOption, IonButton,
  IonIcon, IonSpinner, IonText, ToastController, AlertController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { saveOutline, closeCircleOutline, createOutline } from 'ionicons/icons';

import { UsuarioService } from '../../../services/usuario.service';
import { Usuario, UsuarioForm, RolUsuario } from '../../../interfaces/usuario.interface';

@Component({
  selector: 'app-editar-usuario',
  templateUrl: './editar-usuario.page.html',
  styleUrls: ['./editar-usuario.page.scss'],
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
export class EditarUsuarioPage implements OnInit {
  usuarioForm!: FormGroup;
  usuarioId!: number;
  usuarioOriginal?: Usuario;
  isLoading = false;
  showPassword = false;
  cambiarPassword = false;
  roles = Object.values(RolUsuario);

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
    private alertController: AlertController
  ) {
    addIcons({ saveOutline, closeCircleOutline, createOutline });
  }

  ngOnInit() {
    // Obtener ID de la ruta
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.usuarioId = parseInt(id);
      this.cargarUsuario();
    } else {
      this.mostrarToast('ID de usuario no válido', 'danger');
      this.router.navigate(['/usuarios/listar']);
    }
  }

  /**
   * Cargar datos del usuario
   */
  cargarUsuario() {
    this.isLoading = true;

    this.usuarioService.obtenerUsuarioPorId(this.usuarioId).subscribe({
      next: (usuario) => {
        this.usuarioOriginal = usuario;
        this.inicializarFormulario(usuario);
        console.log('✅ Usuario cargado:', usuario);
      },
      error: async (error) => {
        console.error('❌ Error al cargar usuario:', error);
        await this.mostrarToast('Error al cargar el usuario', 'danger');
        this.router.navigate(['/usuarios/listar']);
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  /**
   * Inicializar formulario con datos del usuario
   */
  inicializarFormulario(usuario?: Usuario) {
    this.usuarioForm = this.fb.group({
      rut: [
        { value: usuario?.rut || '', disabled: true },
        [Validators.required]
      ],
      nombre: [
        usuario?.nombre || '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(100)]
      ],
      apellido: [
        usuario?.apellido || '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(100)]
      ],
      email: [
        usuario?.email || '',
        [Validators.required, Validators.email, Validators.maxLength(150)]
      ],
      rol: [
        usuario?.rol || RolUsuario.USUARIO,
        [Validators.required]
      ],
      cambiarPassword: [false],
      password: [''],
      confirmPassword: ['']
    });

    // Agregar validadores dinámicos para password
    this.usuarioForm.get('cambiarPassword')?.valueChanges.subscribe(cambiar => {
      this.cambiarPassword = cambiar;
      const passwordControl = this.usuarioForm.get('password');
      const confirmControl = this.usuarioForm.get('confirmPassword');

      if (cambiar) {
        passwordControl?.setValidators([Validators.required, Validators.minLength(6)]);
        confirmControl?.setValidators([Validators.required]);
      } else {
        passwordControl?.clearValidators();
        confirmControl?.clearValidators();
        passwordControl?.setValue('');
        confirmControl?.setValue('');
      }

      passwordControl?.updateValueAndValidity();
      confirmControl?.updateValueAndValidity();
    });
  }

  /**
   * Validador de passwords iguales
   */
  passwordsCoinciden(): boolean {
    if (!this.cambiarPassword) {
      return true;
    }

    const password = this.usuarioForm.get('password')?.value;
    const confirmPassword = this.usuarioForm.get('confirmPassword')?.value;

    return password === confirmPassword;
  }

  /**
   * Toggle mostrar/ocultar contraseña
   */
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Actualizar usuario
   */
  async actualizarUsuario() {
    if (this.usuarioForm.invalid) {
      await this.mostrarToast('Por favor complete todos los campos correctamente', 'warning');
      return;
    }

    if (!this.passwordsCoinciden()) {
      await this.mostrarToast('Las contraseñas no coinciden', 'warning');
      return;
    }

    const confirmacion = await this.confirmarActualizacion();
    if (!confirmacion) {
      return;
    }

    this.isLoading = true;

    try {
      const formData = this.usuarioForm.value;

      // Crear objeto con solo los campos modificados
      const usuarioActualizado: Partial<UsuarioForm> = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        rol: formData.rol
      };

      // Agregar password solo si se va a cambiar
      if (this.cambiarPassword && formData.password) {
        usuarioActualizado.password = formData.password;
      }

      console.log('📤 Actualizando usuario:', { ...usuarioActualizado, password: '***' });

      this.usuarioService.actualizarUsuario(this.usuarioId, usuarioActualizado).subscribe({
        next: async (usuario) => {
          console.log('✅ Usuario actualizado:', usuario);
          await this.mostrarToast('Usuario actualizado exitosamente', 'success');
          this.router.navigate(['/usuarios/listar']);
        },
        error: async (error) => {
          console.error('❌ Error al actualizar usuario:', error);
          let mensaje = 'Error al actualizar el usuario';

          if (error.status === 400) {
            mensaje = error.error?.message || 'Datos inválidos';
          } else if (error.status === 409) {
            mensaje = 'El email ya está registrado';
          } else if (error.status === 401 || error.status === 403) {
            mensaje = 'No tiene permisos para actualizar usuarios';
          } else if (error.status === 404) {
            mensaje = 'Usuario no encontrado';
          }

          await this.mostrarToast(mensaje, 'danger');
        },
        complete: () => {
          this.isLoading = false;
        }
      });

    } catch (error) {
      console.error('❌ Error inesperado:', error);
      await this.mostrarToast('Error inesperado al actualizar usuario', 'danger');
      this.isLoading = false;
    }
  }

  /**
   * Confirmar actualización
   */
  async confirmarActualizacion(): Promise<boolean> {
    const alert = await this.alertController.create({
      header: 'Confirmar actualización',
      message: `¿Está seguro de actualizar los datos del usuario?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Actualizar',
          role: 'confirm'
        }
      ]
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }

  /**
   * Restaurar valores originales
   */
  async restaurarValores() {
    if (this.usuarioOriginal) {
      this.inicializarFormulario(this.usuarioOriginal);
      await this.mostrarToast('Valores restaurados', 'success');
    }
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
