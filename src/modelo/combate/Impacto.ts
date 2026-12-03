import { TipoImpacto } from '../enums/TipoImpacto';
import { TipoAtaque } from '../enums/TipoAtaque';

/** Golpe que conectó en este frame: dónde fue y de qué tipo (para efectos y sonido). */
export class Impacto {
  constructor(
    public readonly x: number,
    public readonly y: number,
    public readonly tipo: TipoImpacto,
    public readonly tipoAtaque: TipoAtaque,
  ) {}
}
