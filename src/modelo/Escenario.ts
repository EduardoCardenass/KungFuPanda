/** Lugar donde se pelea (diagrama de clases). El "tema" le dice a la vista cómo dibujarlo. */
export class Escenario {
  constructor(
    private idEscenario: number,
    private nombre: string,
    private tema: string,
    private anchoMundo: number = 18,
  ) {}

  obtenerId(): number {
    return this.idEscenario;
  }

  obtenerNombre(): string {
    return this.nombre;
  }

  obtenerTema(): string {
    return this.tema;
  }

  /** Coordenada x máxima (en valor absoluto) a la que puede llegar un luchador. */
  obtenerLimite(): number {
    return this.anchoMundo / 2 - 0.6;
  }
}
