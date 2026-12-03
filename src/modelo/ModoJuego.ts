import { Actualizable } from './interfaces/Actualizable';
import { EstadoPartida } from './enums/EstadoPartida';
import { FaseCombate } from './enums/FaseCombate';
import { TipoEventoPartida } from './enums/TipoEventoPartida';
import { Escenario } from './Escenario';
import { PerfilJugador } from './PerfilJugador';
import { Personaje } from './Personaje';
import { EmisorEventos } from './eventos/EmisorEventos';
import { EventoPartida } from './eventos/EventoPartida';
import { Temporizador } from './combate/Temporizador';
import { ResultadoPartida } from './combate/ResultadoPartida';

/**
 * CLASE ABSTRACTA (diagrama de clases).
 * Lleva el ciclo de cada ronda: presentación → combate → fin de ronda.
 * Las subclases (ModoHistoria y ModoCombate) deciden qué pasa al terminar cada ronda.
 */
export abstract class ModoJuego implements Actualizable {
  protected estado: EstadoPartida = EstadoPartida.EN_ESPERA;
  protected escenario: Escenario;
  protected readonly perfil: PerfilJugador;
  protected readonly temporizador: Temporizador;
  protected fase: FaseCombate = FaseCombate.PRESENTACION;
  protected tiempoFase = 0;
  private peleaAnunciada = false;

  readonly eventos = new EmisorEventos<EventoPartida>();

  constructor(escenario: Escenario, perfil: PerfilJugador, duracionRonda: number) {
    this.escenario = escenario;
    this.perfil = perfil;
    this.temporizador = new Temporizador(duracionRonda);
  }

  abstract iniciarPartida(): void;

  abstract obtenerLuchadores(): [Personaje, Personaje];

  abstract obtenerResultado(): ResultadoPartida;

  /** Texto corto para el HUD, por ejemplo "Ronda 2 · 1 - 0". */
  abstract obtenerInfoRonda(): string;

  protected abstract verificarFinDePartida(): boolean;

  /** Se llama una vez cuando la ronda acaba (K.O. o tiempo). */
  protected abstract alTerminarRonda(): void;

  /** Se llama cuando termina la pausa de fin de ronda: siguiente ronda o fin. */
  protected abstract alAvanzar(): void;

  pausarJuego(): void {
    if (this.estado === EstadoPartida.EN_PROGRESO) this.estado = EstadoPartida.PAUSADA;
  }

  reanudarJuego(): void {
    if (this.estado === EstadoPartida.PAUSADA) this.estado = EstadoPartida.EN_PROGRESO;
  }

  finalizarPartida(): void {
    this.estado = EstadoPartida.FINALIZADA;
    this.eventos.emitir(new EventoPartida(TipoEventoPartida.FIN_PARTIDA));
  }

  actualizar(dt: number): void {
    if (this.estado !== EstadoPartida.EN_PROGRESO) return;
    const [a, b] = this.obtenerLuchadores();
    a.actualizar(dt);
    b.actualizar(dt);

    this.tiempoFase += dt;
    switch (this.fase) {
      case FaseCombate.PRESENTACION:
        if (!this.peleaAnunciada && this.tiempoFase >= 1.3) {
          this.peleaAnunciada = true;
          this.eventos.emitir(new EventoPartida(TipoEventoPartida.PELEA, '¡Pelea!'));
        }
        if (this.tiempoFase >= 1.7) this.cambiarFase(FaseCombate.COMBATE);
        break;
      case FaseCombate.COMBATE:
        this.temporizador.actualizar(dt);
        if (a.estaDerrotado() || b.estaDerrotado() || this.temporizador.terminado()) {
          this.cambiarFase(FaseCombate.FIN_RONDA);
          this.alTerminarRonda();
        }
        break;
      case FaseCombate.FIN_RONDA:
        if (this.tiempoFase >= 2.6) this.alAvanzar();
        break;
    }
  }

  protected comenzarRonda(titulo: string, subtitulo: string): void {
    this.temporizador.reiniciar();
    this.peleaAnunciada = false;
    this.cambiarFase(FaseCombate.PRESENTACION);
    this.eventos.emitir(new EventoPartida(TipoEventoPartida.INICIO_RONDA, titulo, subtitulo));
  }

  private cambiarFase(fase: FaseCombate): void {
    this.fase = fase;
    this.tiempoFase = 0;
  }

  permiteControl(): boolean {
    return this.estado === EstadoPartida.EN_PROGRESO && this.fase === FaseCombate.COMBATE;
  }

  obtenerSegundosRestantes(): number {
    return this.temporizador.obtenerSegundos();
  }

  obtenerEstado(): EstadoPartida {
    return this.estado;
  }

  obtenerEscenario(): Escenario {
    return this.escenario;
  }

  obtenerPerfil(): PerfilJugador {
    return this.perfil;
  }
}
