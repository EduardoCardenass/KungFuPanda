import { VistaLogin } from '../../vista/pantallas/VistaLogin';
import { GuardadoController } from '../GuardadoController';
import { Usuario } from '../../modelo/Usuario';

/** CASO DE USO 1: Iniciar Sesión (incluye crear una cuenta nueva). */
export class AutenticacionController {
  private static readonly PATRON_USUARIO = /^[A-Za-z0-9_ñÑáéíóúÁÉÍÓÚ]{3,16}$/;

  constructor(
    private readonly vista: VistaLogin,
    private readonly guardado: GuardadoController,
    private readonly alAutenticar: (usuario: Usuario) => void,
  ) {
    vista.alIniciarSesion = (usuario, contrasena) => this.autenticarCuenta(usuario, contrasena);
    vista.alRegistrar = (usuario, contrasena) => this.registrarCuenta(usuario, contrasena);
  }

  autenticarCuenta(username: string, contrasena: string): boolean {
    if (!username || !contrasena) {
      this.vista.mostrarMensaje('Escribe tu usuario y contraseña.', true);
      return false;
    }
    const usuario = this.guardado.buscarUsuario(username);
    if (!usuario || !usuario.validarContrasena(contrasena)) {
      this.vista.mostrarMensaje('Usuario o contraseña incorrectos.', true);
      return false;
    }
    this.vista.limpiar();
    this.alAutenticar(usuario);
    return true;
  }

  registrarCuenta(username: string, contrasena: string): boolean {
    if (!AutenticacionController.PATRON_USUARIO.test(username)) {
      this.vista.mostrarMensaje('El usuario debe tener de 3 a 16 letras, números o _.', true);
      return false;
    }
    if (contrasena.length < 4) {
      this.vista.mostrarMensaje('La contraseña debe tener al menos 4 caracteres.', true);
      return false;
    }
    if (this.guardado.buscarUsuario(username)) {
      this.vista.mostrarMensaje('Ese usuario ya existe. Inicia sesión.', true);
      return false;
    }
    const usuario = Usuario.crear(username, contrasena);
    this.guardado.guardarUsuario(usuario);
    this.vista.limpiar();
    this.alAutenticar(usuario);
    return true;
  }

  cerrarSesion(): void {
    this.vista.limpiar();
  }
}
