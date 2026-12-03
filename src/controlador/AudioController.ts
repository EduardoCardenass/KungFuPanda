import { Configuracion } from '../modelo/datos/Configuracion';

export type Sonido = 'golpe' | 'bloqueo' | 'ko' | 'especial' | 'menu' | 'compra' | 'error' | 'gong';

/**
 * PATRÓN SINGLETON.
 * Genera todos los sonidos y la música con Web Audio (sin archivos externos).
 * La música es una melodía pentatónica procedural.
 */
export class AudioController {
  private static instancia: AudioController | null = null;
  private static readonly ESCALA = [0, 2, 4, 7, 9, 12, 14, 16];

  private contexto: AudioContext | null = null;
  private salidaEfectos: GainNode | null = null;
  private salidaMusica: GainNode | null = null;
  private ruido: AudioBuffer | null = null;
  private volumenEfectos = 0.8;
  private volumenMusica = 0.4;
  private intervaloMusica: number | null = null;
  private paso = 0;
  private nota = 2;
  private modoPelea = false;

  private constructor() {}

  static obtenerInstancia(): AudioController {
    if (!AudioController.instancia) AudioController.instancia = new AudioController();
    return AudioController.instancia;
  }

  /** Los navegadores solo permiten sonido después de una interacción del usuario. */
  desbloquear(): void {
    const ctx = this.obtenerContexto();
    if (ctx && this.intervaloMusica === null) this.iniciarMusica();
  }

  private obtenerContexto(): AudioContext | null {
    if (!this.contexto) {
      try {
        this.contexto = new AudioContext();
      } catch {
        return null;
      }
      const ctx = this.contexto;
      this.salidaEfectos = ctx.createGain();
      this.salidaMusica = ctx.createGain();
      this.salidaEfectos.connect(ctx.destination);
      this.salidaMusica.connect(ctx.destination);
      this.ruido = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const datos = this.ruido.getChannelData(0);
      for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
      this.aplicarVolumenes();
    }
    if (this.contexto.state === 'suspended') void this.contexto.resume();
    return this.contexto;
  }

  aplicarConfiguracion(configuracion: Configuracion): void {
    this.volumenEfectos = configuracion.obtenerVolumenEfectos();
    this.volumenMusica = configuracion.obtenerVolumenMusica();
    this.aplicarVolumenes();
  }

  private aplicarVolumenes(): void {
    if (this.salidaEfectos) this.salidaEfectos.gain.value = this.volumenEfectos * 0.6;
    if (this.salidaMusica) this.salidaMusica.gain.value = this.volumenMusica * 0.35;
  }

  establecerModoPelea(enPelea: boolean): void {
    if (this.modoPelea === enPelea) return;
    this.modoPelea = enPelea;
    if (this.intervaloMusica !== null) {
      window.clearInterval(this.intervaloMusica);
      this.intervaloMusica = null;
      this.iniciarMusica();
    }
  }

  private iniciarMusica(): void {
    const intervalo = this.modoPelea ? 170 : 300;
    this.intervaloMusica = window.setInterval(() => this.tocarPasoMusica(), intervalo);
  }

  private tocarPasoMusica(): void {
    const ctx = this.contexto;
    if (!ctx || !this.salidaMusica || this.volumenMusica <= 0) return;
    this.paso++;
    if (this.paso % 4 === 0) this.tono(70, 0.25, 'sine', 0.5, this.salidaMusica, 40);
    if (this.modoPelea && this.paso % 2 === 1) this.tono(110, 0.12, 'triangle', 0.18, this.salidaMusica, 60);
    if (Math.random() < (this.modoPelea ? 0.75 : 0.55)) {
      this.nota = Math.max(0, Math.min(AudioController.ESCALA.length - 1, this.nota + Math.floor(Math.random() * 5) - 2));
      const frecuencia = 293.66 * Math.pow(2, AudioController.ESCALA[this.nota] / 12);
      this.tono(frecuencia, 0.35, 'triangle', 0.35, this.salidaMusica);
    }
  }

  private tono(
    frecuencia: number, duracion: number, forma: OscillatorType, volumen: number,
    salida: AudioNode, frecuenciaFinal?: number,
  ): void {
    const ctx = this.contexto;
    if (!ctx) return;
    const ahora = ctx.currentTime;
    const oscilador = ctx.createOscillator();
    const ganancia = ctx.createGain();
    oscilador.type = forma;
    oscilador.frequency.setValueAtTime(frecuencia, ahora);
    if (frecuenciaFinal) oscilador.frequency.exponentialRampToValueAtTime(frecuenciaFinal, ahora + duracion);
    ganancia.gain.setValueAtTime(volumen, ahora);
    ganancia.gain.exponentialRampToValueAtTime(0.001, ahora + duracion);
    oscilador.connect(ganancia).connect(salida);
    oscilador.start(ahora);
    oscilador.stop(ahora + duracion + 0.02);
  }

  private chasquido(duracion: number, volumen: number, frecuenciaFiltro: number): void {
    const ctx = this.contexto;
    if (!ctx || !this.ruido || !this.salidaEfectos) return;
    const ahora = ctx.currentTime;
    const fuente = ctx.createBufferSource();
    fuente.buffer = this.ruido;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = frecuenciaFiltro;
    const ganancia = ctx.createGain();
    ganancia.gain.setValueAtTime(volumen, ahora);
    ganancia.gain.exponentialRampToValueAtTime(0.001, ahora + duracion);
    fuente.connect(filtro).connect(ganancia).connect(this.salidaEfectos);
    fuente.start(ahora);
    fuente.stop(ahora + duracion + 0.02);
  }

  reproducir(sonido: Sonido): void {
    if (!this.obtenerContexto() || !this.salidaEfectos) return;
    const salida = this.salidaEfectos;
    switch (sonido) {
      case 'golpe':
        this.chasquido(0.09, 0.9, 1800);
        this.tono(140, 0.12, 'sine', 0.9, salida, 50);
        break;
      case 'bloqueo':
        this.tono(900, 0.06, 'square', 0.25, salida, 600);
        this.chasquido(0.05, 0.4, 4000);
        break;
      case 'ko':
        this.tono(420, 0.7, 'sine', 0.8, salida, 50);
        this.chasquido(0.3, 0.7, 900);
        break;
      case 'especial':
        this.tono(220, 0.35, 'sawtooth', 0.35, salida, 880);
        this.chasquido(0.2, 0.6, 2500);
        break;
      case 'menu':
        this.tono(660, 0.06, 'triangle', 0.4, salida);
        break;
      case 'compra':
        this.tono(880, 0.12, 'triangle', 0.5, salida);
        window.setTimeout(() => this.tono(1320, 0.2, 'triangle', 0.5, salida), 90);
        break;
      case 'error':
        this.tono(200, 0.18, 'square', 0.3, salida, 150);
        break;
      case 'gong':
        this.tono(180, 1.4, 'sine', 0.7, salida, 170);
        this.tono(271, 1.0, 'sine', 0.35, salida, 260);
        break;
    }
  }
}
