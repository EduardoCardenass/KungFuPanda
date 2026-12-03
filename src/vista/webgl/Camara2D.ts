/** Cámara ortográfica 2D: define qué parte del mundo se ve en pantalla. */
export class Camara2D {
  centroX = 0;
  centroY = 2.5;
  mitadAlto = 3.4;
  aspecto = 16 / 9;
  desplazamientoX = 0;
  desplazamientoY = 0;

  mitadAncho(): number {
    return this.mitadAlto * this.aspecto;
  }

  /** Valores para el uniform u_camara del shader: centro (con temblor) y medio tamaño visible. */
  valoresUniforme(): [number, number, number, number] {
    return [this.centroX + this.desplazamientoX, this.centroY + this.desplazamientoY, this.mitadAncho(), this.mitadAlto];
  }
}
