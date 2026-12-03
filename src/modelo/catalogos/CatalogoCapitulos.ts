import { Capitulo } from '../datos/Capitulo';

/** Los cinco capítulos del modo historia, siempre jugando como Po. */
export class CatalogoCapitulos {
  private static readonly capitulos: Capitulo[] = [
    new Capitulo(1, 'El Guerrero Inesperado',
      'Unos bandidos atacan el Valle de la Paz. Demuestra que eres digno de entrenar.', 1, [101], 102, 50),
    new Capitulo(2, 'Fuga en Chorh-Gom',
      'Un antiguo alumno escapó de la prisión. Detenlo antes de que llegue al valle.', 2, [103, 102], 8, 80),
    new Capitulo(3, 'Fuego sobre Gongmen',
      'Un pavo real con un arma terrible amenaza la ciudad.', 3, [102, 104], 9, 110),
    new Capitulo(4, 'Asedio al Palacio de Jade',
      'Guerreros de jade invaden el palacio. Defiende a tus maestros.', 4, [101, 104], 105, 140),
    new Capitulo(5, 'El Reino de los Espíritus',
      'Enfrenta al guerrero que roba el chi de los maestros.', 5, [105, 105], 10, 200),
  ];

  static obtenerTodos(): Capitulo[] {
    return [...CatalogoCapitulos.capitulos];
  }

  static obtener(numero: number): Capitulo {
    return CatalogoCapitulos.capitulos.find((c) => c.numero === numero) ?? CatalogoCapitulos.capitulos[0];
  }

  static total(): number {
    return CatalogoCapitulos.capitulos.length;
  }
}
