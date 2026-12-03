import { Usuario } from '../modelo/Usuario';
import { Configuracion } from '../modelo/datos/Configuracion';

/**
 * PATRÓN SINGLETON.
 * Única puerta de acceso al almacenamiento (localStorage) de cuentas y configuración.
 * Si el navegador bloquea localStorage, guarda en memoria mientras la página esté abierta.
 */
export class GuardadoController {
  private static instancia: GuardadoController | null = null;
  private static readonly CLAVE_USUARIOS = 'kfp_usuarios';
  private static readonly CLAVE_CONFIGURACION = 'kfp_configuracion';

  private readonly memoria = new Map<string, string>();

  private constructor() {}

  static obtenerInstancia(): GuardadoController {
    if (!GuardadoController.instancia) GuardadoController.instancia = new GuardadoController();
    return GuardadoController.instancia;
  }

  private leer(clave: string): string | null {
    try {
      const valor = window.localStorage.getItem(clave);
      if (valor !== null) return valor;
    } catch {
      // localStorage no disponible: se usa la memoria
    }
    return this.memoria.get(clave) ?? null;
  }

  private escribir(clave: string, valor: string): void {
    this.memoria.set(clave, valor);
    try {
      window.localStorage.setItem(clave, valor);
    } catch {
      // localStorage no disponible: queda solo en memoria
    }
  }

  private leerUsuariosCrudos(): Record<string, unknown>[] {
    try {
      const datos = JSON.parse(this.leer(GuardadoController.CLAVE_USUARIOS) ?? '[]');
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  buscarUsuario(username: string): Usuario | null {
    const buscado = username.toLowerCase();
    const crudo = this.leerUsuariosCrudos().find(
      (u) => typeof u.username === 'string' && u.username.toLowerCase() === buscado,
    );
    return crudo ? Usuario.desdeJSON(crudo) : null;
  }

  guardarUsuario(usuario: Usuario): void {
    const lista = this.leerUsuariosCrudos().filter((u) => Number(u.idUsuario) !== usuario.obtenerId());
    lista.push(usuario.toJSON() as Record<string, unknown>);
    this.escribir(GuardadoController.CLAVE_USUARIOS, JSON.stringify(lista));
  }

  cargarConfiguracion(): Configuracion {
    try {
      return Configuracion.desdeJSON(JSON.parse(this.leer(GuardadoController.CLAVE_CONFIGURACION) ?? 'null'));
    } catch {
      return new Configuracion();
    }
  }

  guardarConfiguracion(configuracion: Configuracion): void {
    this.escribir(GuardadoController.CLAVE_CONFIGURACION, JSON.stringify(configuracion.toJSON()));
  }
}
