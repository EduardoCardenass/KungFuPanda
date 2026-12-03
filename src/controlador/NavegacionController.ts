import { Pantalla } from '../vista/pantallas/Pantalla';

/** Muestra una pantalla del menú a la vez. */
export class NavegacionController {
  private readonly pantallas = new Map<string, Pantalla>();
  private actual: string | null = null;

  registrar(nombre: string, pantalla: Pantalla): void {
    this.pantallas.set(nombre, pantalla);
  }

  mostrar(nombre: string): void {
    for (const [clave, pantalla] of this.pantallas) {
      if (clave !== nombre) pantalla.ocultar();
    }
    this.pantallas.get(nombre)?.mostrar();
    this.actual = nombre;
  }

  ocultarTodas(): void {
    for (const pantalla of this.pantallas.values()) pantalla.ocultar();
    this.actual = null;
  }

  obtenerActual(): string | null {
    return this.actual;
  }
}
