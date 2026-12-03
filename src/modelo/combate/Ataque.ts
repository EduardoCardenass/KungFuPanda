import { TipoAtaque } from '../enums/TipoAtaque';

/**
 * Datos de un ataque: daño, alcance y tiempos (arranque, golpe activo y recuperación).
 * Los tiempos están en segundos y las distancias en unidades del mundo.
 */
export class Ataque {
  constructor(
    public readonly tipo: TipoAtaque,
    public readonly nombre: string,
    public readonly danoBase: number,
    public readonly alcance: number,
    public readonly altura: number,
    public readonly arranque: number,
    public readonly activo: number,
    public readonly recuperacion: number,
    public readonly empuje: number,
  ) {}

  duracionTotal(): number {
    return this.arranque + this.activo + this.recuperacion;
  }

  estaActivo(tiempo: number): boolean {
    return tiempo >= this.arranque && tiempo < this.arranque + this.activo;
  }

  static crearPuno(): Ataque {
    return new Ataque(TipoAtaque.PUNO, 'Puño', 6, 0.95, 1.45, 0.07, 0.1, 0.14, 2.5);
  }

  static crearPatada(): Ataque {
    return new Ataque(TipoAtaque.PATADA, 'Patada', 9, 1.25, 0.95, 0.13, 0.12, 0.22, 4);
  }

  static crearEspecial(nombre: string): Ataque {
    return new Ataque(TipoAtaque.ESPECIAL, nombre, 16, 1.7, 1.25, 0.22, 0.18, 0.3, 7);
  }
}
