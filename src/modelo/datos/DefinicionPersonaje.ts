import { EstadisticasPersonaje } from './EstadisticasPersonaje';
import { PaletaColores } from './PaletaColores';

/** Ficha de un luchador del catálogo: a partir de ella la fábrica crea el Personaje. */
export class DefinicionPersonaje {
  constructor(
    public readonly id: number,
    public readonly nombre: string,
    public readonly estilo: string,
    public readonly descripcion: string,
    public readonly estadisticas: EstadisticasPersonaje,
    public readonly nombreEspecial: string,
    public readonly paleta: PaletaColores,
    public readonly escala: number,
    public readonly corpulencia: number,
  ) {}
}
