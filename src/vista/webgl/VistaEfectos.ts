import { RenderizadorWebGL } from './RenderizadorWebGL';
import { Particula } from './Particula';
import { ColorRGBA, ConversorColor } from './ConversorColor';
import { Impacto } from '../../modelo/combate/Impacto';
import { TipoImpacto } from '../../modelo/enums/TipoImpacto';
import { TipoAtaque } from '../../modelo/enums/TipoAtaque';

/** Sistema de partículas para los golpes. */
export class VistaEfectos {
  private particulas: Particula[] = [];

  generar(x: number, y: number, color: ColorRGBA, cantidad: number, velocidad: number, radio: number): void {
    for (let i = 0; i < cantidad; i++) {
      const angulo = Math.random() * Math.PI * 2;
      const rapidez = velocidad * (0.4 + Math.random() * 0.8);
      this.particulas.push(new Particula(
        x, y, Math.cos(angulo) * rapidez, Math.sin(angulo) * rapidez + 1,
        0.25 + Math.random() * 0.3, radio * (0.6 + Math.random() * 0.8), color,
      ));
    }
  }

  generarImpacto(impacto: Impacto): void {
    const { x, y } = impacto;
    if (impacto.tipo === TipoImpacto.BLOQUEO) {
      this.generar(x, y, [0.6, 0.85, 1, 1], 8, 3, 0.07);
      return;
    }
    const especial = impacto.tipoAtaque === TipoAtaque.ESPECIAL;
    const color: ColorRGBA = especial ? [1, 0.55, 0.95, 1] : [1, 0.8, 0.3, 1];
    this.generar(x, y, color, especial ? 20 : 11, especial ? 6 : 4, especial ? 0.12 : 0.08);
    this.generar(x, y, [1, 1, 1, 1], 4, 2, 0.1);
    if (impacto.tipo === TipoImpacto.KO) {
      this.generar(x, y, [1, 0.3, 0.2, 1], 26, 7, 0.13);
    }
  }

  actualizar(dt: number): void {
    for (const p of this.particulas) p.actualizar(dt);
    this.particulas = this.particulas.filter((p) => p.estaViva());
  }

  dibujar(r: RenderizadorWebGL): void {
    for (const p of this.particulas) {
      const alfa = Math.max(0, p.vida / p.vidaMaxima);
      r.circulo(p.x, p.y, p.radio * (0.4 + alfa * 0.6), ConversorColor.conAlfa(p.color, alfa));
    }
  }

  limpiar(): void {
    this.particulas = [];
  }
}
