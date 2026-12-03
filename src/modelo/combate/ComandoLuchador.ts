/**
 * Lo que un luchador quiere hacer en este frame.
 * Lo produce el teclado (EntradaController) o la IA (EstrategiaIA).
 */
export class ComandoLuchador {
  direccion = 0;
  saltar = false;
  bloquear = false;
  puno = false;
  patada = false;
  especial = false;
}
