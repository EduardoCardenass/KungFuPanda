import { ModoJuego } from '../modelo/ModoJuego';
import { EstadoPartida } from '../modelo/enums/EstadoPartida';
import { AccionJugador } from '../modelo/enums/AccionJugador';
import { TipoImpacto } from '../modelo/enums/TipoImpacto';
import { TipoAtaque } from '../modelo/enums/TipoAtaque';
import { ComandoLuchador } from '../modelo/combate/ComandoLuchador';
import { Impacto } from '../modelo/combate/Impacto';
import { ResultadoPartida } from '../modelo/combate/ResultadoPartida';
import { Configuracion } from '../modelo/datos/Configuracion';
import { MapeoControles } from '../modelo/datos/MapeoControles';
import { EstrategiaIA } from '../modelo/ia/EstrategiaIA';
import { VistaPelea } from '../vista/webgl/VistaPelea';
import { VistaHUD } from '../vista/pantallas/VistaHUD';
import { VistaPausa } from '../vista/pantallas/VistaPausa';
import { EntradaController } from './EntradaController';
import { IAController } from './IAController';
import { ColisionController } from './ColisionController';
import { CamaraController } from './CamaraController';
import { HUDController } from './HUDController';
import { AudioController } from './AudioController';

/** Datos que necesita una pelea para empezar. */
export type OpcionesPelea = {
  jugador2Humano: boolean;
  estrategiaJugador2: EstrategiaIA | null;
  subtitulos: [string, string];
  alTerminar: (resultado: ResultadoPartida) => void;
  alAbandonar: () => void;
};

/**
 * Bucle de la pelea, común al modo historia y al combate local:
 * entrada → IA → modelo → colisiones → efectos → cámara → HUD → dibujo.
 */
export class PeleaController {
  private modo: ModoJuego | null = null;
  private opciones: OpcionesPelea | null = null;
  private pausado = false;
  private tiempo = 0;
  private tiempoFinalizada = 0;

  constructor(
    private readonly entrada: EntradaController,
    private readonly ia: IAController,
    private readonly colision: ColisionController,
    private readonly camara: CamaraController,
    private readonly hud: HUDController,
    private readonly vistaHUD: VistaHUD,
    private readonly vistaPelea: VistaPelea,
    private readonly vistaPausa: VistaPausa,
    private readonly audio: AudioController,
    private readonly configuracion: Configuracion,
  ) {
    vistaPausa.alReanudar = () => this.reanudar();
    vistaPausa.alAbandonar = () => this.abandonar();
  }

  comenzar(modo: ModoJuego, opciones: OpcionesPelea): void {
    this.modo = modo;
    this.opciones = opciones;
    this.pausado = false;
    this.tiempoFinalizada = 0;
    this.camara.reiniciar();
    this.vistaPelea.efectos.limpiar();
    this.hud.vincular(modo, opciones.subtitulos);
    const ayuda = [this.textoControles(1)];
    if (opciones.jugador2Humano) ayuda.push(this.textoControles(2));
    this.vistaHUD.mostrarAyuda(ayuda.join('   |   ') + '   |   Esc: pausa');
    modo.iniciarPartida();
    this.audio.establecerModoPelea(true);
  }

  estaActiva(): boolean {
    return this.modo !== null;
  }

  actualizar(dt: number): void {
    if (!this.modo) return;
    this.tiempo += dt;
    if (this.entrada.fuePulsada('Escape') || this.entrada.fuePulsada('KeyP')) {
      if (this.pausado) this.reanudar();
      else this.pausar();
    }
    const modo = this.modo;
    if (!this.pausado) this.simular(modo, dt);
    if (this.modo) this.vistaPelea.dibujarPelea(modo, this.camara.obtenerCamara(), this.tiempo);
  }

  private simular(modo: ModoJuego, dt: number): void {
    const opciones = this.opciones!;
    const [a, b] = modo.obtenerLuchadores();

    if (modo.permiteControl()) {
      a.aplicarComando(this.entrada.comandoJugador(1));
      b.aplicarComando(opciones.jugador2Humano
        ? this.entrada.comandoJugador(2)
        : this.ia.decidir(b, a, dt, opciones.estrategiaJugador2));
    } else {
      const vacio = new ComandoLuchador();
      a.aplicarComando(vacio);
      b.aplicarComando(vacio);
    }
    if (!a.estaDerrotado() && !b.estaDerrotado()) {
      a.mirarHacia(b.posicion.x);
      b.mirarHacia(a.posicion.x);
    }

    modo.actualizar(dt);
    const limite = modo.obtenerEscenario().obtenerLimite();
    for (const impacto of this.colision.resolver(a, b, limite)) this.alImpacto(impacto);
    this.vistaPelea.efectos.actualizar(dt);
    this.camara.seguir(a, b, limite, dt);
    this.hud.actualizarFrame(modo);

    if (modo.obtenerEstado() === EstadoPartida.FINALIZADA) {
      this.tiempoFinalizada += dt;
      if (this.tiempoFinalizada > 0.4) this.terminar();
    }
  }

  private alImpacto(impacto: Impacto): void {
    this.vistaPelea.efectos.generarImpacto(impacto);
    if (impacto.tipo === TipoImpacto.BLOQUEO) {
      this.audio.reproducir('bloqueo');
      this.camara.temblar(0.04);
      return;
    }
    this.audio.reproducir('golpe');
    if (impacto.tipo === TipoImpacto.KO) this.camara.temblar(0.4);
    else this.camara.temblar(impacto.tipoAtaque === TipoAtaque.ESPECIAL ? 0.3 : 0.1);
  }

  private pausar(): void {
    if (!this.modo || this.modo.obtenerEstado() !== EstadoPartida.EN_PROGRESO) return;
    this.modo.pausarJuego();
    this.pausado = true;
    const lineas = [this.textoControles(1)];
    if (this.opciones?.jugador2Humano) lineas.push(this.textoControles(2));
    this.vistaPausa.mostrarControles(lineas);
    this.vistaPausa.mostrar();
  }

  private reanudar(): void {
    this.modo?.reanudarJuego();
    this.pausado = false;
    this.vistaPausa.ocultar();
  }

  private abandonar(): void {
    const opciones = this.opciones;
    this.limpiar();
    opciones?.alAbandonar();
  }

  private terminar(): void {
    const resultado = this.modo!.obtenerResultado();
    const opciones = this.opciones;
    this.limpiar();
    opciones?.alTerminar(resultado);
  }

  private limpiar(): void {
    this.hud.desvincular();
    this.vistaPausa.ocultar();
    this.modo = null;
    this.opciones = null;
    this.pausado = false;
    this.audio.establecerModoPelea(false);
  }

  private textoControles(jugador: number): string {
    const m = this.configuracion.obtenerMapeo(jugador);
    const t = (accion: AccionJugador) => MapeoControles.etiqueta(m.obtenerCodigo(accion));
    return `J${jugador}: ${t(AccionJugador.IZQUIERDA)}/${t(AccionJugador.DERECHA)} mover · ` +
      `${t(AccionJugador.SALTAR)} saltar · ${t(AccionJugador.BLOQUEAR)} bloquear · ` +
      `${t(AccionJugador.PUNO)} puño · ${t(AccionJugador.PATADA)} patada · ${t(AccionJugador.ESPECIAL)} especial`;
  }
}
