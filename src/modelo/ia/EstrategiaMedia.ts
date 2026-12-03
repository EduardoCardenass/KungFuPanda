import { EstrategiaBase } from './EstrategiaBase';

/** Strategy concreta: reacción y agresividad intermedias. */
export class EstrategiaMedia extends EstrategiaBase {
  protected tiempoReaccion(): number { return 0.35; }
  protected probabilidadAtaque(): number { return 0.55; }
  protected probabilidadBloqueo(): number { return 0.35; }
  protected probabilidadSalto(): number { return 0.08; }
  protected probabilidadEspecial(): number { return 0.6; }
}
