import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Usuario, UsuarioForm } from '../interfaces/usuario.interface';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  constructor(private apiService: ApiService) { }

  /**
   * Listar todos los usuarios
   */
  listarUsuarios(): Observable<Usuario[]> {
    return this.apiService.get<Usuario[]>('/usuarios').pipe(
      map(usuarios => {
        console.log('✅ Usuarios obtenidos:', usuarios.length);
        return usuarios;
      }),
      catchError(error => {
        console.error('❌ Error al listar usuarios:', error);
        throw error;
      })
    );
  }

  /**
   * Obtener usuario por ID
   */
  obtenerUsuarioPorId(id: number): Observable<Usuario> {
    return this.apiService.get<Usuario>(`/usuarios/${id}`).pipe(
      map(usuario => {
        console.log('✅ Usuario obtenido:', usuario);
        return usuario;
      }),
      catchError(error => {
        console.error('❌ Error al obtener usuario:', error);
        throw error;
      })
    );
  }

  /**
   * Crear nuevo usuario
   */
  crearUsuario(usuario: UsuarioForm): Observable<Usuario> {
    console.log('📤 Creando usuario:', usuario);
    return this.apiService.post<Usuario>('/usuarios', usuario).pipe(
      map(nuevoUsuario => {
        console.log('✅ Usuario creado exitosamente:', nuevoUsuario);
        return nuevoUsuario;
      }),
      catchError(error => {
        console.error('❌ Error al crear usuario:', error);
        throw error;
      })
    );
  }

  /**
   * Actualizar usuario existente
   */
  actualizarUsuario(id: number, usuario: Partial<UsuarioForm>): Observable<Usuario> {
    console.log(`📤 Actualizando usuario ${id}:`, usuario);
    return this.apiService.put<Usuario>(`/usuarios/${id}`, usuario).pipe(
      map(usuarioActualizado => {
        console.log('✅ Usuario actualizado exitosamente:', usuarioActualizado);
        return usuarioActualizado;
      }),
      catchError(error => {
        console.error('❌ Error al actualizar usuario:', error);
        throw error;
      })
    );
  }

  /**
   * Eliminar usuario
   */
  eliminarUsuario(id: number): Observable<void> {
    console.log(`🗑️ Eliminando usuario ${id}`);
    return this.apiService.delete<void>(`/usuarios/${id}`).pipe(
      map(() => {
        console.log('✅ Usuario eliminado exitosamente');
      }),
      catchError(error => {
        console.error('❌ Error al eliminar usuario:', error);
        throw error;
      })
    );
  }

  /**
   * Validar RUT chileno
   */
  validarRut(rut: string): boolean {
    // Eliminar puntos y guión
    const rutLimpio = rut.replace(/\./g, '').replace(/-/g, '');
    
    if (rutLimpio.length < 2) {
      return false;
    }

    const cuerpo = rutLimpio.slice(0, -1);
    const dv = rutLimpio.slice(-1).toUpperCase();

    // Calcular dígito verificador
    let suma = 0;
    let multiplicador = 2;

    for (let i = cuerpo.length - 1; i >= 0; i--) {
      suma += parseInt(cuerpo[i]) * multiplicador;
      multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }

    const dvEsperado = 11 - (suma % 11);
    const dvCalculado = dvEsperado === 11 ? '0' : dvEsperado === 10 ? 'K' : dvEsperado.toString();

    return dv === dvCalculado;
  }

  /**
   * Formatear RUT con puntos y guión
   */
  formatearRut(rut: string): string {
    // Eliminar todo excepto números y K
    const rutLimpio = rut.replace(/[^0-9kK]/g, '').toUpperCase();
    
    if (rutLimpio.length < 2) {
      return rutLimpio;
    }

    const cuerpo = rutLimpio.slice(0, -1);
    const dv = rutLimpio.slice(-1);

    // Agregar puntos cada 3 dígitos
    const cuerpoFormateado = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `${cuerpoFormateado}-${dv}`;
  }

  /**
   * Verificar si el email ya existe
   */
  verificarEmailExiste(email: string): Observable<boolean> {
    return this.apiService.get<boolean>(`/usuarios/verificar-email?email=${email}`).pipe(
      catchError(() => {
        // Si el endpoint no existe, asumimos que no existe el email
        return [false];
      })
    );
  }

  /**
   * Verificar si el RUT ya existe
   */
  verificarRutExiste(rut: string): Observable<boolean> {
    return this.apiService.get<boolean>(`/usuarios/verificar-rut?rut=${rut}`).pipe(
      catchError(() => {
        // Si el endpoint no existe, asumimos que no existe el RUT
        return [false];
      })
    );
  }
}
