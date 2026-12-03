import { EstrategiaBase } from './EstrategiaBase';

/** Strategy concreta: reacciona lento, ataca poco y casi nunca se cubre. */
export class EstrategiaFacil extends EstrategiaBase {
  protected tiempoReaccion(): number { return 0.55; }
  protected probabilidadAtaque(): number { return 0.35; }
  protected probabilidadBloqueo(): number { return 0.1; }
  protected probabilidadSalto(): number { return 0.05; }
  protected probabilidadEspecial(): number { return 0.3; }
}
