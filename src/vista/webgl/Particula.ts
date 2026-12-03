import { ColorRGBA } from './ConversorColor';

/** Chispa de un efecto visual (golpes, bloqueos y K.O.). */
export class Particula {
  vida: number;

  constructor(
    public x: number,
    public y: number,
    public vx: number,
    public vy: number,
    public readonly vidaMaxima: number,
    public readonly radio: number,
    public readonly color: ColorRGBA,
  ) {
    this.vida = vidaMaxima;
  }

  actualizar(dt: number): void {
    this.vida -= dt;
    this.vy -= 6 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= Math.exp(-3 * dt);
  }

  estaViva(): boolean {
    return this.vida > 0;
  }
}
