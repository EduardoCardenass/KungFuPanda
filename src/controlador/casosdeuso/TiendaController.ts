import { VistaTienda } from '../../vista/pantallas/VistaTienda';
import { NavegacionController } from '../NavegacionController';
import { GuardadoController } from '../GuardadoController';
import { AudioController } from '../AudioController';
import { JuegoController } from '../JuegoController';
import { CatalogoAccesorios } from '../../modelo/catalogos/CatalogoAccesorios';
import { Usuario } from '../../modelo/Usuario';

/** CASO DE USO 3: Gestionar Accesorios (comprar y equipar skins y títulos). */
export class TiendaController {
  constructor(
    private readonly vista: VistaTienda,
    private readonly navegacion: NavegacionController,
    private readonly guardado: GuardadoController,
    private readonly audio: AudioController,
    private readonly alVolver: () => void,
  ) {
    vista.alComprar = (id) => this.comprarAccesorio(id);
    vista.alEquipar = (id) => this.equiparAccesorio(id);
    vista.alVolver = () => this.alVolver();
  }

  private usuario(): Usuario | null {
    return JuegoController.obtenerInstancia().obtenerUsuario();
  }

  abrir(): void {
    this.vista.mostrarMensaje('');
    this.renderizar();
    this.navegacion.mostrar('tienda');
  }

  comprarAccesorio(id: number): void {
    const usuario = this.usuario();
    const accesorio = CatalogoAccesorios.obtener(id);
    if (!usuario || !accesorio) return;
    const perfil = usuario.obtenerPerfil();
    if (perfil.tieneAccesorio(accesorio)) {
      this.vista.mostrarMensaje('Ya tienes ese accesorio.');
      return;
    }
    if (!perfil.gastarMonedas(accesorio.obtenerPrecio())) {
      this.audio.reproducir('error');
      this.vista.mostrarMensaje('No tienes suficientes monedas. ¡Gana peleas para conseguir más!', true);
      return;
    }
    perfil.adquirirAccesorio(accesorio);
    perfil.equiparAccesorio(accesorio);
    this.guardado.guardarUsuario(usuario);
    this.audio.reproducir('compra');
    this.vista.mostrarMensaje(`¡Compraste «${accesorio.obtenerNombre()}»! Ya está equipado.`);
    this.renderizar();
  }

  equiparAccesorio(id: number): void {
    const usuario = this.usuario();
    const accesorio = CatalogoAccesorios.obtener(id);
    if (!usuario || !accesorio) return;
    const perfil = usuario.obtenerPerfil();
    if (!perfil.equiparAccesorio(accesorio)) return;
    this.guardado.guardarUsuario(usuario);
    this.vista.mostrarMensaje(perfil.estaEquipado(accesorio)
      ? `«${accesorio.obtenerNombre()}» equipado.`
      : `«${accesorio.obtenerNombre()}» quitado.`);
    this.renderizar();
  }

  private renderizar(): void {
    const usuario = this.usuario();
    if (usuario) this.vista.renderizar(CatalogoAccesorios.obtenerTodos(), usuario.obtenerPerfil());
  }
}
