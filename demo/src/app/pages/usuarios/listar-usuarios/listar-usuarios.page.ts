import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons,
  IonBackButton, IonButton, IonIcon, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonList, IonItem, IonLabel,
  IonBadge, IonSearchbar, IonRefresher, IonRefresherContent,
  IonSpinner, IonText, ToastController, AlertController, IonFab, IonFabButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personOutline, addOutline, createOutline, trashOutline,
  searchOutline, refreshOutline, chevronForwardOutline, peopleOutline
} from 'ionicons/icons';

import { UsuarioService } from '../../../services/usuario.service';
import { Usuario } from '../../../interfaces/usuario.interface';

@Component({
  selector: 'app-listar-usuarios',
  templateUrl: './listar-usuarios.page.html',
  styleUrls: ['./listar-usuarios.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons,
    IonBackButton, IonButton, IonIcon, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonList, IonItem, IonLabel,
    IonBadge, IonSearchbar, IonRefresher, IonRefresherContent,
    IonSpinner, IonText, IonFab, IonFabButton
  ]
})
export class ListarUsuariosPage implements OnInit {
  usuarios: Usuario[] = [];
  usuariosFiltrados: Usuario[] = [];
  isLoading = false;
  searchTerm = '';

  constructor(
    private usuarioService: UsuarioService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
  ) {
    addIcons({
      personOutline,
      addOutline,
      createOutline,
      trashOutline,
      searchOutline,
      refreshOutline,
      chevronForwardOutline,
      peopleOutline
    });
  }

  ngOnInit() {
    this.cargarUsuarios();
  }

  /**
   * Cargar lista de usuarios
   */
  cargarUsuarios(event?: any) {
    this.isLoading = !event; // No mostrar spinner si es refresh

    this.usuarioService.listarUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.usuariosFiltrados = usuarios;
        console.log('✅ Usuarios cargados:', usuarios.length);

        if (event) {
          event.target.complete();
        }
      },
      error: async (error) => {
        console.error('❌ Error al cargar usuarios:', error);
        await this.mostrarToast('Error al cargar usuarios', 'danger');

        if (event) {
          event.target.complete();
        }
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  /**
   * Buscar usuarios
   */
  buscarUsuarios(event: any) {
    this.searchTerm = event.target.value.toLowerCase();

    if (!this.searchTerm) {
      this.usuariosFiltrados = this.usuarios;
      return;
    }

    this.usuariosFiltrados = this.usuarios.filter(usuario =>
      usuario.nombre.toLowerCase().includes(this.searchTerm) ||
      usuario.apellido.toLowerCase().includes(this.searchTerm) ||
      usuario.email.toLowerCase().includes(this.searchTerm) ||
      usuario.rut.toLowerCase().includes(this.searchTerm) ||
      usuario.rol.toLowerCase().includes(this.searchTerm)
    );
  }

  /**
   * Ver detalles del usuario
   */
  verDetalles(usuario: Usuario) {
    this.router.navigate(['/usuarios/editar', usuario.id]);
  }

  /**
   * Editar usuario
   */
  editarUsuario(usuario: Usuario, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/usuarios/editar', usuario.id]);
  }

  /**
   * Eliminar usuario
   */
  async eliminarUsuario(usuario: Usuario, event: Event) {
    event.stopPropagation();

    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Está seguro de eliminar al usuario <strong>${usuario.nombre} ${usuario.apellido}</strong>?<br><br>Esta acción no se puede deshacer.`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'confirm',
          handler: () => {
            this.confirmarEliminacion(usuario);
          }
        }
      ]
    });

    await alert.present();
  }

  /**
   * Confirmar y ejecutar eliminación
   */
  confirmarEliminacion(usuario: Usuario) {
    this.isLoading = true;

    this.usuarioService.eliminarUsuario(usuario.id!).subscribe({
      next: async () => {
        console.log('✅ Usuario eliminado:', usuario.id);
        await this.mostrarToast('Usuario eliminado exitosamente', 'success');
        
        // Recargar lista
        this.cargarUsuarios();
      },
      error: async (error) => {
        console.error('❌ Error al eliminar usuario:', error);
        let mensaje = 'Error al eliminar el usuario';

        if (error.status === 403 || error.status === 401) {
          mensaje = 'No tiene permisos para eliminar usuarios';
        } else if (error.status === 404) {
          mensaje = 'Usuario no encontrado';
        }

        await this.mostrarToast(mensaje, 'danger');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  /**
   * Ir a agregar usuario
   */
  agregarUsuario() {
    this.router.navigate(['/usuarios/agregar']);
  }

  /**
   * Obtener color del badge según rol
   */
  getRolColor(rol: string): string {
    switch (rol) {
      case 'ADMIN':
        return 'danger';
      case 'SEGURIDAD':
        return 'warning';
      case 'SUPERVISOR':
        return 'tertiary';
      default:
        return 'medium';
    }
  }

  /**
   * Refrescar lista
   */
  handleRefresh(event: any) {
    this.cargarUsuarios(event);
  }

  /**
   * Mostrar toast
   */
  async mostrarToast(mensaje: string, color: 'success' | 'danger' | 'warning') {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 3000,
      position: 'top',
      color: color
    });

    await toast.present();
  }

  /**
   * Volver atrás
   */
  volver() {
    this.router.navigate(['/home']);
  }
}
