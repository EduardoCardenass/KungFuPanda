/** Capítulo del modo historia: escenario, enemigos en orden y jefe final. */
export class Capitulo {
  constructor(
    public readonly numero: number,
    public readonly titulo: string,
    public readonly descripcion: string,
    public readonly idEscenario: number,
    public readonly idsEnemigos: number[],
    public readonly idJefe: number,
    public readonly recompensa: number,
  ) {}

  totalEnemigos(): number {
    return this.idsEnemigos.length + 1;
  }
}
