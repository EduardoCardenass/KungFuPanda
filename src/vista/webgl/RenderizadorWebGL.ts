import { ProgramaShader } from './ProgramaShader';
import { Camara2D } from './Camara2D';
import { ColorRGBA } from './ConversorColor';

/**
 * Dibuja todo el juego con WebGL2.
 * Usa un único cuadrado (dos triángulos) que el vertex shader escala, rota y ubica;
 * el fragment shader lo recorta como rectángulo, círculo o triángulo y le aplica degradado.
 */
export class RenderizadorWebGL {
  private static readonly SHADER_VERTICES = `#version 300 es
    in vec2 a_posicion;
    uniform vec2 u_centro;
    uniform vec2 u_tamano;
    uniform float u_angulo;
    uniform float u_anclaArriba;
    uniform vec4 u_camara;
    out vec2 v_uv;
    void main() {
      v_uv = a_posicion + 0.5;
      vec2 p = a_posicion * u_tamano;
      p.y -= u_anclaArriba * u_tamano.y * 0.5;
      float c = cos(u_angulo);
      float s = sin(u_angulo);
      p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + u_centro;
      gl_Position = vec4((p - u_camara.xy) / u_camara.zw, 0.0, 1.0);
    }`;

  private static readonly SHADER_FRAGMENTOS = `#version 300 es
    precision mediump float;
    in vec2 v_uv;
    uniform vec4 u_color;
    uniform vec4 u_colorAbajo;
    uniform int u_forma;
    out vec4 colorSalida;
    void main() {
      if (u_forma == 1) {
        vec2 d = v_uv - 0.5;
        if (dot(d, d) > 0.25) discard;
      } else if (u_forma == 2) {
        if (v_uv.y > 1.0 - abs(v_uv.x * 2.0 - 1.0)) discard;
      }
      colorSalida = mix(u_colorAbajo, u_color, v_uv.y);
    }`;

  private readonly gl: WebGL2RenderingContext;
  private readonly shader: ProgramaShader;
  private readonly vao: WebGLVertexArrayObject;

  constructor(private readonly lienzo: HTMLCanvasElement) {
    const gl = lienzo.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl) throw new Error('Tu navegador no soporta WebGL2.');
    this.gl = gl;
    this.shader = new ProgramaShader(gl, RenderizadorWebGL.SHADER_VERTICES, RenderizadorWebGL.SHADER_FRAGMENTOS);

    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    if (!vao || !buffer) throw new Error('No se pudieron crear los buffers de WebGL.');
    this.vao = vao;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW);
    const atributo = this.shader.atributo('a_posicion');
    gl.enableVertexAttribArray(atributo);
    gl.vertexAttribPointer(atributo, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  private redimensionar(): void {
    const proporcion = Math.min(window.devicePixelRatio || 1, 2);
    const ancho = Math.max(1, Math.floor(this.lienzo.clientWidth * proporcion));
    const alto = Math.max(1, Math.floor(this.lienzo.clientHeight * proporcion));
    if (this.lienzo.width !== ancho || this.lienzo.height !== alto) {
      this.lienzo.width = ancho;
      this.lienzo.height = alto;
    }
    this.gl.viewport(0, 0, ancho, alto);
  }

  /** Prepara un nuevo frame: ajusta tamaño, limpia la pantalla y fija la cámara. */
  iniciarFrame(camara: Camara2D): void {
    this.redimensionar();
    camara.aspecto = this.lienzo.width / this.lienzo.height;
    const gl = this.gl;
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.shader.usar();
    gl.bindVertexArray(this.vao);
    gl.uniform4fv(this.shader.uniforme('u_camara'), camara.valoresUniforme());
  }

  private dibujar(
    forma: number, x: number, y: number, ancho: number, alto: number,
    color: ColorRGBA, angulo: number, anclaArriba: boolean, colorAbajo?: ColorRGBA,
  ): void {
    const gl = this.gl;
    gl.uniform2f(this.shader.uniforme('u_centro'), x, y);
    gl.uniform2f(this.shader.uniforme('u_tamano'), ancho, alto);
    gl.uniform1f(this.shader.uniforme('u_angulo'), angulo);
    gl.uniform1f(this.shader.uniforme('u_anclaArriba'), anclaArriba ? 1 : 0);
    gl.uniform4fv(this.shader.uniforme('u_color'), color);
    gl.uniform4fv(this.shader.uniforme('u_colorAbajo'), colorAbajo ?? color);
    gl.uniform1i(this.shader.uniforme('u_forma'), forma);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** Rectángulo centrado en (x, y). Si se da colorAbajo, hace degradado vertical. */
  rectangulo(x: number, y: number, ancho: number, alto: number, color: ColorRGBA, angulo = 0, colorAbajo?: ColorRGBA): void {
    this.dibujar(0, x, y, ancho, alto, color, angulo, false, colorAbajo);
  }

  /** Rectángulo que cuelga desde (x, y) y gira alrededor de ese punto (brazos y piernas). */
  extremidad(x: number, y: number, grosor: number, largo: number, angulo: number, color: ColorRGBA): void {
    this.dibujar(0, x, y, grosor, largo, color, angulo, true);
  }

  circulo(x: number, y: number, radio: number, color: ColorRGBA): void {
    this.dibujar(1, x, y, radio * 2, radio * 2, color, 0, false);
  }

  elipse(x: number, y: number, ancho: number, alto: number, color: ColorRGBA, angulo = 0): void {
    this.dibujar(1, x, y, ancho, alto, color, angulo, false);
  }

  /** Triángulo con la punta hacia arriba; (x, y) es el centro de su caja. */
  triangulo(x: number, y: number, ancho: number, alto: number, color: ColorRGBA, colorAbajo?: ColorRGBA): void {
    this.dibujar(2, x, y, ancho, alto, color, 0, false, colorAbajo);
  }
}
