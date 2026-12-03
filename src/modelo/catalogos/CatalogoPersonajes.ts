import { DefinicionPersonaje } from '../datos/DefinicionPersonaje';
import { EstadisticasPersonaje } from '../datos/EstadisticasPersonaje';
import { PaletaColores } from '../datos/PaletaColores';

/** Fichas de los 10 luchadores jugables y de los enemigos del modo historia. */
export class CatalogoPersonajes {
  static readonly ID_PROTAGONISTA = 1;

  private static readonly jugables: DefinicionPersonaje[] = [
    new DefinicionPersonaje(1, 'Po', 'Estilo del Guerrero Dragón', 'Resistente y con mucho aguante. Lento pero difícil de tumbar.',
      new EstadisticasPersonaje(125, 1.0, 3.2, 9), 'Panzazo del Dragón',
      new PaletaColores('#e8dcc0', '#c2562f', '#6b4a2b', '#f2c14e'), 1.0, 1.35),
    new DefinicionPersonaje(2, 'Tigresa', 'Estilo del Tigre', 'Golpes potentes y precisos. La más equilibrada.',
      new EstadisticasPersonaje(100, 1.2, 4.0, 10), 'Garra de Tigre',
      new PaletaColores('#e39a4b', '#b3263a', '#2b2b2b', '#f0d060'), 1.0, 1.0),
    new DefinicionPersonaje(3, 'Mono', 'Estilo del Mono', 'Muy ágil y saltarín, pega más suave.',
      new EstadisticasPersonaje(90, 0.9, 4.6, 11), 'Bastón Veloz',
      new PaletaColores('#a77a4f', '#5b7d3a', '#3d3d3d', '#d9b26f'), 0.92, 0.95),
    new DefinicionPersonaje(4, 'Grulla', 'Estilo de la Grulla', 'El mejor salto del grupo. Ligero y elegante.',
      new EstadisticasPersonaje(85, 0.95, 4.2, 12.5), 'Viento de Alas',
      new PaletaColores('#f4f1ea', '#4a6fa5', '#2f3e57', '#c9343a'), 1.05, 0.85),
    new DefinicionPersonaje(5, 'Víbora', 'Estilo de la Víbora', 'Rápida y escurridiza, con golpes encadenados.',
      new EstadisticasPersonaje(85, 0.95, 4.4, 9.5), 'Látigo de Seda',
      new PaletaColores('#7fb24a', '#e07aa3', '#3f6e2c', '#ffd866'), 0.9, 0.8),
    new DefinicionPersonaje(6, 'Mantis', 'Estilo de la Mantis', 'Pequeño pero el más fuerte por golpe.',
      new EstadisticasPersonaje(75, 1.25, 4.8, 10.5), 'Mil Golpes',
      new PaletaColores('#4fa34a', '#7a9e3a', '#2e5a2a', '#e8c547'), 0.75, 0.8),
    new DefinicionPersonaje(7, 'Shifu', 'Estilo del Panda Rojo', 'Maestro veterano: rápido y técnico.',
      new EstadisticasPersonaje(90, 1.15, 4.5, 11), 'Palma del Maestro',
      new PaletaColores('#c0603a', '#d8b46a', '#6e4b2a', '#8a2f2f'), 0.8, 0.9),
    new DefinicionPersonaje(8, 'Tai Lung', 'Estilo del Leopardo', 'Fuerza bruta y velocidad. Un rival temible.',
      new EstadisticasPersonaje(115, 1.2, 4.0, 10), 'Golpe Paralizante',
      new PaletaColores('#d8c9a3', '#4b4b5a', '#6d5a8a', '#3c7fb5'), 1.1, 1.15),
    new DefinicionPersonaje(9, 'Shen', 'Estilo del Pavo Real', 'Astuto, con ataques de largo alcance.',
      new EstadisticasPersonaje(90, 1.05, 4.1, 10), 'Abanico de Cuchillas',
      new PaletaColores('#f2f2f2', '#8c1d2e', '#2a2a2a', '#d4af37'), 1.0, 0.9),
    new DefinicionPersonaje(10, 'Kai', 'Estilo del Jade', 'Enorme y muy resistente, pero lento.',
      new EstadisticasPersonaje(130, 1.15, 3.4, 9), 'Cadenas de Jade',
      new PaletaColores('#5d7a4a', '#2f6b4f', '#4a3b2a', '#3bd18a'), 1.2, 1.3),
  ];

  private static readonly enemigos: DefinicionPersonaje[] = [
    new DefinicionPersonaje(101, 'Jabalí Bandido', 'Pelea callejera', 'Bandido del valle.',
      new EstadisticasPersonaje(90, 0.9, 3.4, 8.5), 'Embestida',
      new PaletaColores('#7a5a44', '#5a5040', '#3a3328', '#a03030'), 1.0, 1.3),
    new DefinicionPersonaje(102, 'Lobo Guardián', 'Estilo del Lobo', 'Soldado de élite.',
      new EstadisticasPersonaje(95, 1.0, 4.0, 9.5), 'Aullido Feroz',
      new PaletaColores('#8a8a95', '#3f3f4a', '#2a2a33', '#b0302c'), 1.05, 1.0),
    new DefinicionPersonaje(103, 'Gorila Carcelero', 'Fuerza bruta', 'Vigila la prisión.',
      new EstadisticasPersonaje(120, 1.15, 3.0, 8), 'Puño de Piedra',
      new PaletaColores('#4a4a4a', '#6a6a72', '#333333', '#c4a24a'), 1.2, 1.4),
    new DefinicionPersonaje(104, 'Cocodrilo Bandido', 'Estilo del Pantano', 'Ladrón de los muelles.',
      new EstadisticasPersonaje(105, 1.05, 3.4, 8.5), 'Coletazo',
      new PaletaColores('#5f7a3a', '#7a5c3a', '#3a2e22', '#c25a2a'), 1.05, 1.2),
    new DefinicionPersonaje(105, 'Guerrero de Jade', 'Estilo del Jade', 'Espíritu atrapado en jade.',
      new EstadisticasPersonaje(110, 1.1, 3.6, 9), 'Golpe de Jade',
      new PaletaColores('#3fae7a', '#2c8a5e', '#1f5e42', '#9ff2c8'), 1.05, 1.1),
  ];

  static obtenerJugables(): DefinicionPersonaje[] {
    return [...CatalogoPersonajes.jugables];
  }

  static obtener(id: number): DefinicionPersonaje {
    const definicion = [...CatalogoPersonajes.jugables, ...CatalogoPersonajes.enemigos].find((d) => d.id === id);
    if (!definicion) throw new Error(`No existe el personaje con id ${id}`);
    return definicion;
  }
}
