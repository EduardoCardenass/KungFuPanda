import { Escenario } from '../Escenario';

/** Los cinco escenarios disponibles. */
export class CatalogoEscenarios {
  private static readonly escenarios: Escenario[] = [
    new Escenario(1, 'Valle de la Paz', 'valle'),
    new Escenario(2, 'Prisión de Chorh-Gom', 'prision'),
    new Escenario(3, 'Ciudad Gongmen', 'gongmen'),
    new Escenario(4, 'Palacio de Jade', 'palacio'),
    new Escenario(5, 'Reino de los Espíritus', 'espiritus'),
  ];

  static obtenerTodos(): Escenario[] {
    return [...CatalogoEscenarios.escenarios];
  }

  static obtener(id: number): Escenario {
    return CatalogoEscenarios.escenarios.find((e) => e.obtenerId() === id) ?? CatalogoEscenarios.escenarios[0];
  }
}
