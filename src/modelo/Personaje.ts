import { Combatiente } from './interfaces/Combatiente';
import { Movible } from './interfaces/Movible';
import { Actualizable } from './interfaces/Actualizable';
import { Vector2D } from './utilidades/Vector2D';
import { EmisorEventos } from './eventos/EmisorEventos';
import { EventoPersonaje } from './eventos/EventoPersonaje';
import { TipoEventoPersonaje } from './enums/TipoEventoPersonaje';
import { TipoAtaque } from './enums/TipoAtaque';
import { DefinicionPersonaje } from './datos/DefinicionPersonaje';
import { Ataque } from './combate/Ataque';
import { CajaColision } from './combate/CajaColision';
import { ComandoLuchador } from './combate/ComandoLuchador';
import { EstadoPersonaje } from './estados/EstadoPersonaje';
import { EstadoQuieto } from './estados/EstadoQuieto';
import { EstadoAturdido } from './estados/EstadoAturdido';
import { EstadoDerrotado } from './estados/EstadoDerrotado';
import { EstadoVictoria } from './estados/EstadoVictoria';

/**
 * CLASE ABSTRACTA (diagrama de clases).
 * Base de todos los luchadores. Implementa las interfaces Combatiente, Movible y Actualizable.
 * Su comportamiento depende de un EstadoPersonaje (patrón State) y avisa de sus cambios
 * mediante un EmisorEventos (patrón Observer).
 */
export abstract class Personaje implements Combatiente, Movible, Actualizable {
  static readonly GRAVEDAD = 28;

  protected idPersonaje: number;
  protected nombre: string;
  protected saludBase: number;
  protected saludActual: number;
  protected fuerza: number;
  protected velocidad: number;
  protected fuerzaSalto: number;

  readonly posicion = new Vector2D(0, 0);
  readonly movimiento = new Vector2D(0, 0);
  readonly eventos = new EmisorEventos<EventoPersonaje>();

  protected readonly definicion: DefinicionPersonaje;
  private readonly ataques: Map<TipoAtaque, Ataque>;
  private estado: EstadoPersonaje;
  private direccionMirada = 1;
  private ataqueActual: Ataque | null = null;
  private ataqueConecto = false;
  private empuje = 0;

  constructor(definicion: DefinicionPersonaje, multiplicadorSalud = 1, multiplicadorFuerza = 1) {
    this.definicion = definicion;
    this.idPersonaje = definicion.id;
    this.nombre = definicion.nombre;
    const est = definicion.estadisticas;
    this.saludBase = Math.round(est.salud * multiplicadorSalud);
    this.saludActual = this.saludBase;
    this.fuerza = est.fuerza * multiplicadorFuerza;
    this.velocidad = est.velocidad;
    this.fuerzaSalto = est.salto;
    this.ataques = new Map<TipoAtaque, Ataque>([
      [TipoAtaque.PUNO, Ataque.crearPuno()],
      [TipoAtaque.PATADA, Ataque.crearPatada()],
      [TipoAtaque.ESPECIAL, Ataque.crearEspecial(definicion.nombreEspecial)],
    ]);
    this.estado = new EstadoQuieto(this);
  }

  // ---------- Métodos abstractos ----------

  abstract ejecutarAtaqueEspecial(objetivo: Combatiente): void;

  abstract puedeUsarEspecial(): boolean;

  /** 0..1: qué tan cargado está el ataque especial (para la barra del HUD). */
  abstract obtenerCargaEspecial(): number;

  // ---------- Combatiente ----------

  atacar(objetivo: Combatiente): void {
    if (!this.ataqueActual || this.ataqueConecto) return;
    this.ataqueConecto = true;
    if (this.ataqueActual.tipo === TipoAtaque.ESPECIAL) {
      this.ejecutarAtaqueEspecial(objetivo);
    } else {
      objetivo.recibirDano(this.calcularDano(this.ataqueActual));
    }
    this.alConectarGolpe();
  }

  recibirDano(cantidad: number): void {
    if (this.estaDerrotado()) return;
    const bloqueando = this.estaBloqueando();
    const real = bloqueando ? Math.max(1, Math.round(cantidad * 0.2)) : cantidad;
    this.saludActual = Math.max(0, this.saludActual - real);
    this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.SALUD, this, this.saludActual));
    this.alRecibirGolpe(real);

    if (this.saludActual <= 0) {
      this.cambiarEstado(new EstadoDerrotado(this));
      this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.DERROTA, this));
    } else if (bloqueando) {
      this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.BLOQUEO, this, real));
    } else {
      this.cambiarEstado(new EstadoAturdido(this, 0.18 + real * 0.01));
      this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.GOLPE_RECIBIDO, this, real));
    }
  }

  estaDerrotado(): boolean {
    return this.saludActual <= 0;
  }

  // ---------- Movible ----------

  mover(direccion: number): void {
    const retrocede = direccion !== 0 && Math.sign(direccion) !== this.direccionMirada;
    this.movimiento.x = direccion * this.velocidad * (retrocede ? 0.75 : 1);
  }

  saltar(): void {
    if (this.estaEnSuelo()) this.movimiento.y = this.fuerzaSalto;
  }

  // ---------- Actualizable ----------

  actualizar(dt: number): void {
    this.estado.actualizar(dt);
    this.movimiento.y -= Personaje.GRAVEDAD * dt;
    this.posicion.x += (this.movimiento.x + this.empuje) * dt;
    this.posicion.y += this.movimiento.y * dt;
    this.empuje *= Math.exp(-7 * dt);
    if (Math.abs(this.empuje) < 0.05) this.empuje = 0;
    if (this.posicion.y <= 0) {
      this.posicion.y = 0;
      if (this.movimiento.y < 0) this.movimiento.y = 0;
    }
  }

  // ---------- Control del estado (patrón State) ----------

  aplicarComando(comando: ComandoLuchador): void {
    this.estado.manejarEntrada(comando);
  }

  cambiarEstado(nuevo: EstadoPersonaje): void {
    this.estado.salir();
    this.estado = nuevo;
    nuevo.entrar();
  }

  iniciarAtaque(tipo: TipoAtaque): Ataque {
    const ataque = this.obtenerAtaque(tipo);
    this.ataqueActual = ataque;
    this.ataqueConecto = false;
    this.alIniciarAtaque(tipo);
    return ataque;
  }

  terminarAtaque(): void {
    this.ataqueActual = null;
  }

  celebrar(): void {
    if (!this.estaDerrotado()) this.cambiarEstado(new EstadoVictoria(this));
  }

  // ---------- Ganchos para las subclases ----------

  protected alIniciarAtaque(_tipo: TipoAtaque): void {}

  protected alConectarGolpe(): void {}

  protected alRecibirGolpe(_cantidad: number): void {}

  // ---------- Física y colisiones ----------

  obtenerCajaCuerpo(): CajaColision {
    const escala = this.definicion.escala;
    const ancho = 0.7 * escala;
    return new CajaColision(this.posicion.x - ancho / 2, this.posicion.y, ancho, 1.9 * escala);
  }

  obtenerCajaAtaque(): CajaColision | null {
    const ataque = this.estado.obtenerAtaqueActivo();
    if (!ataque || this.ataqueConecto) return null;
    const escala = this.definicion.escala;
    const inicio = 0.15 * escala;
    const ancho = ataque.alcance * escala;
    const x = this.direccionMirada > 0 ? this.posicion.x + inicio : this.posicion.x - inicio - ancho;
    return new CajaColision(x, this.posicion.y + ataque.altura * escala - 0.3, ancho, 0.6);
  }

  empujar(fuerza: number): void {
    this.empuje = fuerza;
  }

  mirarHacia(x: number): void {
    if (!this.estado.permiteGirar()) return;
    this.direccionMirada = x >= this.posicion.x ? 1 : -1;
  }

  reiniciar(x: number, direccion: number, restaurarSalud = true): void {
    if (restaurarSalud) this.saludActual = this.saludBase;
    this.posicion.establecer(x, 0);
    this.movimiento.establecer(0, 0);
    this.empuje = 0;
    this.direccionMirada = direccion >= 0 ? 1 : -1;
    this.ataqueActual = null;
    this.cambiarEstado(new EstadoQuieto(this));
    this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.SALUD, this, this.saludActual));
  }

  curar(cantidad: number): void {
    this.saludActual = Math.min(this.saludBase, this.saludActual + cantidad);
    this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.SALUD, this, this.saludActual));
  }

  calcularDano(ataque: Ataque): number {
    return Math.round(ataque.danoBase * this.fuerza);
  }

  // ---------- Consultas ----------

  estaEnSuelo(): boolean {
    return this.posicion.y <= 0.0001 && this.movimiento.y <= 0;
  }

  estaBloqueando(): boolean {
    return this.estado.esBloqueo();
  }

  estaAtacando(): boolean {
    return this.ataqueActual !== null;
  }

  obtenerAtaque(tipo: TipoAtaque): Ataque {
    return this.ataques.get(tipo)!;
  }

  obtenerAtaqueActual(): Ataque | null {
    return this.ataqueActual;
  }

  obtenerEstado(): EstadoPersonaje {
    return this.estado;
  }

  obtenerDireccion(): number {
    return this.direccionMirada;
  }

  obtenerId(): number {
    return this.idPersonaje;
  }

  obtenerNombre(): string {
    return this.nombre;
  }

  obtenerSaludActual(): number {
    return this.saludActual;
  }

  obtenerSaludBase(): number {
    return this.saludBase;
  }

  porcentajeSalud(): number {
    return this.saludActual / this.saludBase;
  }

  obtenerFuerza(): number {
    return this.fuerza;
  }

  obtenerDefinicion(): DefinicionPersonaje {
    return this.definicion;
  }
}
