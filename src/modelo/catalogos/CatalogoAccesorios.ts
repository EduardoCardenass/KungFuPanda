import { AccesorioTienda } from '../AccesorioTienda';
import { TipoAccesorio } from '../enums/TipoAccesorio';

/** Todo lo que se vende en la tienda. */
export class CatalogoAccesorios {
  private static readonly accesorios: AccesorioTienda[] = [
    new AccesorioTienda(1, 'Túnica Dorada', 100, TipoAccesorio.SKIN, 'Traje color oro para tu luchador.', '#d4a017'),
    new AccesorioTienda(2, 'Sombra Nocturna', 150, TipoAccesorio.SKIN, 'Traje oscuro de ninja.', '#2b2d42'),
    new AccesorioTienda(3, 'Jade Imperial', 200, TipoAccesorio.SKIN, 'Traje verde jade del palacio.', '#2e9e6a'),
    new AccesorioTienda(4, 'Llama Carmesí', 250, TipoAccesorio.SKIN, 'Traje rojo fuego.', '#c0392b'),
    new AccesorioTienda(5, 'Maestro de los Fideos', 50, TipoAccesorio.TITULO, 'Título que aparece bajo tu nombre.'),
    new AccesorioTienda(6, 'Puño de Jade', 120, TipoAccesorio.TITULO, 'Título que aparece bajo tu nombre.'),
    new AccesorioTienda(7, 'Leyenda del Valle', 300, TipoAccesorio.TITULO, 'Título que aparece bajo tu nombre.'),
    new AccesorioTienda(8, 'Guerrero Dragón', 500, TipoAccesorio.TITULO, 'El título más prestigioso.'),
  ];

  static obtenerTodos(): AccesorioTienda[] {
    return [...CatalogoAccesorios.accesorios];
  }

  static obtener(id: number): AccesorioTienda | undefined {
    return CatalogoAccesorios.accesorios.find((a) => a.obtenerId() === id);
  }
}
