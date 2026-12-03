import { TipoEventoPartida } from '../enums/TipoEventoPartida';

/** Mensaje que un ModoJuego envía a sus observadores (anuncios de ronda, etc.). */
export class EventoPartida {
  constructor(
    public readonly tipo: TipoEventoPartida,
    public readonly titulo: string = '',
    public readonly subtitulo: string = '',
  ) {}
}
