/** Rectángulo alineado a los ejes usado para detectar golpes (x, y = esquina inferior izquierda). */
export class CajaColision {
  constructor(
    public readonly x: number,
    public readonly y: number,
    public readonly ancho: number,
    public readonly alto: number,
  ) {}

  intersecta(otra: CajaColision): boolean {
    return (
      this.x < otra.x + otra.ancho &&
      otra.x < this.x + this.ancho &&
      this.y < otra.y + otra.alto &&
      otra.y < this.y + this.alto
    );
  }
}
