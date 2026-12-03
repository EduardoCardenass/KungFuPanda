import { TipoAccesorio } from './enums/TipoAccesorio';

/**
 * Artículo de la tienda (diagrama de clases): una skin (cambia el color del traje)
 * o un título (texto que aparece bajo tu nombre).
 */
export class AccesorioTienda {
  constructor(
    private idAccesorio: number,
    private nombre: string,
    private precio: number,
    private tipo: TipoAccesorio,
    private descripcion: string,
    /** Para las skins: color en hexadecimal. Para los títulos: vacío. */
    private valor: string = '',
  ) {}

  obtenerId(): number {
    return this.idAccesorio;
  }

  obtenerNombre(): string {
    return this.nombre;
  }

  obtenerPrecio(): number {
    return this.precio;
  }

  obtenerTipo(): TipoAccesorio {
    return this.tipo;
  }

  obtenerDescripcion(): string {
    return this.descripcion;
  }

  obtenerValor(): string {
    return this.valor;
  }
}
