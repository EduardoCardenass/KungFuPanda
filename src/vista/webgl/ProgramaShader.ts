/** Compila y enlaza un programa de shaders WebGL2 y guarda las ubicaciones de sus uniforms. */
export class ProgramaShader {
  readonly programa: WebGLProgram;
  private readonly ubicaciones = new Map<string, WebGLUniformLocation | null>();

  constructor(private readonly gl: WebGL2RenderingContext, fuenteVertices: string, fuenteFragmentos: string) {
    const vertices = this.compilar(gl.VERTEX_SHADER, fuenteVertices);
    const fragmentos = this.compilar(gl.FRAGMENT_SHADER, fuenteFragmentos);
    const programa = gl.createProgram();
    if (!programa) throw new Error('No se pudo crear el programa WebGL');
    gl.attachShader(programa, vertices);
    gl.attachShader(programa, fragmentos);
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
      throw new Error('Error al enlazar shaders: ' + gl.getProgramInfoLog(programa));
    }
    this.programa = programa;
  }

  private compilar(tipo: number, fuente: string): WebGLShader {
    const shader = this.gl.createShader(tipo);
    if (!shader) throw new Error('No se pudo crear el shader');
    this.gl.shaderSource(shader, fuente);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      throw new Error('Error al compilar shader: ' + this.gl.getShaderInfoLog(shader));
    }
    return shader;
  }

  usar(): void {
    this.gl.useProgram(this.programa);
  }

  uniforme(nombre: string): WebGLUniformLocation | null {
    if (!this.ubicaciones.has(nombre)) {
      this.ubicaciones.set(nombre, this.gl.getUniformLocation(this.programa, nombre));
    }
    return this.ubicaciones.get(nombre) ?? null;
  }

  atributo(nombre: string): number {
    return this.gl.getAttribLocation(this.programa, nombre);
  }
}
