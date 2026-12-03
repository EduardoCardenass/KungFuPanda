/** Registro de una ronda jugada en el modo combate. */
export class Ronda {
  constructor(
    public readonly numero: number,
    public readonly ganador: string | null,
    public readonly motivo: string,
  ) {}
}
