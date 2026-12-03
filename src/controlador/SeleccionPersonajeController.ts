import { VistaSeleccionPersonaje } from '../vista/pantallas/VistaSeleccionPersonaje';
import { NavegacionController } from './NavegacionController';
import { SeleccionCombate } from '../modelo/datos/SeleccionCombate';
import { CatalogoPersonajes } from '../modelo/catalogos/CatalogoPersonajes';
import { CatalogoEscenarios } from '../modelo/catalogos/CatalogoEscenarios';

/** Gestiona la pantalla de selección: qué luchador eligió cada jugador, el control del J2 y el escenario. */
export class SeleccionPersonajeController {
  private readonly seleccion = new SeleccionCombate();
  private turno = 1;
  private alConfirmar: (seleccion: SeleccionCombate) => void = () => {};
  private alVolver: () => void = () => {};

  constructor(private readonly vista: VistaSeleccionPersonaje, private readonly navegacion: NavegacionController) {
    vista.renderizar(CatalogoPersonajes.obtenerJugables(), CatalogoEscenarios.obtenerTodos());
    vista.alElegirPersonaje = (id) => this.elegirPersonaje(id);
    vista.alElegirTurno = (jugador) => {
      this.turno = jugador;
      this.refrescar();
    };
    vista.alCambiarControlJugador2 = (dificultad) => {
      this.seleccion.dificultadCpu = dificultad;
      this.refrescar();
    };
    vista.alCambiarEscenario = (id) => {
      this.seleccion.idEscenario = id;
      this.refrescar();
    };
    vista.alConfirmar = () => this.confirmar();
    vista.alVolver = () => this.alVolver();
  }

  abrir(alConfirmar: (seleccion: SeleccionCombate) => void, alVolver: () => void): void {
    this.alConfirmar = alConfirmar;
    this.alVolver = alVolver;
    if (this.seleccion.idJugador1 === null) this.turno = 1;
    this.vista.mostrarMensaje('');
    this.refrescar();
    this.navegacion.mostrar('seleccion');
  }

  elegirPersonaje(id: number): void {
    if (this.turno === 1) {
      this.seleccion.idJugador1 = id;
      if (this.seleccion.idJugador2 === null) this.turno = 2;
    } else {
      this.seleccion.idJugador2 = id;
      if (this.seleccion.idJugador1 === null) this.turno = 1;
    }
    this.vista.mostrarMensaje('');
    this.refrescar();
  }

  private confirmar(): void {
    if (!this.seleccion.estaCompleta()) {
      this.vista.mostrarMensaje('Los dos jugadores deben elegir un luchador.');
      return;
    }
    this.alConfirmar(this.seleccion);
  }

  private refrescar(): void {
    this.vista.actualizarSeleccion(this.seleccion, this.turno);
  }
}
