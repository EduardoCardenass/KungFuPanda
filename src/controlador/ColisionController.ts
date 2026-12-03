import { Personaje } from '../modelo/Personaje';
import { Impacto } from '../modelo/combate/Impacto';
import { TipoImpacto } from '../modelo/enums/TipoImpacto';

/** Detecta golpes entre los luchadores, aplica el daño y evita que se atraviesen. */
export class ColisionController {
  resolver(a: Personaje, b: Personaje, limite: number): Impacto[] {
    const impactos: Impacto[] = [];
    this.procesarAtaque(a, b, impactos);
    this.procesarAtaque(b, a, impactos);
    this.separar(a, b, limite);
    return impactos;
  }

  private procesarAtaque(atacante: Personaje, defensor: Personaje, impactos: Impacto[]): void {
    const caja = atacante.obtenerCajaAtaque();
    const ataque = atacante.obtenerAtaqueActual();
    if (!caja || !ataque || defensor.estaDerrotado()) return;
    const cuerpo = defensor.obtenerCajaCuerpo();
    if (!caja.intersecta(cuerpo)) return;

    const bloqueado = defensor.estaBloqueando();
    atacante.atacar(defensor);
    defensor.empujar(atacante.obtenerDireccion() * ataque.empuje * (bloqueado ? 0.6 : 1));

    const x = (Math.max(caja.x, cuerpo.x) + Math.min(caja.x + caja.ancho, cuerpo.x + cuerpo.ancho)) / 2;
    const y = caja.y + caja.alto / 2;
    const tipo = bloqueado ? TipoImpacto.BLOQUEO : defensor.estaDerrotado() ? TipoImpacto.KO : TipoImpacto.GOLPE;
    impactos.push(new Impacto(x, y, tipo, ataque.tipo));
  }

  private separar(a: Personaje, b: Personaje, limite: number): void {
    const ca = a.obtenerCajaCuerpo();
    const cb = b.obtenerCajaCuerpo();
    const dx = b.posicion.x - a.posicion.x;
    const minimo = (ca.ancho + cb.ancho) / 2;
    const seSolapanEnAltura = ca.y < cb.y + cb.alto * 0.7 && cb.y < ca.y + ca.alto * 0.7;
    if (Math.abs(dx) < minimo && seSolapanEnAltura) {
      const sentido = Math.sign(dx) || (a.obtenerDireccion() > 0 ? 1 : -1);
      const empuje = (minimo - Math.abs(dx)) / 2;
      a.posicion.x -= sentido * empuje;
      b.posicion.x += sentido * empuje;
    }
    for (const luchador of [a, b]) {
      luchador.posicion.x = Math.max(-limite, Math.min(limite, luchador.posicion.x));
    }
    // Si uno quedó contra la pared, el otro se aparta por completo.
    const distancia = b.posicion.x - a.posicion.x;
    if (Math.abs(distancia) < minimo && seSolapanEnAltura) {
      const sentido = Math.sign(distancia) || 1;
      if (Math.abs(a.posicion.x) >= limite) b.posicion.x = a.posicion.x + sentido * minimo;
      else if (Math.abs(b.posicion.x) >= limite) a.posicion.x = b.posicion.x - sentido * minimo;
    }
  }
}
