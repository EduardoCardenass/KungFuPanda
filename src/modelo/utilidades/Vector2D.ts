/** Vector de dos componentes para posiciones y velocidades en el plano 2D. */
export class Vector2D {
  constructor(public x: number = 0, public y: number = 0) {}

  establecer(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  copiar(): Vector2D {
    return new Vector2D(this.x, this.y);
  }

  distanciaA(otro: Vector2D): number {
    return Math.hypot(otro.x - this.x, otro.y - this.y);
  }
}
