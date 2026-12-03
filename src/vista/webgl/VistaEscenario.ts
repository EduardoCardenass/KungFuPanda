import { RenderizadorWebGL } from './RenderizadorWebGL';
import { Camara2D } from './Camara2D';
import { TemaVisual } from './TemaVisual';
import { ConversorColor } from './ConversorColor';
import { Escenario } from '../../modelo/Escenario';

/** Dibuja el fondo del escenario por capas (cielo, montañas con paralaje, decoración y suelo). */
export class VistaEscenario {
  dibujar(r: RenderizadorWebGL, escenario: Escenario, camara: Camara2D, tiempo: number): void {
    const tema = TemaVisual.obtener(escenario.obtenerTema());
    const cx = camara.centroX;
    const ancho = camara.mitadAncho() * 2 + 4;

    // Cielo y astro
    r.rectangulo(cx, camara.centroY, ancho, camara.mitadAlto * 2 + 4, tema.cieloArriba, 0, tema.cieloAbajo);
    r.circulo(cx * 0.92 + 3.5, 4.9, 1.2, ConversorColor.conAlfa(tema.astro, 0.25));
    r.circulo(cx * 0.92 + 3.5, 4.9, 0.75, tema.astro);

    // Montañas con paralaje (las lejanas se mueven menos que la cámara)
    for (let i = -6; i <= 6; i++) {
      const x = i * 3.4 + cx * 0.75;
      const alto = 2.8 + ((i * 37) % 5 + 5) % 5 * 0.35;
      r.triangulo(x, alto / 2 + 0.2, 5, alto, tema.montanaLejos);
    }
    for (let i = -7; i <= 7; i++) {
      const x = i * 2.7 + 1.2 + cx * 0.5;
      const alto = 1.7 + ((i * 53) % 4 + 4) % 4 * 0.3;
      r.triangulo(x, alto / 2, 3.8, alto, tema.montanaCerca);
    }

    switch (tema.tipoDecoracion) {
      case 'prision': this.decorarPrision(r, tema, tiempo); break;
      case 'gongmen': this.decorarGongmen(r, tema, cx, tiempo); break;
      case 'palacio': this.decorarPalacio(r, tema); break;
      case 'espiritus': this.decorarEspiritus(r, tema, cx, tiempo); break;
      default: this.decorarValle(r, tema, cx, tiempo);
    }

    // Suelo
    r.rectangulo(0, -2, 80, 4, tema.sueloArriba, 0, tema.sueloAbajo);
    r.rectangulo(0, 0.02, 80, 0.07, ConversorColor.oscurecer(tema.sueloArriba, 0.3));
    for (let x = -24; x <= 24; x += 1.6) {
      r.rectangulo(x, -0.45, 0.04, 0.9, ConversorColor.conAlfa(ConversorColor.oscurecer(tema.sueloAbajo, 0.3), 0.35));
    }
  }

  private farolillos(r: RenderizadorWebGL, color: [number, number, number, number], y: number, separacion: number, tiempo: number): void {
    r.rectangulo(0, y + 0.45, 40, 0.03, [0.15, 0.1, 0.08, 1]);
    for (let i = -6; i <= 6; i++) {
      const x = i * separacion + Math.sin(tiempo * 1.5 + i) * 0.05;
      r.rectangulo(x, y + 0.25, 0.02, 0.4, [0.15, 0.1, 0.08, 1]);
      r.circulo(x, y + 0.05, 0.34, ConversorColor.conAlfa(color, 0.18));
      r.elipse(x, y, 0.36, 0.42, color);
      r.rectangulo(x, y + 0.2, 0.2, 0.05, [0.9, 0.75, 0.3, 1]);
      r.rectangulo(x, y - 0.2, 0.2, 0.05, [0.9, 0.75, 0.3, 1]);
    }
  }

  private decorarValle(r: RenderizadorWebGL, tema: TemaVisual, cx: number, tiempo: number): void {
    for (const base of [-8, -3.2, 4.6, 9.4]) {
      const x = base + cx * 0.2;
      r.rectangulo(x, 0.9, 0.2, 1.8, [0.4, 0.27, 0.17, 1]);
      r.circulo(x - 0.45, 1.95, 0.6, tema.decoracionSecundaria);
      r.circulo(x + 0.45, 2.0, 0.55, ConversorColor.aclarar(tema.decoracionSecundaria, 0.15));
      r.circulo(x, 2.45, 0.65, tema.decoracionSecundaria);
    }
    this.farolillos(r, tema.decoracionPrincipal, 4.3, 3.2, tiempo);
  }

  private decorarPrision(r: RenderizadorWebGL, tema: TemaVisual, tiempo: number): void {
    const piedra = ConversorColor.oscurecer(tema.sueloArriba, 0.25);
    r.rectangulo(0, 1.9, 40, 3.8, piedra, 0, ConversorColor.oscurecer(piedra, 0.3));
    for (let fila = 0; fila < 6; fila++) {
      r.rectangulo(0, fila * 0.65 + 0.3, 40, 0.04, ConversorColor.oscurecer(piedra, 0.45));
      for (let x = -20 + (fila % 2) * 0.8; x < 20; x += 1.6) {
        r.rectangulo(x, fila * 0.65 + 0.62, 0.04, 0.65, ConversorColor.oscurecer(piedra, 0.45));
      }
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * 4.5;
      r.rectangulo(x, 1.4, 0.12, 0.8, [0.25, 0.18, 0.12, 1]);
      const parpadeo = Math.sin(tiempo * 18 + i * 3) * 0.04;
      r.circulo(x, 2.0, 0.5, ConversorColor.conAlfa(tema.decoracionPrincipal, 0.15));
      r.circulo(x, 1.95, 0.2 + parpadeo, tema.decoracionPrincipal);
      r.circulo(x, 1.92, 0.1 + parpadeo, [1, 0.95, 0.6, 1]);
      // Cadenas colgando del muro
      const vaiven = Math.sin(tiempo * 0.9 + i) * 0.03;
      for (let eslabon = 0; eslabon < 6; eslabon++) {
        r.elipse(x + 2.25 + vaiven * eslabon, 3.75 - eslabon * 0.16, 0.09, 0.18, tema.decoracionSecundaria);
      }
    }
  }

  private decorarGongmen(r: RenderizadorWebGL, tema: TemaVisual, cx: number, tiempo: number): void {
    for (let i = -6; i <= 6; i++) {
      const x = i * 3.1 + cx * 0.25;
      const alto = 1.2 + ((i * 29) % 3 + 3) % 3 * 0.35;
      r.rectangulo(x, alto / 2, 2.4, alto, tema.decoracionSecundaria);
      r.triangulo(x, alto + 0.35, 3.2, 0.7, tema.decoracionSecundaria);
      r.rectangulo(x - 0.5, alto * 0.55, 0.3, 0.35, [1, 0.75, 0.35, 0.8]);
      r.rectangulo(x + 0.5, alto * 0.55, 0.3, 0.35, [1, 0.75, 0.35, 0.8]);
    }
    this.farolillos(r, tema.decoracionPrincipal, 4.5, 2.6, tiempo);
  }

  private decorarPalacio(r: RenderizadorWebGL, tema: TemaVisual): void {
    r.triangulo(0, 4.4, 26, 1.6, ConversorColor.oscurecer(tema.decoracionPrincipal, 0.2));
    r.rectangulo(0, 3.55, 24, 0.25, tema.decoracionSecundaria);
    for (let i = -5; i <= 5; i++) {
      const x = i * 3.5;
      r.rectangulo(x, 1.75, 0.5, 3.5, tema.decoracionPrincipal, 0, ConversorColor.oscurecer(tema.decoracionPrincipal, 0.35));
      r.rectangulo(x, 3.4, 0.7, 0.2, tema.decoracionSecundaria);
      r.rectangulo(x, 0.1, 0.7, 0.2, tema.decoracionSecundaria);
      if (i < 5) {
        r.rectangulo(x + 1.75, 2.6, 1.3, 1.4, ConversorColor.conAlfa(tema.decoracionSecundaria, 0.85));
        r.circulo(x + 1.75, 2.65, 0.35, tema.decoracionPrincipal);
      }
    }
  }

  private decorarEspiritus(r: RenderizadorWebGL, tema: TemaVisual, cx: number, tiempo: number): void {
    for (let i = -5; i <= 5; i++) {
      const x = i * 3.6 + cx * 0.3;
      const y = 3.2 + Math.sin(tiempo * 0.8 + i) * 0.25 + (i % 2) * 0.8;
      r.elipse(x, y, 1.6, 0.5, tema.decoracionSecundaria);
      r.triangulo(x, y - 0.5, 1.2, -0.8, ConversorColor.oscurecer(tema.decoracionSecundaria, 0.3));
      r.elipse(x, y + 0.22, 1.2, 0.18, tema.sueloArriba);
    }
    for (let i = 0; i < 40; i++) {
      const fase = (tiempo * 0.12 + i * 0.137) % 1;
      const x = ((i * 7.31) % 26) - 13 + Math.sin(tiempo + i) * 0.3;
      r.circulo(x, fase * 6, 0.05 + (i % 3) * 0.02, ConversorColor.conAlfa(tema.decoracionPrincipal, 0.7 * (1 - fase)));
    }
  }
}
