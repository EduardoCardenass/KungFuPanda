import { Pantalla } from './Pantalla';
import { ResultadoPartida } from '../../modelo/combate/ResultadoPartida';

/** Resumen al terminar una partida. */
export class VistaResultado extends Pantalla {
  private titulo!: HTMLHeadingElement;
  private lineas!: HTMLDivElement;
  private botones!: HTMLDivElement;

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-resultado');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-estrecho', '', this.raiz);
    this.titulo = this.crear('h2', 'titulo-resultado', '', panel);
    this.lineas = this.crear('div', 'lineas-resultado', '', panel);
    this.botones = this.crear('div', 'menu-vertical', '', panel);
  }

  mostrarResultado(resultado: ResultadoPartida, alContinuar: () => void, alReintentar?: () => void): void {
    this.titulo.textContent = resultado.titulo;
    this.titulo.classList.toggle('victoria', resultado.victoria);
    this.lineas.replaceChildren();
    for (const linea of resultado.lineas) this.crear('div', '', linea, this.lineas);
    this.botones.replaceChildren();
    if (alReintentar) this.boton('Jugar otra vez', this.botones, alReintentar, 'boton principal');
    this.boton('Volver', this.botones, alContinuar, alReintentar ? 'boton secundario' : 'boton principal');
  }
}
