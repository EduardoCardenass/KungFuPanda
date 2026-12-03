import { Camara2D } from '../vista/webgl/Camara2D';
import { Personaje } from '../modelo/Personaje';

/** Mueve la cámara 2D: sigue a los dos luchadores, tiembla con los golpes y se desliza en los menús. */
export class CamaraController {
  private readonly camara = new Camara2D();
  private temblor = 0;
  private tiempoMenu = 0;

  obtenerCamara(): Camara2D {
    return this.camara;
  }

  seguir(a: Personaje, b: Personaje, limite: number, dt: number): void {
    const maximo = Math.max(0, limite + 0.9 - this.camara.mitadAncho());
    const objetivo = Math.max(-maximo, Math.min(maximo, (a.posicion.x + b.posicion.x) / 2));
    this.camara.centroX += (objetivo - this.camara.centroX) * Math.min(1, dt * 5);
    this.aplicarTemblor(dt);
  }

  temblar(intensidad: number): void {
    this.temblor = Math.max(this.temblor, intensidad);
  }

  private aplicarTemblor(dt: number): void {
    if (this.temblor > 0) {
      this.camara.desplazamientoX = (Math.random() - 0.5) * this.temblor;
      this.camara.desplazamientoY = (Math.random() - 0.5) * this.temblor;
      this.temblor = Math.max(0, this.temblor - dt * 1.5);
    } else {
      this.camara.desplazamientoX = 0;
      this.camara.desplazamientoY = 0;
    }
  }

  derivaMenu(dt: number): void {
    this.tiempoMenu += dt;
    this.camara.centroX = Math.sin(this.tiempoMenu * 0.08) * 4;
    this.camara.desplazamientoX = 0;
    this.camara.desplazamientoY = 0;
  }

  reiniciar(): void {
    this.camara.centroX = 0;
    this.temblor = 0;
  }
}
