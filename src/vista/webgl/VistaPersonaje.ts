import { RenderizadorWebGL } from './RenderizadorWebGL';
import { Pose } from './Pose';
import { ColorRGBA, ConversorColor } from './ConversorColor';
import { Personaje } from '../../modelo/Personaje';
import { PersonajeJugable } from '../../modelo/PersonajeJugable';
import { Ataque } from '../../modelo/combate/Ataque';
import { TipoAtaque } from '../../modelo/enums/TipoAtaque';

/**
 * Dibuja un luchador como una figura articulada (cabeza, torso, brazos y piernas)
 * y la anima según el estado actual del personaje.
 * Las figuras son genéricas: se distinguen por colores, tamaño y complexión.
 */
export class VistaPersonaje {
  dibujar(r: RenderizadorWebGL, personaje: Personaje, tiempoGlobal: number): void {
    const def = personaje.obtenerDefinicion();
    const s = def.escala;
    const c = def.corpulencia;
    const pose = this.calcularPose(personaje, tiempoGlobal);
    const dir = personaje.obtenerDireccion();
    const base = personaje.posicion;

    // Colores (la skin comprada en la tienda reemplaza el traje)
    let piel = ConversorColor.desdeHex(def.paleta.piel);
    let torso = ConversorColor.desdeHex(def.paleta.torso);
    let ropa = ConversorColor.desdeHex(def.paleta.ropa);
    const acento = ConversorColor.desdeHex(def.paleta.acento);
    if (personaje instanceof PersonajeJugable && personaje.obtenerSkin()) {
      torso = ConversorColor.desdeHex(personaje.obtenerSkin()!);
      ropa = ConversorColor.oscurecer(torso, 0.4);
    }
    if (pose.destello) {
      piel = ConversorColor.aclarar(piel, 0.7);
      torso = ConversorColor.aclarar(torso, 0.7);
      ropa = ConversorColor.aclarar(ropa, 0.7);
    }
    const oscuro = (color: ColorRGBA) => ConversorColor.oscurecer(color, 0.25);

    // Sombra
    r.elipse(base.x, 0.02, 1.1 * s * Math.sqrt(c) / (1 + base.y * 0.3), 0.16, [0, 0, 0, 0.3]);

    // Aura cuando el especial está listo
    if (personaje.puedeUsarEspecial() && !personaje.estaDerrotado()) {
      const pulso = 0.18 + Math.sin(tiempoGlobal * 6) * 0.07;
      r.elipse(base.x, base.y + 1.0 * s, 1.5 * s * c, 2.4 * s, ConversorColor.conAlfa(acento, pulso));
    }

    const rot = pose.rotacionCuerpo;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const punto = (lx: number, ly: number): [number, number] => {
      const x = lx * cosR - ly * sinR;
      const y = lx * sinR + ly * cosR;
      return [base.x + dir * x, base.y + y + pose.elevacion];
    };
    const angulo = (a: number) => dir * (a + rot);

    const incl = pose.inclinacion;
    const caderaY = 0.85 * s + pose.agachado;
    const sobreTorso = (distancia: number, lateral = 0): [number, number] => [
      -Math.sin(incl) * distancia + Math.cos(incl) * lateral,
      caderaY + Math.cos(incl) * distancia + Math.sin(incl) * lateral,
    ];
    const largoPierna = 0.85 * s;
    const grosorPierna = 0.24 * s * Math.sqrt(c);
    const largoBrazo = 0.68 * s;
    const grosorBrazo = 0.17 * s * Math.sqrt(c);

    const pierna = (lateral: number, ang: number, color: ColorRGBA) => {
      const [x, y] = punto(lateral, caderaY);
      r.extremidad(x, y, grosorPierna, largoPierna, angulo(ang), color);
      const [px, py] = punto(lateral + Math.sin(ang) * largoPierna, caderaY - Math.cos(ang) * largoPierna);
      r.elipse(px + dir * 0.06 * s, py, 0.3 * s, 0.13 * s, ConversorColor.oscurecer(color, 0.3), angulo(ang));
    };
    const brazo = (lateral: number, ang: number, color: ColorRGBA) => {
      const [hx, hy] = sobreTorso(0.7 * s, lateral);
      const [x, y] = punto(hx, hy);
      r.extremidad(x, y, grosorBrazo, largoBrazo, angulo(ang + incl), color);
      const a = ang + incl;
      const [mx, my] = punto(hx + Math.sin(a) * largoBrazo, hy - Math.cos(a) * largoBrazo);
      r.circulo(mx, my, 0.1 * s, oscuro(piel));
      return [mx, my] as [number, number];
    };

    // Extremidades traseras (más oscuras)
    brazo(-0.12 * s * c, pose.brazoTrasero, oscuro(piel));
    pierna(-0.08 * s * c, pose.piernaTrasera, oscuro(ropa));
    pierna(0.08 * s * c, pose.piernaDelantera, ropa);

    // Torso y cinturón
    const [tx, ty] = punto(...sobreTorso(0.38 * s));
    r.rectangulo(tx, ty, 0.5 * s * c, 0.8 * s, torso, angulo(incl));
    const [cx, cy] = punto(...sobreTorso(0.1 * s));
    r.rectangulo(cx, cy, 0.54 * s * c, 0.11 * s, acento, angulo(incl));

    // Cabeza
    const cabeza = sobreTorso(1.0 * s);
    const [kx, ky] = punto(...cabeza);
    const [o1x, o1y] = punto(cabeza[0] - 0.13 * s, cabeza[1] + 0.2 * s);
    const [o2x, o2y] = punto(cabeza[0] + 0.1 * s, cabeza[1] + 0.21 * s);
    r.circulo(o1x, o1y, 0.08 * s, oscuro(piel));
    r.circulo(o2x, o2y, 0.08 * s, piel);
    r.circulo(kx, ky, 0.25 * s, piel);
    const [bx, by] = punto(cabeza[0], cabeza[1] + 0.08 * s);
    r.rectangulo(bx, by, 0.52 * s, 0.08 * s, acento, angulo(incl));
    const [ox, oy] = punto(cabeza[0] + 0.13 * s, cabeza[1] - 0.01 * s);
    r.circulo(ox, oy, personaje.estaDerrotado() ? 0.02 * s : 0.045 * s, [0.08, 0.06, 0.05, 1]);

    // Brazo delantero (encima del torso) y efecto del especial
    const [mano1, mano2] = brazo(0.12 * s * c, pose.brazoDelantero, piel);
    if (pose.cargaEspecial > 0) {
      const radio = 0.5 * pose.cargaEspecial * s;
      r.circulo(mano1, mano2, radio * 1.6, ConversorColor.conAlfa(acento, 0.25));
      r.circulo(mano1, mano2, radio, ConversorColor.conAlfa(acento, 0.75));
      r.circulo(mano1, mano2, radio * 0.45, [1, 1, 1, 0.9]);
    }
  }

  private extension(ataque: Ataque, t: number): number {
    if (t < ataque.arranque) return (t / ataque.arranque) * 0.35;
    if (t < ataque.arranque + ataque.activo) return 1;
    return Math.max(0, 1 - (t - ataque.arranque - ataque.activo) / ataque.recuperacion);
  }

  calcularPose(personaje: Personaje, tiempoGlobal: number): Pose {
    const pose = new Pose();
    const estado = personaje.obtenerEstado();
    const t = estado.obtenerTiempo();

    switch (estado.obtenerNombre()) {
      case 'quieto': {
        pose.agachado = Math.sin(tiempoGlobal * 3.2) * 0.025 - 0.03;
        break;
      }
      case 'caminando': {
        const paso = Math.sin(t * 10);
        pose.piernaDelantera = 0.45 * paso;
        pose.piernaTrasera = -0.45 * paso;
        pose.brazoDelantero = 0.9 + 0.15 * paso;
        pose.brazoTrasero = 0.6 - 0.15 * paso;
        pose.agachado = -Math.abs(paso) * 0.04;
        break;
      }
      case 'saltando': {
        pose.piernaDelantera = 1.1;
        pose.piernaTrasera = 0.25;
        pose.brazoDelantero = 2.2;
        pose.brazoTrasero = 1.6;
        break;
      }
      case 'atacando': {
        const ataque = personaje.obtenerAtaqueActual();
        if (!ataque) break;
        const e = this.extension(ataque, t);
        if (ataque.tipo === TipoAtaque.PUNO) {
          pose.brazoDelantero = 0.9 + (1.62 - 0.9) * e;
          pose.inclinacion = -0.18 * e;
          pose.piernaDelantera = 0.35;
          pose.piernaTrasera = -0.35;
        } else if (ataque.tipo === TipoAtaque.PATADA) {
          pose.piernaDelantera = 0.28 + (1.5 - 0.28) * e;
          pose.piernaTrasera = -0.1;
          pose.inclinacion = 0.32 * e;
          pose.brazoDelantero = 1.3;
          pose.brazoTrasero = 0.2;
        } else {
          pose.brazoDelantero = 0.9 + (1.57 - 0.9) * e;
          pose.brazoTrasero = 0.6 + (1.4 - 0.6) * e;
          pose.inclinacion = -0.12 * e;
          pose.piernaDelantera = 0.5 * e;
          pose.piernaTrasera = -0.4 * e;
          pose.cargaEspecial = e;
        }
        break;
      }
      case 'bloqueando': {
        pose.brazoDelantero = 2.5;
        pose.brazoTrasero = 2.2;
        pose.agachado = -0.1;
        pose.inclinacion = -0.06;
        break;
      }
      case 'aturdido': {
        pose.inclinacion = 0.35;
        pose.brazoDelantero = -0.4;
        pose.brazoTrasero = -0.7;
        pose.piernaDelantera = 0.1;
        pose.piernaTrasera = -0.25;
        pose.destello = t < 0.09;
        break;
      }
      case 'derrotado': {
        const k = Math.min(1, t / 0.45);
        pose.rotacionCuerpo = 1.45 * k;
        pose.brazoDelantero = 0.5 + 2.1 * k;
        pose.brazoTrasero = 0.4 + 2.3 * k;
        pose.piernaDelantera = 0.2;
        pose.piernaTrasera = -0.1;
        break;
      }
      case 'victoria': {
        pose.brazoDelantero = 2.95;
        pose.brazoTrasero = 0.5;
        pose.elevacion = Math.abs(Math.sin(t * 6)) * 0.15;
        break;
      }
    }
    return pose;
  }
}
