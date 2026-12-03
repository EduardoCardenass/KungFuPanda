import { Pantalla } from './Pantalla';
import { Usuario } from '../../modelo/Usuario';

/** Menú principal: datos del jugador y acceso a los modos, la tienda y las opciones. */
export class VistaMenuPrincipal extends Pantalla {
  alHistoria: () => void = () => {};
  alCombate: () => void = () => {};
  alTienda: () => void = () => {};
  alOpciones: () => void = () => {};
  alCerrarSesion: () => void = () => {};

  private tarjeta!: HTMLDivElement;

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-menu');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-estrecho', '', this.raiz);
    this.crear('h1', 'titulo-juego', 'Kung Fu Panda', panel);
    this.crear('h2', 'subtitulo-juego', 'Leyendas del Valle', panel);
    this.tarjeta = this.crear('div', 'tarjeta-jugador', '', panel);

    const menu = this.crear('div', 'menu-vertical', '', panel);
    this.boton('Modo Historia', menu, () => this.alHistoria(), 'boton principal');
    this.boton('Combate Local (2 jugadores)', menu, () => this.alCombate(), 'boton principal');
    this.boton('Tienda', menu, () => this.alTienda());
    this.boton('Opciones', menu, () => this.alOpciones());
    this.boton('Cerrar sesión', menu, () => this.alCerrarSesion(), 'boton secundario');
  }

  actualizarJugador(usuario: Usuario): void {
    const perfil = usuario.obtenerPerfil();
    this.tarjeta.replaceChildren();
    this.crear('div', 'tarjeta-nombre', usuario.obtenerUsername(), this.tarjeta);
    const titulo = perfil.obtenerTituloEquipado();
    this.crear('div', 'tarjeta-titulo', titulo ? `«${titulo.obtenerNombre()}»` : 'Aprendiz', this.tarjeta);
    const datos = this.crear('div', 'tarjeta-datos', '', this.tarjeta);
    this.crear('span', '', `Nivel ${perfil.obtenerNivel()}`, datos);
    this.crear('span', 'monedas', `${perfil.obtenerMonedas()} monedas`, datos);
    this.crear('span', '', `${perfil.obtenerVictorias()} V / ${perfil.obtenerDerrotas()} D`, datos);
  }
}
