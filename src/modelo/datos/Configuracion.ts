import { MapeoControles } from './MapeoControles';

/** Opciones del juego: volumen y controles de los dos jugadores. */
export class Configuracion {
  private volumenMusica = 0.4;
  private volumenEfectos = 0.8;
  private mapeoJugador1 = MapeoControles.porDefectoJugador1();
  private mapeoJugador2 = MapeoControles.porDefectoJugador2();

  static desdeJSON(datos: unknown): Configuracion {
    const config = new Configuracion();
    if (datos && typeof datos === 'object') {
      const d = datos as Record<string, unknown>;
      if (typeof d.volumenMusica === 'number') config.establecerVolumenMusica(d.volumenMusica);
      if (typeof d.volumenEfectos === 'number') config.establecerVolumenEfectos(d.volumenEfectos);
      config.mapeoJugador1 = MapeoControles.desdeJSON(d.jugador1, MapeoControles.porDefectoJugador1());
      config.mapeoJugador2 = MapeoControles.desdeJSON(d.jugador2, MapeoControles.porDefectoJugador2());
    }
    return config;
  }

  obtenerVolumenMusica(): number {
    return this.volumenMusica;
  }

  obtenerVolumenEfectos(): number {
    return this.volumenEfectos;
  }

  establecerVolumenMusica(valor: number): void {
    this.volumenMusica = Math.min(1, Math.max(0, valor));
  }

  establecerVolumenEfectos(valor: number): void {
    this.volumenEfectos = Math.min(1, Math.max(0, valor));
  }

  obtenerMapeo(jugador: number): MapeoControles {
    return jugador === 1 ? this.mapeoJugador1 : this.mapeoJugador2;
  }

  restaurarControles(): void {
    this.mapeoJugador1 = MapeoControles.porDefectoJugador1();
    this.mapeoJugador2 = MapeoControles.porDefectoJugador2();
  }

  toJSON(): object {
    return {
      volumenMusica: this.volumenMusica,
      volumenEfectos: this.volumenEfectos,
      jugador1: this.mapeoJugador1.toJSON(),
      jugador2: this.mapeoJugador2.toJSON(),
    };
  }
}
