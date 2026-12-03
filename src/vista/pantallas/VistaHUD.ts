import { Pantalla } from './Pantalla';

/** Interfaz durante la pelea: barras de vida y chi, tiempo, ronda y anuncios. */
export class VistaHUD extends Pantalla {
  private nombres: HTMLDivElement[] = [];
  private subtitulos: HTMLDivElement[] = [];
  private vidas: HTMLDivElement[] = [];
  private vidasRetrasadas: HTMLDivElement[] = [];
  private chis: HTMLDivElement[] = [];
  private tiempo!: HTMLDivElement;
  private info!: HTMLDivElement;
  private anuncio!: HTMLDivElement;
  private anuncioTitulo!: HTMLDivElement;
  private anuncioSubtitulo!: HTMLDivElement;
  private ayuda!: HTMLDivElement;

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-hud', 'superpuesta');
    this.construir();
  }

  protected construir(): void {
    const superior = this.crear('div', 'hud-superior', '', this.raiz);
    for (const lado of [1, 2]) {
      if (lado === 2) {
        const centro = this.crear('div', 'hud-centro', '', superior);
        this.tiempo = this.crear('div', 'hud-tiempo', '60', centro);
        this.info = this.crear('div', 'hud-info', '', centro);
      }
      const bloque = this.crear('div', `hud-lado lado${lado}`, '', superior);
      this.nombres.push(this.crear('div', 'hud-nombre', '', bloque));
      this.subtitulos.push(this.crear('div', 'hud-subtitulo', '', bloque));
      const vida = this.crear('div', 'barra-vida', '', bloque);
      this.vidasRetrasadas.push(this.crear('div', 'relleno-retrasado', '', vida));
      this.vidas.push(this.crear('div', 'relleno', '', vida));
      const chi = this.crear('div', 'barra-chi', '', bloque);
      this.chis.push(this.crear('div', 'relleno', '', chi));
    }
    this.anuncio = this.crear('div', 'hud-anuncio', '', this.raiz);
    this.anuncioTitulo = this.crear('div', 'anuncio-titulo', '', this.anuncio);
    this.anuncioSubtitulo = this.crear('div', 'anuncio-subtitulo', '', this.anuncio);
    this.ayuda = this.crear('div', 'hud-ayuda', '', this.raiz);
  }

  configurarLuchadores(nombre1: string, subtitulo1: string, nombre2: string, subtitulo2: string): void {
    this.nombres[0].textContent = nombre1;
    this.subtitulos[0].textContent = subtitulo1;
    this.nombres[1].textContent = nombre2;
    this.subtitulos[1].textContent = subtitulo2;
  }

  actualizarVida(lado: number, porcentaje: number): void {
    const ancho = `${Math.max(0, Math.min(1, porcentaje)) * 100}%`;
    this.vidas[lado - 1].style.width = ancho;
    this.vidasRetrasadas[lado - 1].style.width = ancho;
    this.vidas[lado - 1].classList.toggle('critica', porcentaje < 0.25);
  }

  actualizarChi(lado: number, porcentaje: number): void {
    const barra = this.chis[lado - 1];
    barra.style.width = `${Math.max(0, Math.min(1, porcentaje)) * 100}%`;
    barra.classList.toggle('lleno', porcentaje >= 1);
  }

  actualizarTiempo(segundos: number): void {
    const texto = String(segundos);
    if (this.tiempo.textContent !== texto) this.tiempo.textContent = texto;
    this.tiempo.classList.toggle('urgente', segundos <= 10);
  }

  actualizarInfo(texto: string): void {
    if (this.info.textContent !== texto) this.info.textContent = texto;
  }

  anunciar(titulo: string, subtitulo = ''): void {
    this.anuncioTitulo.textContent = titulo;
    this.anuncioSubtitulo.textContent = subtitulo;
    this.anuncio.classList.remove('mostrar');
    void this.anuncio.offsetWidth; // reinicia la animación CSS
    this.anuncio.classList.add('mostrar');
  }

  mostrarAyuda(texto: string): void {
    this.ayuda.textContent = texto;
  }
}
