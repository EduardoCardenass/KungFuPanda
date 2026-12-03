import { Usuario } from '../modelo/Usuario';
import { Escenario } from '../modelo/Escenario';
import { Configuracion } from '../modelo/datos/Configuracion';
import { CatalogoEscenarios } from '../modelo/catalogos/CatalogoEscenarios';
import { RenderizadorWebGL } from '../vista/webgl/RenderizadorWebGL';
import { VistaPelea } from '../vista/webgl/VistaPelea';
import { VistaLogin } from '../vista/pantallas/VistaLogin';
import { VistaMenuPrincipal } from '../vista/pantallas/VistaMenuPrincipal';
import { VistaHistoria } from '../vista/pantallas/VistaHistoria';
import { VistaSeleccionPersonaje } from '../vista/pantallas/VistaSeleccionPersonaje';
import { VistaTienda } from '../vista/pantallas/VistaTienda';
import { VistaConfiguracion } from '../vista/pantallas/VistaConfiguracion';
import { VistaResultado } from '../vista/pantallas/VistaResultado';
import { VistaHUD } from '../vista/pantallas/VistaHUD';
import { VistaPausa } from '../vista/pantallas/VistaPausa';
import { GuardadoController } from './GuardadoController';
import { AudioController } from './AudioController';
import { EntradaController } from './EntradaController';
import { NavegacionController } from './NavegacionController';
import { CamaraController } from './CamaraController';
import { HUDController } from './HUDController';
import { PeleaController } from './PeleaController';
import { IAController } from './IAController';
import { ColisionController } from './ColisionController';
import { SeleccionPersonajeController } from './SeleccionPersonajeController';
import { AutenticacionController } from './casosdeuso/AutenticacionController';
import { ConfiguracionController } from './casosdeuso/ConfiguracionController';
import { TiendaController } from './casosdeuso/TiendaController';
import { HistoriaController } from './casosdeuso/HistoriaController';
import { CombateController } from './casosdeuso/CombateController';

/**
 * PATRÓN SINGLETON.
 * Controlador principal: crea las vistas y los demás controladores, guarda la sesión
 * del usuario y ejecuta el bucle del juego (requestAnimationFrame).
 */
export class JuegoController {
  private static instancia: JuegoController | null = null;

  private usuario: Usuario | null = null;
  private ultimoTiempo = 0;
  private tiempoTotal = 0;
  private escenarioMenu: Escenario = CatalogoEscenarios.obtener(1);

  private configuracion!: Configuracion;
  private vistaPelea!: VistaPelea;
  private vistaMenu!: VistaMenuPrincipal;
  private navegacion!: NavegacionController;
  private entrada!: EntradaController;
  private camara!: CamaraController;
  private pelea!: PeleaController;
  private autenticacion!: AutenticacionController;

  private constructor() {}

  static obtenerInstancia(): JuegoController {
    if (!JuegoController.instancia) JuegoController.instancia = new JuegoController();
    return JuegoController.instancia;
  }

  iniciar(lienzo: HTMLCanvasElement, ui: HTMLElement): void {
    const guardado = GuardadoController.obtenerInstancia();
    const audio = AudioController.obtenerInstancia();
    this.configuracion = guardado.cargarConfiguracion();
    audio.aplicarConfiguracion(this.configuracion);

    // Vistas
    this.vistaPelea = new VistaPelea(new RenderizadorWebGL(lienzo));
    const vistaLogin = new VistaLogin(ui);
    this.vistaMenu = new VistaMenuPrincipal(ui);
    const vistaHistoria = new VistaHistoria(ui);
    const vistaSeleccion = new VistaSeleccionPersonaje(ui);
    const vistaTienda = new VistaTienda(ui);
    const vistaConfiguracion = new VistaConfiguracion(ui);
    const vistaResultado = new VistaResultado(ui);
    const vistaHUD = new VistaHUD(ui);
    const vistaPausa = new VistaPausa(ui);

    // Controladores de apoyo
    this.navegacion = new NavegacionController();
    this.navegacion.registrar('login', vistaLogin);
    this.navegacion.registrar('menu', this.vistaMenu);
    this.navegacion.registrar('historia', vistaHistoria);
    this.navegacion.registrar('seleccion', vistaSeleccion);
    this.navegacion.registrar('tienda', vistaTienda);
    this.navegacion.registrar('configuracion', vistaConfiguracion);
    this.navegacion.registrar('resultado', vistaResultado);
    this.entrada = new EntradaController(this.configuracion);
    this.camara = new CamaraController();
    const hud = new HUDController(vistaHUD, audio);
    this.pelea = new PeleaController(
      this.entrada, new IAController(), new ColisionController(), this.camara,
      hud, vistaHUD, this.vistaPelea, vistaPausa, audio, this.configuracion,
    );

    // Controladores de casos de uso
    const volverAlMenu = () => this.mostrarMenu();
    this.autenticacion = new AutenticacionController(vistaLogin, guardado, (u) => this.alIniciarSesion(u));
    const configuracion = new ConfiguracionController(
      vistaConfiguracion, this.navegacion, this.configuracion, this.entrada, audio, guardado, volverAlMenu);
    const tienda = new TiendaController(vistaTienda, this.navegacion, guardado, audio, volverAlMenu);
    const historia = new HistoriaController(vistaHistoria, vistaResultado, this.navegacion, this.pelea, guardado, volverAlMenu);
    const seleccion = new SeleccionPersonajeController(vistaSeleccion, this.navegacion);
    const combate = new CombateController(seleccion, vistaResultado, this.navegacion, this.pelea, guardado, volverAlMenu);

    this.vistaMenu.alHistoria = () => historia.abrir();
    this.vistaMenu.alCombate = () => combate.abrir();
    this.vistaMenu.alTienda = () => tienda.abrir();
    this.vistaMenu.alOpciones = () => configuracion.abrir();
    this.vistaMenu.alCerrarSesion = () => this.cerrarSesion();

    // El audio solo puede arrancar tras una interacción del usuario.
    window.addEventListener('pointerdown', () => audio.desbloquear());
    window.addEventListener('keydown', () => audio.desbloquear());
    ui.addEventListener('click', (evento) => {
      if ((evento.target as HTMLElement).closest('button')) audio.reproducir('menu');
    });

    const escenarios = CatalogoEscenarios.obtenerTodos();
    this.escenarioMenu = escenarios[Math.floor(Math.random() * escenarios.length)];
    this.navegacion.mostrar('login');
    requestAnimationFrame(this.bucle);
  }

  private readonly bucle = (marca: number): void => {
    const dt = this.ultimoTiempo ? Math.min(0.05, (marca - this.ultimoTiempo) / 1000) : 1 / 60;
    this.ultimoTiempo = marca;
    this.tiempoTotal += dt;
    if (this.pelea.estaActiva()) {
      this.pelea.actualizar(dt);
    } else {
      this.camara.derivaMenu(dt);
      this.vistaPelea.dibujarFondo(this.escenarioMenu, this.camara.obtenerCamara(), this.tiempoTotal);
    }
    this.entrada.finFrame();
    requestAnimationFrame(this.bucle);
  };

  private alIniciarSesion(usuario: Usuario): void {
    this.usuario = usuario;
    this.mostrarMenu();
  }

  mostrarMenu(): void {
    if (!this.usuario) {
      this.navegacion.mostrar('login');
      return;
    }
    this.vistaMenu.actualizarJugador(this.usuario);
    this.navegacion.mostrar('menu');
  }

  cerrarSesion(): void {
    this.usuario = null;
    this.autenticacion.cerrarSesion();
    this.navegacion.mostrar('login');
  }

  obtenerUsuario(): Usuario | null {
    return this.usuario;
  }
}
