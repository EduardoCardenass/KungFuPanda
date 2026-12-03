import { ModoJuego } from './ModoJuego';
import { EstadoPartida } from './enums/EstadoPartida';
import { NivelDificultad } from './enums/NivelDificultad';
import { TipoEventoPartida } from './enums/TipoEventoPartida';
import { PerfilJugador } from './PerfilJugador';
import { PersonajeJugable } from './PersonajeJugable';
import { Personaje } from './Personaje';
import { Enemigo } from './Enemigo';
import { EventoPartida } from './eventos/EventoPartida';
import { Capitulo } from './datos/Capitulo';
import { ResultadoPartida } from './combate/ResultadoPartida';
import { CatalogoCapitulos } from './catalogos/CatalogoCapitulos';
import { CatalogoEscenarios } from './catalogos/CatalogoEscenarios';
import { FabricaPersonajes } from './fabricas/FabricaPersonajes';

/**
 * Modo historia (diagrama de clases): Po enfrenta a los enemigos del capítulo uno tras otro
 * y al final al jefe. Si pierde una pelea, pierde el capítulo.
 */
export class ModoHistoria extends ModoJuego {
  private capituloActual: number;
  private capitulo: Capitulo;
  private enemigos: Enemigo[] = [];
  private indiceEnemigo = 0;
  private enemigoActual: Enemigo;
  private fuePerdido = false;
  private monedasGanadas = 0;

  constructor(
    perfil: PerfilJugador,
    numeroCapitulo: number,
    private readonly dificultad: NivelDificultad,
    private readonly protagonista: PersonajeJugable,
  ) {
    const capitulo = CatalogoCapitulos.obtener(numeroCapitulo);
    super(CatalogoEscenarios.obtener(capitulo.idEscenario), perfil, 90);
    this.capituloActual = numeroCapitulo;
    this.capitulo = capitulo;
    this.cargarCapitulo(numeroCapitulo);
    this.enemigoActual = this.enemigos[0];
  }

  cargarCapitulo(numero: number): void {
    this.capituloActual = numero;
    this.capitulo = CatalogoCapitulos.obtener(numero);
    this.escenario = CatalogoEscenarios.obtener(this.capitulo.idEscenario);
    this.enemigos = [
      ...this.capitulo.idsEnemigos.map((id) => FabricaPersonajes.crearEnemigo(id, this.dificultad)),
      FabricaPersonajes.crearJefe(this.capitulo.idJefe, this.dificultad),
    ];
    this.indiceEnemigo = 0;
    this.enemigoActual = this.enemigos[0];
  }

  iniciarPartida(): void {
    this.estado = EstadoPartida.EN_PROGRESO;
    this.fuePerdido = false;
    this.monedasGanadas = 0;
    this.protagonista.reiniciar(-2.5, 1);
    this.enemigoActual.reiniciar(2.5, -1);
    this.comenzarRonda(`Capítulo ${this.capituloActual}`, `Primer rival: ${this.enemigoActual.obtenerNombre()}`);
  }

  siguienteEnemigo(): Enemigo | null {
    this.indiceEnemigo++;
    return this.enemigos[this.indiceEnemigo] ?? null;
  }

  protected alTerminarRonda(): void {
    const po = this.protagonista;
    const rival = this.enemigoActual;
    const gano = !po.estaDerrotado() && (rival.estaDerrotado() || po.porcentajeSalud() > rival.porcentajeSalud());
    const motivo = po.estaDerrotado() || rival.estaDerrotado() ? 'K.O.' : '¡Tiempo!';
    if (gano) {
      this.monedasGanadas += rival.obtenerRecompensa();
      po.celebrar();
      this.eventos.emitir(new EventoPartida(TipoEventoPartida.FIN_RONDA, motivo,
        `${po.obtenerNombre()} vence a ${rival.obtenerNombre()}`));
    } else {
      this.fuePerdido = true;
      rival.celebrar();
      this.eventos.emitir(new EventoPartida(TipoEventoPartida.FIN_RONDA, motivo,
        `${rival.obtenerNombre()} te ha vencido`));
    }
  }

  protected alAvanzar(): void {
    if (this.verificarFinDePartida()) {
      this.perfil.agregarMonedas(this.monedasGanadas);
      if (!this.fuePerdido) {
        this.perfil.agregarMonedas(this.capitulo.recompensa);
        this.perfil.registrarResultado(true);
        this.guardarProgreso();
      } else {
        this.perfil.registrarResultado(false);
      }
      this.finalizarPartida();
      return;
    }
    const siguiente = this.siguienteEnemigo();
    if (!siguiente) return;
    this.enemigoActual = siguiente;
    // Po recupera algo de vida entre peleas.
    this.protagonista.curar(Math.round(this.protagonista.obtenerSaludBase() * 0.35));
    this.protagonista.reiniciar(-2.5, 1, false);
    siguiente.reiniciar(2.5, -1);
    const esJefe = this.indiceEnemigo === this.enemigos.length - 1;
    this.comenzarRonda(
      esJefe ? '¡Jefe final!' : `Rival ${this.indiceEnemigo + 1} de ${this.enemigos.length}`,
      siguiente.obtenerNombre(),
    );
  }

  protected verificarFinDePartida(): boolean {
    return this.fuePerdido || this.indiceEnemigo >= this.enemigos.length - 1;
  }

  /** Desbloquea el siguiente capítulo en el perfil. */
  guardarProgreso(): void {
    this.perfil.desbloquearCapitulo(Math.min(this.capituloActual + 1, CatalogoCapitulos.total()));
  }

  obtenerLuchadores(): [Personaje, Personaje] {
    return [this.protagonista, this.enemigoActual];
  }

  obtenerInfoRonda(): string {
    return `Capítulo ${this.capituloActual} · Rival ${this.indiceEnemigo + 1}/${this.enemigos.length}`;
  }

  obtenerCapituloActual(): number {
    return this.capituloActual;
  }

  obtenerDificultad(): NivelDificultad {
    return this.dificultad;
  }

  obtenerResultado(): ResultadoPartida {
    const lineas = [`Capítulo ${this.capituloActual}: ${this.capitulo.titulo}`];
    if (this.fuePerdido) {
      lineas.push(`Caíste ante ${this.enemigoActual.obtenerNombre()}.`);
      lineas.push(`Monedas ganadas: ${this.monedasGanadas}`);
      return new ResultadoPartida('Derrota', false, lineas, this.monedasGanadas);
    }
    const total = this.monedasGanadas + this.capitulo.recompensa;
    lineas.push(`Derrotaste a ${this.enemigos.length} rivales.`);
    lineas.push(`Monedas: ${this.monedasGanadas} + ${this.capitulo.recompensa} de bonificación = ${total}`);
    if (this.capituloActual < CatalogoCapitulos.total()) {
      lineas.push(`¡Capítulo ${this.capituloActual + 1} desbloqueado!`);
    } else {
      lineas.push('¡Completaste la historia!');
    }
    return new ResultadoPartida('¡Capítulo completado!', true, lineas, total);
  }
}
