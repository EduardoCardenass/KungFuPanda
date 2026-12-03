import { AccionJugador } from '../enums/AccionJugador';

/** Qué tecla (KeyboardEvent.code) corresponde a cada acción de un jugador. */
export class MapeoControles {
  private readonly teclas = new Map<AccionJugador, string>();

  constructor(asignaciones: Record<AccionJugador, string>) {
    for (const accion of Object.values(AccionJugador)) {
      this.teclas.set(accion, asignaciones[accion]);
    }
  }

  static porDefectoJugador1(): MapeoControles {
    return new MapeoControles({
      [AccionJugador.IZQUIERDA]: 'KeyA',
      [AccionJugador.DERECHA]: 'KeyD',
      [AccionJugador.SALTAR]: 'KeyW',
      [AccionJugador.BLOQUEAR]: 'KeyS',
      [AccionJugador.PUNO]: 'KeyF',
      [AccionJugador.PATADA]: 'KeyG',
      [AccionJugador.ESPECIAL]: 'KeyH',
    });
  }

  static porDefectoJugador2(): MapeoControles {
    return new MapeoControles({
      [AccionJugador.IZQUIERDA]: 'ArrowLeft',
      [AccionJugador.DERECHA]: 'ArrowRight',
      [AccionJugador.SALTAR]: 'ArrowUp',
      [AccionJugador.BLOQUEAR]: 'ArrowDown',
      [AccionJugador.PUNO]: 'KeyK',
      [AccionJugador.PATADA]: 'KeyL',
      [AccionJugador.ESPECIAL]: 'KeyO',
    });
  }

  static desdeJSON(datos: unknown, porDefecto: MapeoControles): MapeoControles {
    const mapeo = porDefecto.clonar();
    if (datos && typeof datos === 'object') {
      for (const accion of Object.values(AccionJugador)) {
        const valor = (datos as Record<string, unknown>)[accion];
        if (typeof valor === 'string' && valor.length > 0) {
          mapeo.asignar(accion, valor);
        }
      }
    }
    return mapeo;
  }

  /** Texto amigable para mostrar una tecla en pantalla. */
  static etiqueta(codigo: string): string {
    const especiales: Record<string, string> = {
      ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
      Space: 'Espacio', Enter: 'Enter', ShiftLeft: 'Shift Izq', ShiftRight: 'Shift Der',
      ControlLeft: 'Ctrl Izq', ControlRight: 'Ctrl Der', Semicolon: 'Ñ', Comma: ',', Period: '.',
    };
    if (especiales[codigo]) return especiales[codigo];
    if (codigo.startsWith('Key')) return codigo.slice(3);
    if (codigo.startsWith('Digit')) return codigo.slice(5);
    if (codigo.startsWith('Numpad')) return 'Num ' + codigo.slice(6);
    return codigo;
  }

  asignar(accion: AccionJugador, codigo: string): void {
    this.teclas.set(accion, codigo);
  }

  obtenerCodigo(accion: AccionJugador): string {
    return this.teclas.get(accion) ?? '';
  }

  accionDe(codigo: string): AccionJugador | undefined {
    for (const [accion, tecla] of this.teclas) {
      if (tecla === codigo) return accion;
    }
    return undefined;
  }

  clonar(): MapeoControles {
    return new MapeoControles(this.toJSON());
  }

  toJSON(): Record<AccionJugador, string> {
    const salida = {} as Record<AccionJugador, string>;
    for (const accion of Object.values(AccionJugador)) {
      salida[accion] = this.obtenerCodigo(accion);
    }
    return salida;
  }
}
