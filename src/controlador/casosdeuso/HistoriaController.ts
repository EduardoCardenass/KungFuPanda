import { VistaHistoria } from '../../vista/pantallas/VistaHistoria';
import { VistaResultado } from '../../vista/pantallas/VistaResultado';
import { NavegacionController } from '../NavegacionController';
import { PeleaController } from '../PeleaController';
import { GuardadoController } from '../GuardadoController';
import { JuegoController } from '../JuegoController';
import { ModoHistoria } from '../../modelo/ModoHistoria';
import { NivelDificultad } from '../../modelo/enums/NivelDificultad';
import { ResultadoPartida } from '../../modelo/combate/ResultadoPartida';
import { CatalogoCapitulos } from '../../modelo/catalogos/CatalogoCapitulos';
import { CatalogoPersonajes } from '../../modelo/catalogos/CatalogoPersonajes';
import { FabricaPersonajes } from '../../modelo/fabricas/FabricaPersonajes';

/** CASO DE USO 4: Jugar Modo Historia como Po (seleccionar capítulo y enfrentar enemigos). */
export class HistoriaController {
  private dificultad = NivelDificultad.MEDIO;

  constructor(
    private readonly vista: VistaHistoria,
    private readonly vistaResultado: VistaResultado,
    private readonly navegacion: NavegacionController,
    private readonly pelea: PeleaController,
    private readonly guardado: GuardadoController,
    private readonly alVolver: () => void,
  ) {
    vista.alElegirCapitulo = (numero) => this.iniciarCapitulo(numero);
    vista.alCambiarDificultad = (dificultad) => {
      this.dificultad = dificultad;
      this.renderizar();
    };
    vista.alVolver = () => this.alVolver();
  }

  abrir(): void {
    this.renderizar();
    this.navegacion.mostrar('historia');
  }

  private renderizar(): void {
    const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
    if (!usuario) return;
    this.vista.renderizar(CatalogoCapitulos.obtenerTodos(), usuario.obtenerPerfil().obtenerCapituloMaximo(), this.dificultad);
  }

  iniciarCapitulo(numero: number): void {
    const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
    if (!usuario) return;
    const perfil = usuario.obtenerPerfil();
    if (numero > perfil.obtenerCapituloMaximo()) return;

    const po = FabricaPersonajes.crearJugable(CatalogoPersonajes.ID_PROTAGONISTA);
    po.aplicarSkin(perfil.obtenerSkinEquipada()?.obtenerValor() ?? null);
    const modo = new ModoHistoria(perfil, numero, this.dificultad, po);
    const titulo = perfil.obtenerTituloEquipado();

    this.navegacion.ocultarTodas();
    this.pelea.comenzar(modo, {
      jugador2Humano: false,
      estrategiaJugador2: null,
      subtitulos: [titulo ? `«${titulo.obtenerNombre()}»` : '', ''],
      alTerminar: (resultado) => this.alTerminar(resultado, numero),
      alAbandonar: () => this.abrir(),
    });
  }

  private alTerminar(resultado: ResultadoPartida, numero: number): void {
    const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
    if (usuario) this.guardado.guardarUsuario(usuario);
    this.vistaResultado.mostrarResultado(resultado, () => this.abrir(), () => this.iniciarCapitulo(numero));
    this.navegacion.mostrar('resultado');
  }
}
