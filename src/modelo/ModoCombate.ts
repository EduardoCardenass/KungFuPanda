import { ModoJuego } from './ModoJuego';
import { EstadoPartida } from './enums/EstadoPartida';
import { TipoEventoPartida } from './enums/TipoEventoPartida';
import { Escenario } from './Escenario';
import { PerfilJugador } from './PerfilJugador';
import { PersonajeJugable } from './PersonajeJugable';
import { Personaje } from './Personaje';
import { EventoPartida } from './eventos/EventoPartida';
import { Ronda } from './combate/Ronda';
import { ResultadoPartida } from './combate/ResultadoPartida';

/** Combate local 1 contra 1 al mejor de 3 rondas (diagrama de clases). */
export class ModoCombate extends ModoJuego {
  static readonly MAXIMO_RONDAS = 5;
  static readonly PREMIO_VICTORIA = 30;

  private duracionRonda: number;
  private rondasParaGanar: number;
  private rondaActual = 0;
  private victoriasJugador1 = 0;
  private victoriasJugador2 = 0;
  private readonly rondas: Ronda[] = [];
  private monedasGanadas = 0;

  constructor(
    escenario: Escenario,
    perfil: PerfilJugador,
    private readonly luchador1: PersonajeJugable,
    private readonly luchador2: PersonajeJugable,
    duracionRonda = 60,
    rondasParaGanar = 2,
  ) {
    super(escenario, perfil, duracionRonda);
    this.duracionRonda = duracionRonda;
    this.rondasParaGanar = rondasParaGanar;
  }

  iniciarPartida(): void {
    this.estado = EstadoPartida.EN_PROGRESO;
    this.rondaActual = 0;
    this.victoriasJugador1 = 0;
    this.victoriasJugador2 = 0;
    this.iniciarRonda();
  }

  iniciarRonda(): void {
    this.rondaActual++;
    this.luchador1.reiniciar(-2.5, 1);
    this.luchador2.reiniciar(2.5, -1);
    const subtitulo = `${this.luchador1.obtenerNombre()} vs ${this.luchador2.obtenerNombre()}`;
    this.comenzarRonda(`Ronda ${this.rondaActual}`, subtitulo);
  }

  /** Gana quien dejó K.O. al otro; si se acabó el tiempo, quien tenga más vida. */
  verificarGanadorRonda(): PersonajeJugable | null {
    const l1 = this.luchador1;
    const l2 = this.luchador2;
    if (l1.estaDerrotado() && !l2.estaDerrotado()) return l2;
    if (l2.estaDerrotado() && !l1.estaDerrotado()) return l1;
    if (l1.porcentajeSalud() > l2.porcentajeSalud()) return l1;
    if (l2.porcentajeSalud() > l1.porcentajeSalud()) return l2;
    return null;
  }

  protected alTerminarRonda(): void {
    const ganador = this.verificarGanadorRonda();
    const motivo = this.luchador1.estaDerrotado() || this.luchador2.estaDerrotado() ? 'K.O.' : '¡Tiempo!';
    if (ganador === this.luchador1) this.victoriasJugador1++;
    if (ganador === this.luchador2) this.victoriasJugador2++;
    this.rondas.push(new Ronda(this.rondaActual, ganador?.obtenerNombre() ?? null, motivo));
    ganador?.celebrar();
    const subtitulo = ganador ? `${ganador.obtenerNombre()} gana la ronda` : 'Empate';
    this.eventos.emitir(new EventoPartida(TipoEventoPartida.FIN_RONDA, motivo, subtitulo));
  }

  protected alAvanzar(): void {
    if (this.verificarFinDePartida()) {
      if (this.victoriasJugador1 !== this.victoriasJugador2) {
        const ganoJugador1 = this.victoriasJugador1 > this.victoriasJugador2;
        this.perfil.registrarResultado(ganoJugador1);
        if (ganoJugador1) {
          this.monedasGanadas = ModoCombate.PREMIO_VICTORIA;
          this.perfil.agregarMonedas(this.monedasGanadas);
        }
      }
      this.finalizarPartida();
    } else {
      this.iniciarRonda();
    }
  }

  protected verificarFinDePartida(): boolean {
    return (
      this.victoriasJugador1 >= this.rondasParaGanar ||
      this.victoriasJugador2 >= this.rondasParaGanar ||
      this.rondaActual >= ModoCombate.MAXIMO_RONDAS
    );
  }

  obtenerLuchadores(): [Personaje, Personaje] {
    return [this.luchador1, this.luchador2];
  }

  obtenerInfoRonda(): string {
    return `Ronda ${this.rondaActual} · ${this.victoriasJugador1} - ${this.victoriasJugador2}`;
  }

  obtenerMarcador(): [number, number] {
    return [this.victoriasJugador1, this.victoriasJugador2];
  }

  obtenerDuracionRonda(): number {
    return this.duracionRonda;
  }

  obtenerResultado(): ResultadoPartida {
    const v1 = this.victoriasJugador1;
    const v2 = this.victoriasJugador2;
    const lineas = this.rondas.map(
      (r) => `Ronda ${r.numero}: ${r.ganador ?? 'empate'} (${r.motivo})`,
    );
    lineas.push(`Marcador final: ${v1} - ${v2}`);
    if (this.monedasGanadas > 0) lineas.push(`+${this.monedasGanadas} monedas para tu perfil`);
    if (v1 === v2) return new ResultadoPartida('Empate', false, lineas, 0);
    const ganador = v1 > v2 ? this.luchador1 : this.luchador2;
    const jugador = v1 > v2 ? 'Jugador 1' : 'Jugador 2';
    return new ResultadoPartida(`¡${ganador.obtenerNombre()} gana! (${jugador})`, v1 > v2, lineas, this.monedasGanadas);
  }
}
