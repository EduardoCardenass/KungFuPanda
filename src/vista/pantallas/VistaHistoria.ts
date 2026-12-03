import { Pantalla } from './Pantalla';
import { Capitulo } from '../../modelo/datos/Capitulo';
import { NivelDificultad } from '../../modelo/enums/NivelDificultad';
import { CatalogoEscenarios } from '../../modelo/catalogos/CatalogoEscenarios';
import { CatalogoPersonajes } from '../../modelo/catalogos/CatalogoPersonajes';

/** Pantalla del caso de uso "Jugar Modo Historia": elegir dificultad y capítulo. */
export class VistaHistoria extends Pantalla {
  alElegirCapitulo: (numero: number) => void = () => {};
  alCambiarDificultad: (dificultad: NivelDificultad) => void = () => {};
  alVolver: () => void = () => {};

  private lista!: HTMLDivElement;
  private selectorDificultad!: HTMLDivElement;

  constructor(contenedor: HTMLElement) {
    super(contenedor, 'pantalla-historia');
    this.construir();
  }

  protected construir(): void {
    const panel = this.crear('div', 'panel panel-ancho', '', this.raiz);
    this.crear('h2', 'titulo-seccion', 'Modo Historia', panel);
    this.crear('p', 'descripcion', 'Juegas como Po. Vence a todos los rivales del capítulo para desbloquear el siguiente.', panel);
    const fila = this.crear('div', 'fila-opciones', '', panel);
    this.crear('span', 'etiqueta', 'Dificultad:', fila);
    this.selectorDificultad = this.crear('div', 'selector', '', fila);
    this.lista = this.crear('div', 'lista-capitulos', '', panel);
    const pie = this.crear('div', 'fila-botones', '', panel);
    this.boton('Volver', pie, () => this.alVolver(), 'boton secundario');
  }

  renderizar(capitulos: Capitulo[], capituloMaximo: number, dificultad: NivelDificultad): void {
    this.selectorDificultad.replaceChildren();
    const opciones: [NivelDificultad, string][] = [
      [NivelDificultad.FACIL, 'Fácil'], [NivelDificultad.MEDIO, 'Medio'], [NivelDificultad.DIFICIL, 'Difícil'],
    ];
    for (const [valor, texto] of opciones) {
      const boton = this.boton(texto, this.selectorDificultad, () => this.alCambiarDificultad(valor), 'boton-selector');
      boton.classList.toggle('activo', valor === dificultad);
    }

    this.lista.replaceChildren();
    for (const capitulo of capitulos) {
      const bloqueado = capitulo.numero > capituloMaximo;
      const tarjeta = this.crear('button', 'tarjeta-capitulo' + (bloqueado ? ' bloqueado' : ''), '', this.lista);
      tarjeta.type = 'button';
      tarjeta.disabled = bloqueado;
      this.crear('div', 'capitulo-numero', `Capítulo ${capitulo.numero}`, tarjeta);
      this.crear('div', 'capitulo-titulo', bloqueado ? '🔒 Bloqueado' : capitulo.titulo, tarjeta);
      if (!bloqueado) {
        this.crear('div', 'capitulo-descripcion', capitulo.descripcion, tarjeta);
        const jefe = CatalogoPersonajes.obtener(capitulo.idJefe).nombre;
        const escenario = CatalogoEscenarios.obtener(capitulo.idEscenario).obtenerNombre();
        this.crear('div', 'capitulo-detalle',
          `${escenario} · ${capitulo.totalEnemigos()} rivales · Jefe: ${jefe} · +${capitulo.recompensa} monedas`, tarjeta);
        tarjeta.addEventListener('click', () => this.alElegirCapitulo(capitulo.numero));
      }
    }
  }
}
