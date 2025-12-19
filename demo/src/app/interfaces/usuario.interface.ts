// Interfaz para Usuario según estructura de base de datos TiDB
export interface Usuario {
  id?: number;
  rut: string;
  nombre: string;
  apellido: string;
  email: string;
  password?: string; // Opcional para no enviar en listados
  rol: string;
  creatAt?: Date | string;
  updateAt?: Date | string;
}

// Interfaz para crear/actualizar usuario
export interface UsuarioForm {
  rut: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  rol: string;
}

// Tipos de roles disponibles
export enum RolUsuario {
  ADMIN = 'ADMIN',
  USUARIO = 'USER'
}

// Interfaz para respuesta de login (si no existe ya)
export interface LoginResponse {
  token: string;
  usuario: Usuario;
}
