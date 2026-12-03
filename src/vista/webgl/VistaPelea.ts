import { RenderizadorWebGL } from './RenderizadorWebGL';
import { Camara2D } from './Camara2D';
import { VistaEscenario } from './VistaEscenario';
import { VistaPersonaje } from './VistaPersonaje';
import { VistaEfectos } from './VistaEfectos';
import { ModoJuego } from '../../modelo/ModoJuego';
import { Escenario } from '../../modelo/Escenario';

/** Vista principal del juego en WebGL: compone escenario, luchadores y efectos. */
export class VistaPelea {
  private readonly vistaEscenario = new VistaEscenario();
  private readonly vistaPersonaje = new VistaPersonaje();
  readonly efectos = new VistaEfectos();

  constructor(private readonly renderizador: RenderizadorWebGL) {}

  dibujarPelea(modo: ModoJuego, camara: Camara2D, tiempo: number): void {
    const r = this.renderizador;
    r.iniciarFrame(camara);
    this.vistaEscenario.dibujar(r, modo.obtenerEscenario(), camara, tiempo);
    const [a, b] = modo.obtenerLuchadores();
    // Quien está atacando se dibuja encima.
    const orden = a.estaAtacando() && !b.estaAtacando() ? [b, a] : [a, b];
    for (const luchador of orden) this.vistaPersonaje.dibujar(r, luchador, tiempo);
    this.efectos.dibujar(r);
  }

  /** Fondo animado de los menús. */
  dibujarFondo(escenario: Escenario, camara: Camara2D, tiempo: number): void {
    this.renderizador.iniciarFrame(camara);
    this.vistaEscenario.dibujar(this.renderizador, escenario, camara, tiempo);
  }
}
