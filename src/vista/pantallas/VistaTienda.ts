import { Pantalla } from './Pantalla';
import { AccesorioTienda } from '../../modelo/AccesorioTienda';
import { PerfilJugador } from '../../modelo/PerfilJugador';
import { TipoAccesorio } from '../../modelo/enums/TipoAccesorio';

/** Pantalla del caso de uso "Gestionar Accesorios": comprar y equipar skins y títulos. */
export class VistaTienda extends Pantalla {
  alComprar: (id: number) => void = () => {};
  alEquipar: (id: number) => void = () => {};
  alVolver: () => void = () => {};

  private monedas!: HTMLDivElement;
  private contenido!: HTMLDivElement;
  private mensaje!: HTMLParagraphElement;

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-tienda');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-ancho', '', this.raiz);
    const cabecera = this.crear('div', 'cabecera-tienda', '', panel);
    this.crear('h2', 'titulo-seccion', 'Tienda', cabecera);
    this.monedas = this.crear('div', 'monedas grande', '', cabecera);
    this.crear('p', 'descripcion', 'Las skins cambian el color del traje de tu luchador (Jugador 1). Los títulos aparecen bajo tu nombre.', panel);
    this.contenido = this.crear('div', 'contenido-tienda', '', panel);
    this.mensaje = this.crear('p', 'mensaje', '', panel);
    const pie = this.crear('div', 'fila-botones', '', panel);
    this.boton('Volver', pie, () => this.alVolver(), 'boton secundario');
  }

  renderizar(accesorios: AccesorioTienda[], perfil: PerfilJugador): void {
    this.monedas.textContent = `${perfil.obtenerMonedas()} monedas`;
    this.contenido.replaceChildren();
    const secciones: [TipoAccesorio, string][] = [[TipoAccesorio.SKIN, 'Skins'], [TipoAccesorio.TITULO, 'Títulos']];
    for (const [tipo, nombre] of secciones) {
      this.crear('h3', 'subtitulo-seccion', nombre, this.contenido);
      const rejilla = this.crear('div', 'rejilla-tienda', '', this.contenido);
      for (const accesorio of accesorios.filter((a) => a.obtenerTipo() === tipo)) {
        this.tarjeta(rejilla, accesorio, perfil);
      }
    }
  }

  private tarjeta(padre: HTMLElement, accesorio: AccesorioTienda, perfil: PerfilJugador): void {
    const tarjeta = this.crear('div', 'tarjeta-accesorio', '', padre);
    const muestra = this.crear('div', 'muestra', '', tarjeta);
    if (accesorio.obtenerTipo() === TipoAccesorio.SKIN) {
      muestra.style.background = accesorio.obtenerValor();
    } else {
      muestra.classList.add('muestra-titulo');
      muestra.textContent = '«»';
    }
    this.crear('div', 'accesorio-nombre', accesorio.obtenerNombre(), tarjeta);
    this.crear('div', 'accesorio-descripcion', accesorio.obtenerDescripcion(), tarjeta);
    const id = accesorio.obtenerId();
    if (!perfil.tieneAccesorio(accesorio)) {
      const boton = this.boton(`Comprar · ${accesorio.obtenerPrecio()}`, tarjeta, () => this.alComprar(id), 'boton principal');
      boton.disabled = perfil.obtenerMonedas() < accesorio.obtenerPrecio();
    } else if (perfil.estaEquipado(accesorio)) {
      this.boton('Equipado ✓ (quitar)', tarjeta, () => this.alEquipar(id), 'boton equipado');
    } else {
      this.boton('Equipar', tarjeta, () => this.alEquipar(id));
    }
  }

  mostrarMensaje(texto: string, esError = false): void {
    this.mensaje.textContent = texto;
    this.mensaje.classList.toggle('error', esError);
  }
}
