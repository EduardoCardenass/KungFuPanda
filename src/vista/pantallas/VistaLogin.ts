import { Pantalla } from './Pantalla';

/** Pantalla del caso de uso "Iniciar Sesión" (también permite crear cuenta). */
export class VistaLogin extends Pantalla {
  alIniciarSesion: (usuario: string, contrasena: string) => void = () => {};
  alRegistrar: (usuario: string, contrasena: string) => void = () => {};

  private campoUsuario!: HTMLInputElement;
  private campoContrasena!: HTMLInputElement;
  private mensaje!: HTMLParagraphElement;

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-login');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-estrecho', '', this.raiz);
    this.crear('h1', 'titulo-juego', 'Kung Fu Panda', panel);
    this.crear('h2', 'subtitulo-juego', 'Leyendas del Valle', panel);

    const formulario = this.crear('form', 'formulario', '', panel);
    const etiquetaUsuario = this.crear('label', '', 'Usuario', formulario);
    this.campoUsuario = this.crear('input', 'campo', '', etiquetaUsuario);
    this.campoUsuario.autocomplete = 'username';
    this.campoUsuario.maxLength = 16;
    const etiquetaContrasena = this.crear('label', '', 'Contraseña', formulario);
    this.campoContrasena = this.crear('input', 'campo', '', etiquetaContrasena);
    this.campoContrasena.type = 'password';
    this.campoContrasena.autocomplete = 'current-password';

    const botones = this.crear('div', 'fila-botones', '', formulario);
    const entrar = this.crear('button', 'boton principal', 'Iniciar sesión', botones);
    entrar.type = 'submit';
    this.boton('Crear cuenta', botones, () =>
      this.alRegistrar(this.campoUsuario.value.trim(), this.campoContrasena.value));

    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      this.alIniciarSesion(this.campoUsuario.value.trim(), this.campoContrasena.value);
    });

    this.mensaje = this.crear('p', 'mensaje', '', panel);
    this.crear('p', 'nota', 'Las cuentas y el progreso se guardan en este navegador.', panel);
  }

  mostrarMensaje(texto: string, esError: boolean): void {
    this.mensaje.textContent = texto;
    this.mensaje.classList.toggle('error', esError);
  }

  limpiar(): void {
    this.campoContrasena.value = '';
    this.mostrarMensaje('', false);
  }

  mostrar(): void {
    super.mostrar();
    this.campoUsuario.focus();
  }
}
