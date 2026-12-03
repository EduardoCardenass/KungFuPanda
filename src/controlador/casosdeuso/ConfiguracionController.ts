import { VistaConfiguracion } from '../../vista/pantallas/VistaConfiguracion';
import { NavegacionController } from '../NavegacionController';
import { EntradaController } from '../EntradaController';
import { AudioController } from '../AudioController';
import { GuardadoController } from '../GuardadoController';
import { Configuracion } from '../../modelo/datos/Configuracion';
import { MapeoControles } from '../../modelo/datos/MapeoControles';
import { AccionJugador } from '../../modelo/enums/AccionJugador';

/** CASO DE USO 2: Configurar Opciones (ajustar volumen y configurar controles). */
export class ConfiguracionController {
  private esperando: { jugador: number; accion: AccionJugador } | null = null;

  constructor(
    private readonly vista: VistaConfiguracion,
    private readonly navegacion: NavegacionController,
    private readonly configuracion: Configuracion,
    private readonly entrada: EntradaController,
    private readonly audio: AudioController,
    private readonly guardado: GuardadoController,
    private readonly alVolver: () => void,
  ) {
    vista.alCambiarVolumen = (tipo, valor) => this.ajustarVolumen(tipo, valor);
    vista.alSolicitarTecla = (jugador, accion) => this.configurarControl(jugador, accion);
    vista.alRestaurar = () => this.restaurarControles();
    vista.alVolver = () => this.guardarYVolver();
  }

  abrir(): void {
    this.esperando = null;
    this.vista.mostrarMensaje('');
    this.vista.renderizar(this.configuracion);
    this.navegacion.mostrar('configuracion');
  }

  ajustarVolumen(tipo: 'musica' | 'efectos', valor: number): void {
    if (tipo === 'musica') this.configuracion.establecerVolumenMusica(valor);
    else this.configuracion.establecerVolumenEfectos(valor);
    this.audio.aplicarConfiguracion(this.configuracion);
    if (tipo === 'efectos') this.audio.reproducir('golpe');
  }

  configurarControl(jugador: number, accion: AccionJugador): void {
    this.esperando = { jugador, accion };
    this.vista.mostrarMensaje('');
    this.vista.renderizar(this.configuracion, this.esperando);
    this.entrada.capturarSiguienteTecla((codigo) => this.alCapturarTecla(codigo));
  }

  private alCapturarTecla(codigo: string): void {
    const pendiente = this.esperando;
    this.esperando = null;
    if (!pendiente) return;
    if (codigo === 'Escape') {
      this.vista.mostrarMensaje('Cambio cancelado.');
      this.vista.renderizar(this.configuracion);
      return;
    }
    const mapeo = this.configuracion.obtenerMapeo(pendiente.jugador);
    const anterior = mapeo.obtenerCodigo(pendiente.accion);
    let mensaje = `Tecla ${MapeoControles.etiqueta(codigo)} asignada.`;
    // Si la tecla ya la usaba otra acción, se intercambian para que no haya duplicados.
    for (const jugador of [1, 2]) {
      const otro = this.configuracion.obtenerMapeo(jugador);
      const accionEnConflicto = otro.accionDe(codigo);
      if (accionEnConflicto && !(jugador === pendiente.jugador && accionEnConflicto === pendiente.accion)) {
        otro.asignar(accionEnConflicto, anterior);
        mensaje = `La tecla ya estaba en uso (J${jugador}); se intercambiaron.`;
      }
    }
    mapeo.asignar(pendiente.accion, codigo);
    this.guardado.guardarConfiguracion(this.configuracion);
    this.vista.renderizar(this.configuracion);
    this.vista.mostrarMensaje(mensaje);
  }

  restaurarControles(): void {
    this.configuracion.restaurarControles();
    this.guardado.guardarConfiguracion(this.configuracion);
    this.vista.renderizar(this.configuracion);
    this.vista.mostrarMensaje('Controles restaurados.');
  }

  private guardarYVolver(): void {
    if (this.esperando) {
      this.esperando = null;
      this.entrada.cancelarCaptura();
    }
    this.guardado.guardarConfiguracion(this.configuracion);
    this.alVolver();
  }
}
