import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButton, 
  IonInput, 
  IonItem, 
  IonLabel, 
  IonIcon, 
  IonSpinner,
  IonText,
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  business, 
  person, 
  lockClosed, 
  eye, 
  eyeOff, 
  serverOutline,
  shieldCheckmarkOutline,
  businessOutline 
} from 'ionicons/icons';
import { DataCenterService } from '../../services/datacenter.service';
import { ApiService } from '../../services/api.service';
import { Usuario } from '../../interfaces/datacenter.interface';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButton, 
    IonInput, 
    IonItem, 
    IonLabel, 
    IonIcon, 
    IonSpinner,
    IonText,
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    CommonModule, 
    ReactiveFormsModule
  ]
})
export class LoginPage implements OnInit {
  loginForm: FormGroup;
  showPassword = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private loadingController: LoadingController,
    private toastController: ToastController,
    private dataCenterService: DataCenterService,
    private apiService: ApiService
  ) {
    addIcons({ 
      business, 
      person, 
      lockClosed, 
      eye, 
      eyeOff, 
      serverOutline,
      shieldCheckmarkOutline,
      businessOutline 
    });
    
    this.loginForm = this.formBuilder.group({
      usuario: ['admin', [Validators.required]],
      password: ['demo123', [Validators.required]]
    });
  }

  ngOnInit() {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const { usuario, password } = this.loginForm.value;

      const loading = await this.loadingController.create({
        message: 'Verificando credenciales con backend...',
        spinner: 'crescent'
      });
      await loading.present();

      // ✅ INTENTAR AUTENTICACIÓN CON BACKEND SPRING BOOT
      this.apiService.login(usuario, password).subscribe({
        next: async (response: any) => {
          await loading.dismiss();
          this.isLoading = false;

          if (response && response.token) {
            // ✅ AUTENTICACIÓN EXITOSA CON BACKEND
            this.apiService.saveToken(response.token);
            this.apiService.saveCurrentUser(response.user || { username: usuario });
            localStorage.setItem('datacenter_logged_in', 'true');
            localStorage.setItem('datacenter_username', usuario);

            const toast = await this.toastController.create({
              message: `✅ Bienvenido ${response.user?.nombre || usuario}! (Backend conectado)`,
              duration: 3000,
              color: 'success',
              position: 'top'
            });
            await toast.present();

            this.router.navigate(['/home']);
          } else {
            this.errorMessage = 'Credenciales incorrectas';
            
            const toast = await this.toastController.create({
              message: '❌ Usuario o contraseña incorrectos',
              duration: 3000,
              color: 'danger',
              position: 'top'
            });
            await toast.present();
          }
        },
        error: async (error) => {
          await loading.dismiss();
          this.isLoading = false;
          console.error('❌ Error en autenticación backend:', error);
          
          // ⚠️ MODO FALLBACK: Si el backend no responde, usar validación local
          if (error.status === 0 || error.status === 404 || error.status === 401) {
            console.log('⚠️ Backend no disponible o no configurado. Usando modo local.');
            
            // Intentar login local como fallback
            this.dataCenterService.login(usuario, password).subscribe({
              next: async (user: Usuario | null) => {
                if (user) {
                  sessionStorage.setItem('datacenter_current_user', JSON.stringify(user));
                  localStorage.setItem('datacenter_logged_in', 'true');
                  localStorage.setItem('datacenter_username', usuario);

                  const toast = await this.toastController.create({
                    message: `⚠️ Bienvenido ${user.nombre}! (Modo Local - Backend no disponible)`,
                    duration: 4000,
                    color: 'warning',
                    position: 'top'
                  });
                  await toast.present();

                  this.router.navigate(['/home']);
                } else {
                  this.errorMessage = 'Credenciales incorrectas';
                  const toast = await this.toastController.create({
                    message: '❌ Usuario o contraseña incorrectos',
                    duration: 3000,
                    color: 'danger',
                    position: 'top'
                  });
                  await toast.present();
                }
              },
              error: async (localError) => {
                console.error('Error en login local:', localError);
                const toast = await this.toastController.create({
                  message: '❌ Error al iniciar sesión. Intente nuevamente.',
                  duration: 3000,
                  color: 'danger',
                  position: 'top'
                });
                await toast.present();
              }
            });
          } else {
            // Otro tipo de error
            const toast = await this.toastController.create({
              message: `❌ Error: ${error.error?.message || 'No se pudo conectar con el servidor'}`,
              duration: 4000,
              color: 'danger',
              position: 'top'
            });
            await toast.present();
          }
        }
      });
    }
  }

  async loginAsDemo(role: 'admin' | 'seguridad') {
    const credentials = {
      admin: { usuario: 'admin', password: 'demo123' },
      seguridad: { usuario: 'seguridad', password: 'demo123' }
    };

    this.loginForm.patchValue(credentials[role]);
    await this.onSubmit();
  }
}
