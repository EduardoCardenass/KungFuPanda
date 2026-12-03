import { Pantalla } from './Pantalla';
import { DefinicionPersonaje } from '../../modelo/datos/DefinicionPersonaje';
import { Escenario } from '../../modelo/Escenario';
import { SeleccionCombate } from '../../modelo/datos/SeleccionCombate';
import { NivelDificultad } from '../../modelo/enums/NivelDificultad';

/** Pantalla de selección de luchadores, control del Jugador 2 y escenario para el combate local. */
export class VistaSeleccionPersonaje extends Pantalla {
  alElegirPersonaje: (id: number) => void = () => {};
  alElegirTurno: (jugador: number) => void = () => {};
  alCambiarControlJugador2: (dificultad: NivelDificultad | null) => void = () => {};
  alCambiarEscenario: (id: number) => void = () => {};
  alConfirmar: () => void = () => {};
  alVolver: () => void = () => {};

  private ranuras!: HTMLDivElement;
  private rejilla!: HTMLDivElement;
  private selectorControl!: HTMLSelectElement;
  private selectorEscenario!: HTMLSelectElement;
  private mensaje!: HTMLParagraphElement;
  private definiciones: DefinicionPersonaje[] = [];

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-seleccion');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-ancho', '', this.raiz);
    this.crear('h2', 'titulo-seccion', 'Combate Local', panel);
    this.ranuras = this.crear('div', 'ranuras', '', panel);
    this.rejilla = this.crear('div', 'rejilla-personajes', '', panel);

    const opciones = this.crear('div', 'fila-opciones', '', panel);
    const etiquetaControl = this.crear('label', 'etiqueta', 'Jugador 2: ', opciones);
    this.selectorControl = this.crear('select', 'campo campo-corto', '', etiquetaControl);
    const valores: [string, string][] = [
      ['humano', 'Humano (mismo teclado)'], [NivelDificultad.FACIL, 'CPU Fácil'],
      [NivelDificultad.MEDIO, 'CPU Medio'], [NivelDificultad.DIFICIL, 'CPU Difícil'],
    ];
    for (const [valor, texto] of valores) {
      const opcion = this.crear('option', '', texto, this.selectorControl);
      opcion.value = valor;
    }
    this.selectorControl.addEventListener('change', () => {
      const valor = this.selectorControl.value;
      this.alCambiarControlJugador2(valor === 'humano' ? null : (valor as NivelDificultad));
    });
    const etiquetaEscenario = this.crear('label', 'etiqueta', 'Escenario: ', opciones);
    this.selectorEscenario = this.crear('select', 'campo campo-corto', '', etiquetaEscenario);
    this.selectorEscenario.addEventListener('change', () => this.alCambiarEscenario(Number(this.selectorEscenario.value)));

    this.mensaje = this.crear('p', 'mensaje', '', panel);
    const pie = this.crear('div', 'fila-botones', '', panel);
    this.boton('Volver', pie, () => this.alVolver(), 'boton secundario');
    this.boton('¡Pelear!', pie, () => this.alConfirmar(), 'boton principal');
  }

  renderizar(definiciones: DefinicionPersonaje[], escenarios: Escenario[]): void {
    this.definiciones = definiciones;
    this.rejilla.replaceChildren();
    for (const def of definiciones) {
      const tarjeta = this.crear('button', 'tarjeta-personaje', '', this.rejilla);
      tarjeta.type = 'button';
      tarjeta.dataset.id = String(def.id);
      tarjeta.appendChild(this.crearRetrato(def));
      this.crear('div', 'personaje-nombre', def.nombre, tarjeta);
      this.crear('div', 'personaje-estilo', def.estilo, tarjeta);
      const est = def.estadisticas;
      this.barra(tarjeta, 'Vida', est.salud / 130);
      this.barra(tarjeta, 'Fuerza', est.fuerza / 1.25);
      this.barra(tarjeta, 'Veloc.', est.velocidad / 4.8);
      tarjeta.title = `${def.descripcion}\nEspecial: ${def.nombreEspecial}`;
      tarjeta.addEventListener('click', () => this.alElegirPersonaje(def.id));
    }
    this.selectorEscenario.replaceChildren();
    for (const escenario of escenarios) {
      const opcion = this.crear('option', '', escenario.obtenerNombre(), this.selectorEscenario);
      opcion.value = String(escenario.obtenerId());
    }
  }

  actualizarSeleccion(seleccion: SeleccionCombate, turno: number): void {
    this.ranuras.replaceChildren();
    for (const jugador of [1, 2]) {
      const id = jugador === 1 ? seleccion.idJugador1 : seleccion.idJugador2;
      const def = this.definiciones.find((d) => d.id === id);
      const ranura = this.crear('button', `ranura jugador${jugador}` + (turno === jugador ? ' activa' : ''), '', this.ranuras);
      ranura.type = 'button';
      ranura.addEventListener('click', () => this.alElegirTurno(jugador));
      this.crear('div', 'ranura-jugador', jugador === 1 ? 'Jugador 1' : 'Jugador 2', ranura);
      if (def) {
        ranura.appendChild(this.crearRetrato(def));
        this.crear('div', 'personaje-nombre', def.nombre, ranura);
        this.crear('div', 'personaje-estilo', `Especial: ${def.nombreEspecial}`, ranura);
      } else {
        this.crear('div', 'ranura-vacia', turno === jugador ? 'Elige un luchador…' : '—', ranura);
      }
    }
    for (const tarjeta of Array.from(this.rejilla.children) as HTMLElement[]) {
      const id = Number(tarjeta.dataset.id);
      tarjeta.classList.toggle('elegido-j1', id === seleccion.idJugador1);
      tarjeta.classList.toggle('elegido-j2', id === seleccion.idJugador2);
    }
    this.selectorControl.value = seleccion.dificultadCpu ?? 'humano';
    this.selectorEscenario.value = String(seleccion.idEscenario);
  }

  mostrarMensaje(texto: string): void {
    this.mensaje.textContent = texto;
    this.mensaje.classList.toggle('error', texto.length > 0);
  }

  private crearRetrato(def: DefinicionPersonaje): HTMLDivElement {
    const retrato = this.crear('div', 'retrato');
    const cuerpo = this.crear('div', 'retrato-cuerpo', '', retrato);
    cuerpo.style.background = def.paleta.torso;
    cuerpo.style.borderBottom = `5px solid ${def.paleta.acento}`;
    const cabeza = this.crear('div', 'retrato-cabeza', '', retrato);
    cabeza.style.background = def.paleta.piel;
    cabeza.style.borderTop = `4px solid ${def.paleta.acento}`;
    return retrato;
  }

  private barra(padre: HTMLElement, nombre: string, valor: number): void {
    const fila = this.crear('div', 'fila-estadistica', '', padre);
    this.crear('span', '', nombre, fila);
    const barra = this.crear('div', 'mini-barra', '', fila);
    const relleno = this.crear('div', 'mini-relleno', '', barra);
    relleno.style.width = `${Math.round(Math.min(1, valor) * 100)}%`;
  }
}
