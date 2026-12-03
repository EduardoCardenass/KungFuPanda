/** Cuenta regresiva de una ronda. */
export class Temporizador {
  private restante: number;

  constructor(private duracion: number) {
    this.restante = duracion;
  }

  actualizar(dt: number): void {
    this.restante = Math.max(0, this.restante - dt);
  }

  reiniciar(duracion: number = this.duracion): void {
    this.duracion = duracion;
    this.restante = duracion;
  }

  terminado(): boolean {
    return this.restante <= 0;
  }

  obtenerSegundos(): number {
    return Math.ceil(this.restante);
  }
}
