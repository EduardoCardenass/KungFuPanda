/**
 * CLASE ABSTRACTA base de todas las pantallas HTML que se muestran sobre el lienzo WebGL.
 * Cada pantalla construye su propio DOM y avisa al controlador mediante callbacks.
 */
export abstract class Pantalla {
  protected readonly raiz: HTMLDivElement;

  constructor(contenedor: HTMLElement, id: string, claseExtra = '') {
    this.raiz = document.createElement('div');
    this.raiz.id = id;
    this.raiz.className = `pantalla ${claseExtra}`.trim();
    contenedor.appendChild(this.raiz);
  }

  /** Arma el contenido de la pantalla. */
  protected abstract construir(): void;

  mostrar(): void {
    this.raiz.classList.add('visible');
  }

  ocultar(): void {
    this.raiz.classList.remove('visible');
  }

  estaVisible(): boolean {
    return this.raiz.classList.contains('visible');
  }

  /** Crea un elemento HTML con clase y texto (el texto nunca se interpreta como HTML). */
  protected crear<K extends keyof HTMLElementTagNameMap>(
    etiqueta: K, clase = '', texto = '', padre?: HTMLElement,
  ): HTMLElementTagNameMap[K] {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto) elemento.textContent = texto;
    if (padre) padre.appendChild(elemento);
    return elemento;
  }

  protected boton(texto: string, padre: HTMLElement, alPulsar: () => void, clase = 'boton'): HTMLButtonElement {
    const boton = this.crear('button', clase, texto, padre);
    boton.type = 'button';
    boton.addEventListener('click', alPulsar);
    return boton;
  }
}
