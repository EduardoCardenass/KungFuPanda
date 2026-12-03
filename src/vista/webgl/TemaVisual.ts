import { ColorRGBA, ConversorColor } from './ConversorColor';

/** Colores y tipo de decoración con los que se dibuja cada escenario. */
export class TemaVisual {
  private static readonly temas = new Map<string, TemaVisual>();

  constructor(
    public readonly cieloArriba: ColorRGBA,
    public readonly cieloAbajo: ColorRGBA,
    public readonly astro: ColorRGBA,
    public readonly montanaLejos: ColorRGBA,
    public readonly montanaCerca: ColorRGBA,
    public readonly sueloArriba: ColorRGBA,
    public readonly sueloAbajo: ColorRGBA,
    public readonly decoracionPrincipal: ColorRGBA,
    public readonly decoracionSecundaria: ColorRGBA,
    public readonly tipoDecoracion: string,
  ) {}

  static obtener(tema: string): TemaVisual {
    if (TemaVisual.temas.size === 0) TemaVisual.cargar();
    return TemaVisual.temas.get(tema) ?? TemaVisual.temas.get('valle')!;
  }

  private static cargar(): void {
    const h = ConversorColor.desdeHex;
    TemaVisual.temas.set('valle', new TemaVisual(
      h('#7fb8e6'), h('#f7d9b0'), h('#fff3c4'), h('#9db7a8'), h('#6f9a6a'),
      h('#c9a878'), h('#8a6a46'), h('#d23c2f'), h('#f2a7c3'), 'valle'));
    TemaVisual.temas.set('prision', new TemaVisual(
      h('#1d2433'), h('#46526b'), h('#dfe6f2'), h('#3a4256'), h('#2b3040'),
      h('#5b5f6b'), h('#2f323a'), h('#ff9a3c'), h('#6c7080'), 'prision'));
    TemaVisual.temas.set('gongmen', new TemaVisual(
      h('#3b2453'), h('#e0784a'), h('#ffe2a8'), h('#5a3560'), h('#3a2140'),
      h('#8a5a3a'), h('#4a2e1e'), h('#e0362c'), h('#2a1630'), 'gongmen'));
    TemaVisual.temas.set('palacio', new TemaVisual(
      h('#f2c46b'), h('#fbe9c4'), h('#fff8e0'), h('#d8a95a'), h('#b07a3a'),
      h('#9b3b2c'), h('#5e2018'), h('#b8312b'), h('#e8b93a'), 'palacio'));
    TemaVisual.temas.set('espiritus', new TemaVisual(
      h('#0f3b33'), h('#5fc7a0'), h('#d8fff0'), h('#2a6b5a'), h('#1d5045'),
      h('#3f8f74'), h('#174538'), h('#7ff0c4'), h('#9aa89f'), 'espiritus'));
  }
}
