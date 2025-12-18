import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

/**
 * Servicio para manejar las peticiones HTTP a la API REST de Spring Boot
 * Implementa autenticación JWT y manejo de errores centralizado
 */
@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;
  private tokenKey = 'auth_token';
  private userKey = 'current_user';
  
  // Subject para manejar el estado de autenticación
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {
    if (environment.enableLogs) {
      console.log('🌐 ApiService inicializado con URL:', this.apiUrl);
    }
  }

  /**
   * Headers por defecto para las peticiones
   */
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    const token = this.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  /**
   * Verificar si existe un token guardado
   */
  private hasToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  /**
   * Guardar token de autenticación
   */
  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
    this.isAuthenticatedSubject.next(true);
    if (environment.enableLogs) {
      console.log('🔐 Token guardado');
    }
  }

  /**
   * Obtener token de autenticación
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Eliminar token (logout)
   */
  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.isAuthenticatedSubject.next(false);
    if (environment.enableLogs) {
      console.log('🚪 Token eliminado - Sesión cerrada');
    }
  }

  /**
   * Guardar usuario actual
   */
  saveCurrentUser(user: any): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  /**
   * Obtener usuario actual
   */
  getCurrentUser(): any {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) : null;
  }

  /**
   * Método genérico GET
   */
  get<T>(endpoint: string): Observable<T> {
    const url = `${this.apiUrl}${endpoint}`;
    if (environment.enableLogs) {
      console.log(`📡 GET: ${url}`);
    }
    return this.http.get<T>(url, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (environment.enableLogs) {
          console.log(`✅ GET Response:`, response);
        }
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Método genérico POST
   */
  post<T>(endpoint: string, data: any): Observable<T> {
    const url = `${this.apiUrl}${endpoint}`;
    if (environment.enableLogs) {
      console.log(`📡 POST: ${url}`, data);
    }
    return this.http.post<T>(url, data, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (environment.enableLogs) {
          console.log(`✅ POST Response:`, response);
        }
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Método genérico PUT
   */
  put<T>(endpoint: string, data: any): Observable<T> {
    const url = `${this.apiUrl}${endpoint}`;
    if (environment.enableLogs) {
      console.log(`📡 PUT: ${url}`, data);
    }
    return this.http.put<T>(url, data, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (environment.enableLogs) {
          console.log(`✅ PUT Response:`, response);
        }
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Método genérico DELETE
   */
  delete<T>(endpoint: string): Observable<T> {
    const url = `${this.apiUrl}${endpoint}`;
    if (environment.enableLogs) {
      console.log(`📡 DELETE: ${url}`);
    }
    return this.http.delete<T>(url, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (environment.enableLogs) {
          console.log(`✅ DELETE Response:`, response);
        }
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Login con usuario y contraseña
   */
  login(username: string, password: string): Observable<any> {
    return this.post<any>('/auth/login', { username, password }).pipe(
      tap(response => {
        if (response.token) {
          this.saveToken(response.token);
          this.saveCurrentUser(response.user);
        }
      })
    );
  }

  /**
   * Logout
   */
  logout(): Observable<any> {
    return this.post('/auth/logout', {}).pipe(
      tap(() => {
        this.removeToken();
      })
    );
  }

  /**
   * Manejo centralizado de errores HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Error desconocido';

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      switch (error.status) {
        case 0:
          errorMessage = 'No se puede conectar con el servidor. Verifique su conexión a internet.';
          break;
        case 400:
          errorMessage = error.error?.message || 'Solicitud incorrecta';
          break;
        case 401:
          errorMessage = 'No autorizado. Por favor inicie sesión nuevamente.';
          // Eliminar token si existe
          localStorage.removeItem('auth_token');
          break;
        case 403:
          errorMessage = 'Acceso prohibido. No tiene permisos suficientes.';
          break;
        case 404:
          errorMessage = 'Recurso no encontrado.';
          break;
        case 500:
          errorMessage = 'Error interno del servidor. Intente nuevamente más tarde.';
          break;
        case 503:
          errorMessage = 'Servicio no disponible temporalmente.';
          break;
        default:
          errorMessage = error.error?.message || `Error del servidor: ${error.status}`;
      }
    }

    if (environment.enableLogs) {
      console.error('❌ Error HTTP:', error);
      console.error('💬 Mensaje:', errorMessage);
    }

    return throwError(() => ({
      status: error.status,
      message: errorMessage,
      error: error.error
    }));
  }

  /**
   * Verificar si el backend está disponible
   */
  checkBackendHealth(): Observable<any> {
    return this.get('/health').pipe(
      map(() => true),
      catchError(() => {
        if (environment.enableLogs) {
          console.warn('⚠️ Backend no disponible');
        }
        return throwError(() => ({ message: 'Backend no disponible' }));
      })
    );
  }
}
