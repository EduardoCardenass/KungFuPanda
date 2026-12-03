/** Resumen que se muestra al terminar una partida. */
export class ResultadoPartida {
  constructor(
    public readonly titulo: string,
    public readonly victoria: boolean,
    public readonly lineas: string[],
    public readonly monedasGanadas: number,
  ) {}
}
