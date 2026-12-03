/** Color RGBA con componentes entre 0 y 1 (formato que usa WebGL). */
export type ColorRGBA = [number, number, number, number];

/** Utilidades para convertir y mezclar colores. */
export class ConversorColor {
  static desdeHex(hex: string, alfa = 1): ColorRGBA {
    const limpio = hex.replace('#', '');
    const valor = parseInt(limpio.length === 3 ? limpio.split('').map((c) => c + c).join('') : limpio, 16);
    return [((valor >> 16) & 255) / 255, ((valor >> 8) & 255) / 255, (valor & 255) / 255, alfa];
  }

  static mezclar(a: ColorRGBA, b: ColorRGBA, t: number): ColorRGBA {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
  }

  static oscurecer(c: ColorRGBA, factor: number): ColorRGBA {
    return [c[0] * (1 - factor), c[1] * (1 - factor), c[2] * (1 - factor), c[3]];
  }

  static aclarar(c: ColorRGBA, factor: number): ColorRGBA {
    return ConversorColor.mezclar(c, [1, 1, 1, c[3]], factor);
  }

  static conAlfa(c: ColorRGBA, alfa: number): ColorRGBA {
    return [c[0], c[1], c[2], alfa];
  }
}
