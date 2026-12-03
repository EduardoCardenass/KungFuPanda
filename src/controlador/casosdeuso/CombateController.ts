import { VistaResultado } from '../../vista/pantallas/VistaResultado';
import { NavegacionController } from '../NavegacionController';
import { PeleaController } from '../PeleaController';
import { GuardadoController } from '../GuardadoController';
import { SeleccionPersonajeController } from '../SeleccionPersonajeController';
import { JuegoController } from '../JuegoController';
import { ModoCombate } from '../../modelo/ModoCombate';
import { SeleccionCombate } from '../../modelo/datos/SeleccionCombate';
import { ResultadoPartida } from '../../modelo/combate/ResultadoPartida';
import { CatalogoEscenarios } from '../../modelo/catalogos/CatalogoEscenarios';
import { FabricaPersonajes } from '../../modelo/fabricas/FabricaPersonajes';

/** CASO DE USO 5: Jugar Combate Local de 2 jugadores (elegir personaje y escenario). */
export class CombateController {
  private static readonly COLOR_ESPEJO = '#5b5f97';

  constructor(
    private readonly seleccion: SeleccionPersonajeController,
    private readonly vistaResultado: VistaResultado,
    private readonly navegacion: NavegacionController,
    private readonly pelea: PeleaController,
    private readonly guardado: GuardadoController,
    private readonly alVolver: () => void,
  ) {}

  abrir(): void {
    this.seleccion.abrir((s) => this.iniciarCombate(s), () => this.alVolver());
  }

  iniciarCombate(seleccion: SeleccionCombate): void {
    const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
    if (!usuario || seleccion.idJugador1 === null || seleccion.idJugador2 === null) return;
    const perfil = usuario.obtenerPerfil();

    const luchador1 = FabricaPersonajes.crearJugable(seleccion.idJugador1);
    luchador1.aplicarSkin(perfil.obtenerSkinEquipada()?.obtenerValor() ?? null);
    const luchador2 = FabricaPersonajes.crearJugable(seleccion.idJugador2);
    if (seleccion.idJugador1 === seleccion.idJugador2) luchador2.aplicarSkin(CombateController.COLOR_ESPEJO);

    const modo = new ModoCombate(CatalogoEscenarios.obtener(seleccion.idEscenario), perfil, luchador1, luchador2);
    const titulo = perfil.obtenerTituloEquipado();
    const cpu = seleccion.dificultadCpu;
    const nombresCpu: Record<string, string> = { FACIL: 'CPU · fácil', MEDIO: 'CPU · medio', DIFICIL: 'CPU · difícil' };

    this.navegacion.ocultarTodas();
    this.pelea.comenzar(modo, {
      jugador2Humano: cpu === null,
      estrategiaJugador2: cpu ? FabricaPersonajes.crearEstrategia(cpu) : null,
      subtitulos: [titulo ? `«${titulo.obtenerNombre()}»` : '', cpu ? nombresCpu[cpu] : ''],
      alTerminar: (resultado) => this.alTerminar(resultado, seleccion),
      alAbandonar: () => this.abrir(),
    });
  }

  private alTerminar(resultado: ResultadoPartida, seleccion: SeleccionCombate): void {
    const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
    if (usuario) this.guardado.guardarUsuario(usuario);
    this.vistaResultado.mostrarResultado(resultado, () => this.alVolver(), () => this.iniciarCombate(seleccion));
    this.navegacion.mostrar('resultado');
  }
}
