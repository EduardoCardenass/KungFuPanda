/** Atributos base de combate de un luchador. */
export class EstadisticasPersonaje {
  constructor(
    public readonly salud: number,
    public readonly fuerza: number,
    public readonly velocidad: number,
    public readonly salto: number,
  ) {}
}
