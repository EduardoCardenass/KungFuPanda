import { AccesorioTienda } from './AccesorioTienda';
import { TipoAccesorio } from './enums/TipoAccesorio';
import { CatalogoAccesorios } from './catalogos/CatalogoAccesorios';

/** Progreso del jugador (diagrama de clases): monedas, récord, capítulos y accesorios. */
export class PerfilJugador {
  private monedas = 100;
  private victorias = 0;
  private derrotas = 0;
  private experiencia = 0;
  private capituloMaximo = 1;
  private accesoriosAdquiridos: AccesorioTienda[] = [];
  private skinEquipada: AccesorioTienda | null = null;
  private tituloEquipado: AccesorioTienda | null = null;

  static desdeJSON(datos: unknown): PerfilJugador {
    const perfil = new PerfilJugador();
    if (!datos || typeof datos !== 'object') return perfil;
    const d = datos as Record<string, unknown>;
    const numero = (valor: unknown, defecto: number) => (typeof valor === 'number' ? valor : defecto);
    perfil.monedas = numero(d.monedas, 100);
    perfil.victorias = numero(d.victorias, 0);
    perfil.derrotas = numero(d.derrotas, 0);
    perfil.experiencia = numero(d.experiencia, 0);
    perfil.capituloMaximo = numero(d.capituloMaximo, 1);
    const ids = Array.isArray(d.accesorios) ? d.accesorios : [];
    perfil.accesoriosAdquiridos = ids
      .map((id) => CatalogoAccesorios.obtener(Number(id)))
      .filter((a): a is AccesorioTienda => a !== undefined);
    perfil.skinEquipada = perfil.buscarAdquirido(d.skin);
    perfil.tituloEquipado = perfil.buscarAdquirido(d.titulo);
    return perfil;
  }

  private buscarAdquirido(id: unknown): AccesorioTienda | null {
    if (typeof id !== 'number') return null;
    return this.accesoriosAdquiridos.find((a) => a.obtenerId() === id) ?? null;
  }

  agregarMonedas(cantidad: number): void {
    this.monedas += Math.max(0, Math.round(cantidad));
  }

  /** Descuenta monedas si alcanzan. Devuelve false si no hay suficientes. */
  gastarMonedas(cantidad: number): boolean {
    if (cantidad > this.monedas) return false;
    this.monedas -= cantidad;
    return true;
  }

  adquirirAccesorio(accesorio: AccesorioTienda): void {
    if (!this.tieneAccesorio(accesorio)) this.accesoriosAdquiridos.push(accesorio);
  }

  tieneAccesorio(accesorio: AccesorioTienda): boolean {
    return this.accesoriosAdquiridos.some((a) => a.obtenerId() === accesorio.obtenerId());
  }

  /** Equipa el accesorio; si ya estaba equipado, lo quita. */
  equiparAccesorio(accesorio: AccesorioTienda): boolean {
    if (!this.tieneAccesorio(accesorio)) return false;
    if (accesorio.obtenerTipo() === TipoAccesorio.SKIN) {
      this.skinEquipada = this.estaEquipado(accesorio) ? null : accesorio;
    } else {
      this.tituloEquipado = this.estaEquipado(accesorio) ? null : accesorio;
    }
    return true;
  }

  estaEquipado(accesorio: AccesorioTienda): boolean {
    const id = accesorio.obtenerId();
    return this.skinEquipada?.obtenerId() === id || this.tituloEquipado?.obtenerId() === id;
  }

  registrarResultado(victoria: boolean): void {
    if (victoria) {
      this.victorias++;
      this.experiencia += 50;
    } else {
      this.derrotas++;
      this.experiencia += 15;
    }
  }

  desbloquearCapitulo(numero: number): void {
    this.capituloMaximo = Math.max(this.capituloMaximo, numero);
  }

  obtenerNivel(): number {
    return Math.floor(this.experiencia / 150) + 1;
  }

  obtenerMonedas(): number { return this.monedas; }
  obtenerVictorias(): number { return this.victorias; }
  obtenerDerrotas(): number { return this.derrotas; }
  obtenerExperiencia(): number { return this.experiencia; }
  obtenerCapituloMaximo(): number { return this.capituloMaximo; }
  obtenerSkinEquipada(): AccesorioTienda | null { return this.skinEquipada; }
  obtenerTituloEquipado(): AccesorioTienda | null { return this.tituloEquipado; }

  toJSON(): object {
    return {
      monedas: this.monedas,
      victorias: this.victorias,
      derrotas: this.derrotas,
      experiencia: this.experiencia,
      capituloMaximo: this.capituloMaximo,
      accesorios: this.accesoriosAdquiridos.map((a) => a.obtenerId()),
      skin: this.skinEquipada?.obtenerId() ?? null,
      titulo: this.tituloEquipado?.obtenerId() ?? null,
    };
  }
}
