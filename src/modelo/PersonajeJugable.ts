import { Personaje } from './Personaje';
import { Combatiente } from './interfaces/Combatiente';
import { DefinicionPersonaje } from './datos/DefinicionPersonaje';
import { TipoAtaque } from './enums/TipoAtaque';
import { EventoPersonaje } from './eventos/EventoPersonaje';
import { TipoEventoPersonaje } from './enums/TipoEventoPersonaje';
import { EstadoBloqueando } from './estados/EstadoBloqueando';

/**
 * Luchador que controla una persona (diagrama de clases).
 * Carga energía chi al golpear y al recibir golpes; con la barra llena puede usar su especial.
 */
export class PersonajeJugable extends Personaje {
  static readonly CHI_MAXIMO = 100;

  private estiloKungFu: string;
  private energiaChi = 0;
  private colorSkin: string | null = null;

  constructor(definicion: DefinicionPersonaje) {
    super(definicion);
    this.estiloKungFu = definicion.estilo;
  }

  ejecutarAtaqueEspecial(objetivo: Combatiente): void {
    objetivo.recibirDano(this.calcularDano(this.obtenerAtaque(TipoAtaque.ESPECIAL)));
  }

  puedeUsarEspecial(): boolean {
    return this.energiaChi >= PersonajeJugable.CHI_MAXIMO;
  }

  obtenerCargaEspecial(): number {
    return this.energiaChi / PersonajeJugable.CHI_MAXIMO;
  }

  bloquear(): void {
    this.cambiarEstado(new EstadoBloqueando(this));
  }

  reiniciar(x: number, direccion: number, restaurarSalud = true): void {
    super.reiniciar(x, direccion, restaurarSalud);
    if (restaurarSalud) this.energiaChi = 0;
  }

  protected alIniciarAtaque(tipo: TipoAtaque): void {
    if (tipo === TipoAtaque.ESPECIAL) {
      this.energiaChi = 0;
      this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.CHI, this, 0));
      this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.ESPECIAL, this));
    }
  }

  protected alConectarGolpe(): void {
    this.sumarChi(14);
  }

  protected alRecibirGolpe(cantidad: number): void {
    this.sumarChi(cantidad * 0.8);
  }

  private sumarChi(cantidad: number): void {
    this.energiaChi = Math.min(PersonajeJugable.CHI_MAXIMO, this.energiaChi + cantidad);
    this.eventos.emitir(new EventoPersonaje(TipoEventoPersonaje.CHI, this, this.energiaChi));
  }

  aplicarSkin(colorHex: string | null): void {
    this.colorSkin = colorHex;
  }

  obtenerSkin(): string | null {
    return this.colorSkin;
  }

  obtenerEstilo(): string {
    return this.estiloKungFu;
  }

  obtenerEnergiaChi(): number {
    return this.energiaChi;
  }
}
