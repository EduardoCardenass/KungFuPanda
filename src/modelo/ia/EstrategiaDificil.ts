import { EstrategiaBase } from './EstrategiaBase';

/** Strategy concreta: reacciona rápido, ataca mucho y se cubre a menudo. */
export class EstrategiaDificil extends EstrategiaBase {
  protected tiempoReaccion(): number { return 0.18; }
  protected probabilidadAtaque(): number { return 0.8; }
  protected probabilidadBloqueo(): number { return 0.6; }
  protected probabilidadSalto(): number { return 0.1; }
  protected probabilidadEspecial(): number { return 0.9; }
}
