import { TipoEventoPersonaje } from '../enums/TipoEventoPersonaje';
import type { Personaje } from '../Personaje';

/** Mensaje que un Personaje envía a sus observadores. */
export class EventoPersonaje {
  constructor(
    public readonly tipo: TipoEventoPersonaje,
    public readonly personaje: Personaje,
    public readonly valor: number = 0,
  ) {}
}
