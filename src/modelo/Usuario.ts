import { PerfilJugador } from './PerfilJugador';

/**
 * Cuenta de un jugador (diagrama de clases). Posee un PerfilJugador (composición).
 * La contraseña nunca se guarda en texto plano, solo su hash.
 * (Es un hash simple para un proyecto académico, no apto para producción.)
 */
export class Usuario {
  private perfil: PerfilJugador;

  constructor(
    private idUsuario: number,
    private username: string,
    private contrasenaHash: string,
    perfil?: PerfilJugador,
  ) {
    this.perfil = perfil ?? new PerfilJugador();
  }

  static crear(username: string, contrasena: string): Usuario {
    return new Usuario(Date.now(), username, Usuario.hashear(username.toLowerCase() + ':' + contrasena));
  }

  static desdeJSON(datos: Record<string, unknown>): Usuario | null {
    if (typeof datos.username !== 'string' || typeof datos.contrasenaHash !== 'string') return null;
    return new Usuario(
      Number(datos.idUsuario) || Date.now(),
      datos.username,
      datos.contrasenaHash,
      PerfilJugador.desdeJSON(datos.perfil),
    );
  }

  /** Hash FNV-1a de 64 bits (dos pasadas de 32) en hexadecimal. */
  static hashear(texto: string): string {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < texto.length; i++) {
      const c = texto.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  validarContrasena(contrasena: string): boolean {
    return Usuario.hashear(this.username.toLowerCase() + ':' + contrasena) === this.contrasenaHash;
  }

  obtenerId(): number {
    return this.idUsuario;
  }

  obtenerUsername(): string {
    return this.username;
  }

  obtenerPerfil(): PerfilJugador {
    return this.perfil;
  }

  toJSON(): object {
    return {
      idUsuario: this.idUsuario,
      username: this.username,
      contrasenaHash: this.contrasenaHash,
      perfil: this.perfil.toJSON(),
    };
  }
}
