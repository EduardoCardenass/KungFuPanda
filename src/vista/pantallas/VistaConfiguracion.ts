import { Pantalla } from './Pantalla';
import { Configuracion } from '../../modelo/datos/Configuracion';
import { MapeoControles } from '../../modelo/datos/MapeoControles';
import { AccionJugador } from '../../modelo/enums/AccionJugador';

/** Pantalla del caso de uso "Configurar Opciones": volumen y controles. */
export class VistaConfiguracion extends Pantalla {
  alCambiarVolumen: (tipo: 'musica' | 'efectos', valor: number) => void = () => {};
  alSolicitarTecla: (jugador: number, accion: AccionJugador) => void = () => {};
  alRestaurar: () => void = () => {};
  alVolver: () => void = () => {};

  private deslizadorMusica!: HTMLInputElement;
  private deslizadorEfectos!: HTMLInputElement;
  private tabla!: HTMLTableSectionElement;
  private mensaje!: HTMLParagraphElement;

  private static readonly NOMBRES: Record<AccionJugador, string> = {
    [AccionJugador.IZQUIERDA]: 'Izquierda',
    [AccionJugador.DERECHA]: 'Derecha',
    [AccionJugador.SALTAR]: 'Saltar',
    [AccionJugador.BLOQUEAR]: 'Bloquear',
    [AccionJugador.PUNO]: 'Puño',
    [AccionJugador.PATADA]: 'Patada',
    [AccionJugador.ESPECIAL]: 'Especial',
  };

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-configuracion');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-medio', '', this.raiz);
    this.crear('h2', 'titulo-seccion', 'Opciones', panel);

    this.crear('h3', 'subtitulo-seccion', 'Volumen', panel);
    this.deslizadorMusica = this.deslizador(panel, 'Música', (v) => this.alCambiarVolumen('musica', v));
    this.deslizadorEfectos = this.deslizador(panel, 'Efectos', (v) => this.alCambiarVolumen('efectos', v));

    this.crear('h3', 'subtitulo-seccion', 'Controles', panel);
    this.crear('p', 'descripcion', 'Pulsa un botón y luego la tecla nueva (Esc para cancelar).', panel);
    const tabla = this.crear('table', 'tabla-controles', '', panel);
    const cabecera = this.crear('tr', '', '', this.crear('thead', '', '', tabla));
    for (const texto of ['Acción', 'Jugador 1', 'Jugador 2']) this.crear('th', '', texto, cabecera);
    this.tabla = this.crear('tbody', '', '', tabla);

    this.mensaje = this.crear('p', 'mensaje', '', panel);
    const pie = this.crear('div', 'fila-botones', '', panel);
    this.boton('Restaurar controles', pie, () => this.alRestaurar(), 'boton secundario');
    this.boton('Guardar y volver', pie, () => this.alVolver(), 'boton principal');
  }

  private deslizador(padre: HTMLElement, nombre: string, alCambiar: (valor: number) => void): HTMLInputElement {
    const fila = this.crear('label', 'fila-deslizador', '', padre);
    this.crear('span', '', nombre, fila);
    const entrada = this.crear('input', '', '', fila);
    entrada.type = 'range';
    entrada.min = '0';
    entrada.max = '100';
    entrada.addEventListener('input', () => alCambiar(Number(entrada.value) / 100));
    return entrada;
  }

  renderizar(configuracion: Configuracion, esperando: { jugador: number; accion: AccionJugador } | null = null): void {
    this.deslizadorMusica.value = String(Math.round(configuracion.obtenerVolumenMusica() * 100));
    this.deslizadorEfectos.value = String(Math.round(configuracion.obtenerVolumenEfectos() * 100));
    this.tabla.replaceChildren();
    for (const accion of Object.values(AccionJugador)) {
      const fila = this.crear('tr', '', '', this.tabla);
      this.crear('td', '', VistaConfiguracion.NOMBRES[accion], fila);
      for (const jugador of [1, 2]) {
        const celda = this.crear('td', '', '', fila);
        const espera = esperando?.jugador === jugador && esperando.accion === accion;
        const texto = espera ? 'Pulsa una tecla…' : MapeoControles.etiqueta(configuracion.obtenerMapeo(jugador).obtenerCodigo(accion));
        const boton = this.boton(texto, celda, () => this.alSolicitarTecla(jugador, accion), 'boton-tecla');
        boton.classList.toggle('esperando', espera);
      }
    }
  }

  mostrarMensaje(texto: string): void {
    this.mensaje.textContent = texto;
  }
}
