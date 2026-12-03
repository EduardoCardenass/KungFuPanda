import { Pantalla } from './Pantalla';

/** Menú de pausa durante una pelea. */
export class VistaPausa extends Pantalla {
  alReanudar: () => void = () => {};
  alAbandonar: () => void = () => {};

  private controles!: HTMLDivElement;

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-pausa', 'superpuesta oscurecida');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-estrecho', '', this.raiz);
    this.crear('h2', 'titulo-seccion', 'Pausa', panel);
    this.controles = this.crear('div', 'resumen-controles', '', panel);
    const menu = this.crear('div', 'menu-vertical', '', panel);
    this.boton('Reanudar (Esc)', menu, () => this.alReanudar(), 'boton principal');
    this.boton('Abandonar partida', menu, () => this.alAbandonar(), 'boton secundario');
  }

  mostrarControles(lineas: string[]): void {
    this.controles.replaceChildren();
    for (const linea of lineas) this.crear('div', '', linea, this.controles);
  }
}
