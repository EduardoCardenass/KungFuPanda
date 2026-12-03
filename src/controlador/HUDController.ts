import { Observador } from '../modelo/interfaces/Observador';
import { EventoPersonaje } from '../modelo/eventos/EventoPersonaje';
import { EventoPartida } from '../modelo/eventos/EventoPartida';
import { TipoEventoPersonaje } from '../modelo/enums/TipoEventoPersonaje';
import { TipoEventoPartida } from '../modelo/enums/TipoEventoPartida';
import { NivelDificultad } from '../modelo/enums/NivelDificultad';
import { ModoJuego } from '../modelo/ModoJuego';
import { Personaje } from '../modelo/Personaje';
import { PersonajeJugable } from '../modelo/PersonajeJugable';
import { Enemigo } from '../modelo/Enemigo';
import { VistaHUD } from '../vista/pantallas/VistaHUD';
import { AudioController } from './AudioController';

/**
 * PATRÓN OBSERVER (observador).
 * Se suscribe a los eventos de los luchadores y del modo de juego, y actualiza el HUD
 * solo cuando algo cambia (vida, especial, anuncios de ronda).
 */
export class HUDController implements Observador<EventoPersonaje> {
  private modo: ModoJuego | null = null;
  private luchadores: Personaje[] = [];
  private subtitulos: [string, string] = ['', ''];
  private readonly observadorPartida: Observador<EventoPartida> = {
    notificar: (evento: EventoPartida) => this.alEventoPartida(evento),
  };

  constructor(private readonly vista: VistaHUD, private readonly audio: AudioController) {}

  vincular(modo: ModoJuego, subtitulos: [string, string]): void {
    this.desvincular();
    this.modo = modo;
    this.subtitulos = subtitulos;
    modo.eventos.suscribir(this.observadorPartida);
    this.vincularLuchadores();
    this.vista.mostrar();
  }

  private vincularLuchadores(): void {
    if (!this.modo) return;
    for (const luchador of this.luchadores) luchador.eventos.desuscribir(this);
    this.luchadores = [...this.modo.obtenerLuchadores()];
    this.luchadores.forEach((luchador) => luchador.eventos.suscribir(this));
    const [a, b] = this.luchadores;
    this.vista.configurarLuchadores(
      a.obtenerNombre(), this.subtituloDe(a, this.subtitulos[0]),
      b.obtenerNombre(), this.subtituloDe(b, this.subtitulos[1]),
    );
    this.vista.actualizarVida(1, a.porcentajeSalud());
    this.vista.actualizarVida(2, b.porcentajeSalud());
  }

  private subtituloDe(luchador: Personaje, preferido: string): string {
    if (preferido) return preferido;
    if (luchador instanceof Enemigo) {
      const nombres: Record<NivelDificultad, string> = {
        [NivelDificultad.FACIL]: 'Rival · fácil',
        [NivelDificultad.MEDIO]: 'Rival · medio',
        [NivelDificultad.DIFICIL]: 'Rival · difícil',
        [NivelDificultad.JEFE]: 'Jefe del capítulo',
      };
      return nombres[luchador.obtenerDificultad()];
    }
    return luchador instanceof PersonajeJugable ? luchador.obtenerEstilo() : '';
  }

  notificar(evento: EventoPersonaje): void {
    const lado = this.luchadores.indexOf(evento.personaje) + 1;
    if (lado === 0) return;
    switch (evento.tipo) {
      case TipoEventoPersonaje.SALUD:
        this.vista.actualizarVida(lado, evento.personaje.porcentajeSalud());
        break;
      case TipoEventoPersonaje.DERROTA:
        this.audio.reproducir('ko');
        break;
      case TipoEventoPersonaje.ESPECIAL:
        this.audio.reproducir('especial');
        break;
      default:
        break;
    }
  }

  private alEventoPartida(evento: EventoPartida): void {
    switch (evento.tipo) {
      case TipoEventoPartida.INICIO_RONDA:
        this.vincularLuchadores();
        this.vista.anunciar(evento.titulo, evento.subtitulo);
        this.audio.reproducir('gong');
        break;
      case TipoEventoPartida.PELEA:
      case TipoEventoPartida.FIN_RONDA:
        this.vista.anunciar(evento.titulo, evento.subtitulo);
        break;
      default:
        break;
    }
  }

  /** Lo que cambia continuamente (tiempo y cargas) se refresca cada frame. */
  actualizarFrame(modo: ModoJuego): void {
    this.vista.actualizarTiempo(modo.obtenerSegundosRestantes());
    this.vista.actualizarInfo(modo.obtenerInfoRonda());
    this.luchadores.forEach((luchador, i) => this.vista.actualizarChi(i + 1, luchador.obtenerCargaEspecial()));
  }

  desvincular(): void {
    this.modo?.eventos.desuscribir(this.observadorPartida);
    for (const luchador of this.luchadores) luchador.eventos.desuscribir(this);
    this.modo = null;
    this.luchadores = [];
    this.vista.ocultar();
  }
}
