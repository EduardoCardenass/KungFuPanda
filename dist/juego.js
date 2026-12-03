"use strict";
(() => {
  // src/modelo/Escenario.ts
  var Escenario = class {
    constructor(idEscenario, nombre, tema, anchoMundo = 18) {
      this.idEscenario = idEscenario;
      this.nombre = nombre;
      this.tema = tema;
      this.anchoMundo = anchoMundo;
    }
    obtenerId() {
      return this.idEscenario;
    }
    obtenerNombre() {
      return this.nombre;
    }
    obtenerTema() {
      return this.tema;
    }
    /** Coordenada x máxima (en valor absoluto) a la que puede llegar un luchador. */
    obtenerLimite() {
      return this.anchoMundo / 2 - 0.6;
    }
  };

  // src/modelo/catalogos/CatalogoEscenarios.ts
  var _CatalogoEscenarios = class _CatalogoEscenarios {
    static obtenerTodos() {
      return [..._CatalogoEscenarios.escenarios];
    }
    static obtener(id) {
      return _CatalogoEscenarios.escenarios.find((e) => e.obtenerId() === id) ?? _CatalogoEscenarios.escenarios[0];
    }
  };
  _CatalogoEscenarios.escenarios = [
    new Escenario(1, "Valle de la Paz", "valle"),
    new Escenario(2, "Prisi\xF3n de Chorh-Gom", "prision"),
    new Escenario(3, "Ciudad Gongmen", "gongmen"),
    new Escenario(4, "Palacio de Jade", "palacio"),
    new Escenario(5, "Reino de los Esp\xEDritus", "espiritus")
  ];
  var CatalogoEscenarios = _CatalogoEscenarios;

  // src/vista/webgl/ProgramaShader.ts
  var ProgramaShader = class {
    constructor(gl, fuenteVertices, fuenteFragmentos) {
      this.gl = gl;
      this.ubicaciones = /* @__PURE__ */ new Map();
      const vertices = this.compilar(gl.VERTEX_SHADER, fuenteVertices);
      const fragmentos = this.compilar(gl.FRAGMENT_SHADER, fuenteFragmentos);
      const programa = gl.createProgram();
      if (!programa) throw new Error("No se pudo crear el programa WebGL");
      gl.attachShader(programa, vertices);
      gl.attachShader(programa, fragmentos);
      gl.linkProgram(programa);
      if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
        throw new Error("Error al enlazar shaders: " + gl.getProgramInfoLog(programa));
      }
      this.programa = programa;
    }
    compilar(tipo, fuente) {
      const shader = this.gl.createShader(tipo);
      if (!shader) throw new Error("No se pudo crear el shader");
      this.gl.shaderSource(shader, fuente);
      this.gl.compileShader(shader);
      if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
        throw new Error("Error al compilar shader: " + this.gl.getShaderInfoLog(shader));
      }
      return shader;
    }
    usar() {
      this.gl.useProgram(this.programa);
    }
    uniforme(nombre) {
      if (!this.ubicaciones.has(nombre)) {
        this.ubicaciones.set(nombre, this.gl.getUniformLocation(this.programa, nombre));
      }
      return this.ubicaciones.get(nombre) ?? null;
    }
    atributo(nombre) {
      return this.gl.getAttribLocation(this.programa, nombre);
    }
  };

  // src/vista/webgl/RenderizadorWebGL.ts
  var _RenderizadorWebGL = class _RenderizadorWebGL {
    constructor(lienzo) {
      this.lienzo = lienzo;
      const gl = lienzo.getContext("webgl2", { antialias: true, alpha: false });
      if (!gl) throw new Error("Tu navegador no soporta WebGL2.");
      this.gl = gl;
      this.shader = new ProgramaShader(gl, _RenderizadorWebGL.SHADER_VERTICES, _RenderizadorWebGL.SHADER_FRAGMENTOS);
      const vao = gl.createVertexArray();
      const buffer = gl.createBuffer();
      if (!vao || !buffer) throw new Error("No se pudieron crear los buffers de WebGL.");
      this.vao = vao;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW);
      const atributo = this.shader.atributo("a_posicion");
      gl.enableVertexAttribArray(atributo);
      gl.vertexAttribPointer(atributo, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
    redimensionar() {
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
    iniciarFrame(camara) {
      this.redimensionar();
      camara.aspecto = this.lienzo.width / this.lienzo.height;
      const gl = this.gl;
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.shader.usar();
      gl.bindVertexArray(this.vao);
      gl.uniform4fv(this.shader.uniforme("u_camara"), camara.valoresUniforme());
    }
    dibujar(forma, x, y, ancho, alto, color, angulo, anclaArriba, colorAbajo) {
      const gl = this.gl;
      gl.uniform2f(this.shader.uniforme("u_centro"), x, y);
      gl.uniform2f(this.shader.uniforme("u_tamano"), ancho, alto);
      gl.uniform1f(this.shader.uniforme("u_angulo"), angulo);
      gl.uniform1f(this.shader.uniforme("u_anclaArriba"), anclaArriba ? 1 : 0);
      gl.uniform4fv(this.shader.uniforme("u_color"), color);
      gl.uniform4fv(this.shader.uniforme("u_colorAbajo"), colorAbajo ?? color);
      gl.uniform1i(this.shader.uniforme("u_forma"), forma);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    /** Rectángulo centrado en (x, y). Si se da colorAbajo, hace degradado vertical. */
    rectangulo(x, y, ancho, alto, color, angulo = 0, colorAbajo) {
      this.dibujar(0, x, y, ancho, alto, color, angulo, false, colorAbajo);
    }
    /** Rectángulo que cuelga desde (x, y) y gira alrededor de ese punto (brazos y piernas). */
    extremidad(x, y, grosor, largo, angulo, color) {
      this.dibujar(0, x, y, grosor, largo, color, angulo, true);
    }
    circulo(x, y, radio, color) {
      this.dibujar(1, x, y, radio * 2, radio * 2, color, 0, false);
    }
    elipse(x, y, ancho, alto, color, angulo = 0) {
      this.dibujar(1, x, y, ancho, alto, color, angulo, false);
    }
    /** Triángulo con la punta hacia arriba; (x, y) es el centro de su caja. */
    triangulo(x, y, ancho, alto, color, colorAbajo) {
      this.dibujar(2, x, y, ancho, alto, color, 0, false, colorAbajo);
    }
  };
  _RenderizadorWebGL.SHADER_VERTICES = `#version 300 es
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
  _RenderizadorWebGL.SHADER_FRAGMENTOS = `#version 300 es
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
  var RenderizadorWebGL = _RenderizadorWebGL;

  // src/vista/webgl/ConversorColor.ts
  var ConversorColor = class _ConversorColor {
    static desdeHex(hex, alfa = 1) {
      const limpio = hex.replace("#", "");
      const valor = parseInt(limpio.length === 3 ? limpio.split("").map((c) => c + c).join("") : limpio, 16);
      return [(valor >> 16 & 255) / 255, (valor >> 8 & 255) / 255, (valor & 255) / 255, alfa];
    }
    static mezclar(a, b, t) {
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
    }
    static oscurecer(c, factor) {
      return [c[0] * (1 - factor), c[1] * (1 - factor), c[2] * (1 - factor), c[3]];
    }
    static aclarar(c, factor) {
      return _ConversorColor.mezclar(c, [1, 1, 1, c[3]], factor);
    }
    static conAlfa(c, alfa) {
      return [c[0], c[1], c[2], alfa];
    }
  };

  // src/vista/webgl/TemaVisual.ts
  var _TemaVisual = class _TemaVisual {
    constructor(cieloArriba, cieloAbajo, astro, montanaLejos, montanaCerca, sueloArriba, sueloAbajo, decoracionPrincipal, decoracionSecundaria, tipoDecoracion) {
      this.cieloArriba = cieloArriba;
      this.cieloAbajo = cieloAbajo;
      this.astro = astro;
      this.montanaLejos = montanaLejos;
      this.montanaCerca = montanaCerca;
      this.sueloArriba = sueloArriba;
      this.sueloAbajo = sueloAbajo;
      this.decoracionPrincipal = decoracionPrincipal;
      this.decoracionSecundaria = decoracionSecundaria;
      this.tipoDecoracion = tipoDecoracion;
    }
    static obtener(tema) {
      if (_TemaVisual.temas.size === 0) _TemaVisual.cargar();
      return _TemaVisual.temas.get(tema) ?? _TemaVisual.temas.get("valle");
    }
    static cargar() {
      const h = ConversorColor.desdeHex;
      _TemaVisual.temas.set("valle", new _TemaVisual(
        h("#7fb8e6"),
        h("#f7d9b0"),
        h("#fff3c4"),
        h("#9db7a8"),
        h("#6f9a6a"),
        h("#c9a878"),
        h("#8a6a46"),
        h("#d23c2f"),
        h("#f2a7c3"),
        "valle"
      ));
      _TemaVisual.temas.set("prision", new _TemaVisual(
        h("#1d2433"),
        h("#46526b"),
        h("#dfe6f2"),
        h("#3a4256"),
        h("#2b3040"),
        h("#5b5f6b"),
        h("#2f323a"),
        h("#ff9a3c"),
        h("#6c7080"),
        "prision"
      ));
      _TemaVisual.temas.set("gongmen", new _TemaVisual(
        h("#3b2453"),
        h("#e0784a"),
        h("#ffe2a8"),
        h("#5a3560"),
        h("#3a2140"),
        h("#8a5a3a"),
        h("#4a2e1e"),
        h("#e0362c"),
        h("#2a1630"),
        "gongmen"
      ));
      _TemaVisual.temas.set("palacio", new _TemaVisual(
        h("#f2c46b"),
        h("#fbe9c4"),
        h("#fff8e0"),
        h("#d8a95a"),
        h("#b07a3a"),
        h("#9b3b2c"),
        h("#5e2018"),
        h("#b8312b"),
        h("#e8b93a"),
        "palacio"
      ));
      _TemaVisual.temas.set("espiritus", new _TemaVisual(
        h("#0f3b33"),
        h("#5fc7a0"),
        h("#d8fff0"),
        h("#2a6b5a"),
        h("#1d5045"),
        h("#3f8f74"),
        h("#174538"),
        h("#7ff0c4"),
        h("#9aa89f"),
        "espiritus"
      ));
    }
  };
  _TemaVisual.temas = /* @__PURE__ */ new Map();
  var TemaVisual = _TemaVisual;

  // src/vista/webgl/VistaEscenario.ts
  var VistaEscenario = class {
    dibujar(r, escenario, camara, tiempo) {
      const tema = TemaVisual.obtener(escenario.obtenerTema());
      const cx = camara.centroX;
      const ancho = camara.mitadAncho() * 2 + 4;
      r.rectangulo(cx, camara.centroY, ancho, camara.mitadAlto * 2 + 4, tema.cieloArriba, 0, tema.cieloAbajo);
      r.circulo(cx * 0.92 + 3.5, 4.9, 1.2, ConversorColor.conAlfa(tema.astro, 0.25));
      r.circulo(cx * 0.92 + 3.5, 4.9, 0.75, tema.astro);
      for (let i = -6; i <= 6; i++) {
        const x = i * 3.4 + cx * 0.75;
        const alto = 2.8 + (i * 37 % 5 + 5) % 5 * 0.35;
        r.triangulo(x, alto / 2 + 0.2, 5, alto, tema.montanaLejos);
      }
      for (let i = -7; i <= 7; i++) {
        const x = i * 2.7 + 1.2 + cx * 0.5;
        const alto = 1.7 + (i * 53 % 4 + 4) % 4 * 0.3;
        r.triangulo(x, alto / 2, 3.8, alto, tema.montanaCerca);
      }
      switch (tema.tipoDecoracion) {
        case "prision":
          this.decorarPrision(r, tema, tiempo);
          break;
        case "gongmen":
          this.decorarGongmen(r, tema, cx, tiempo);
          break;
        case "palacio":
          this.decorarPalacio(r, tema);
          break;
        case "espiritus":
          this.decorarEspiritus(r, tema, cx, tiempo);
          break;
        default:
          this.decorarValle(r, tema, cx, tiempo);
      }
      r.rectangulo(0, -2, 80, 4, tema.sueloArriba, 0, tema.sueloAbajo);
      r.rectangulo(0, 0.02, 80, 0.07, ConversorColor.oscurecer(tema.sueloArriba, 0.3));
      for (let x = -24; x <= 24; x += 1.6) {
        r.rectangulo(x, -0.45, 0.04, 0.9, ConversorColor.conAlfa(ConversorColor.oscurecer(tema.sueloAbajo, 0.3), 0.35));
      }
    }
    farolillos(r, color, y, separacion, tiempo) {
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
    decorarValle(r, tema, cx, tiempo) {
      for (const base of [-8, -3.2, 4.6, 9.4]) {
        const x = base + cx * 0.2;
        r.rectangulo(x, 0.9, 0.2, 1.8, [0.4, 0.27, 0.17, 1]);
        r.circulo(x - 0.45, 1.95, 0.6, tema.decoracionSecundaria);
        r.circulo(x + 0.45, 2, 0.55, ConversorColor.aclarar(tema.decoracionSecundaria, 0.15));
        r.circulo(x, 2.45, 0.65, tema.decoracionSecundaria);
      }
      this.farolillos(r, tema.decoracionPrincipal, 4.3, 3.2, tiempo);
    }
    decorarPrision(r, tema, tiempo) {
      const piedra = ConversorColor.oscurecer(tema.sueloArriba, 0.25);
      r.rectangulo(0, 1.9, 40, 3.8, piedra, 0, ConversorColor.oscurecer(piedra, 0.3));
      for (let fila = 0; fila < 6; fila++) {
        r.rectangulo(0, fila * 0.65 + 0.3, 40, 0.04, ConversorColor.oscurecer(piedra, 0.45));
        for (let x = -20 + fila % 2 * 0.8; x < 20; x += 1.6) {
          r.rectangulo(x, fila * 0.65 + 0.62, 0.04, 0.65, ConversorColor.oscurecer(piedra, 0.45));
        }
      }
      for (let i = -4; i <= 4; i++) {
        const x = i * 4.5;
        r.rectangulo(x, 1.4, 0.12, 0.8, [0.25, 0.18, 0.12, 1]);
        const parpadeo = Math.sin(tiempo * 18 + i * 3) * 0.04;
        r.circulo(x, 2, 0.5, ConversorColor.conAlfa(tema.decoracionPrincipal, 0.15));
        r.circulo(x, 1.95, 0.2 + parpadeo, tema.decoracionPrincipal);
        r.circulo(x, 1.92, 0.1 + parpadeo, [1, 0.95, 0.6, 1]);
        const vaiven = Math.sin(tiempo * 0.9 + i) * 0.03;
        for (let eslabon = 0; eslabon < 6; eslabon++) {
          r.elipse(x + 2.25 + vaiven * eslabon, 3.75 - eslabon * 0.16, 0.09, 0.18, tema.decoracionSecundaria);
        }
      }
    }
    decorarGongmen(r, tema, cx, tiempo) {
      for (let i = -6; i <= 6; i++) {
        const x = i * 3.1 + cx * 0.25;
        const alto = 1.2 + (i * 29 % 3 + 3) % 3 * 0.35;
        r.rectangulo(x, alto / 2, 2.4, alto, tema.decoracionSecundaria);
        r.triangulo(x, alto + 0.35, 3.2, 0.7, tema.decoracionSecundaria);
        r.rectangulo(x - 0.5, alto * 0.55, 0.3, 0.35, [1, 0.75, 0.35, 0.8]);
        r.rectangulo(x + 0.5, alto * 0.55, 0.3, 0.35, [1, 0.75, 0.35, 0.8]);
      }
      this.farolillos(r, tema.decoracionPrincipal, 4.5, 2.6, tiempo);
    }
    decorarPalacio(r, tema) {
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
    decorarEspiritus(r, tema, cx, tiempo) {
      for (let i = -5; i <= 5; i++) {
        const x = i * 3.6 + cx * 0.3;
        const y = 3.2 + Math.sin(tiempo * 0.8 + i) * 0.25 + i % 2 * 0.8;
        r.elipse(x, y, 1.6, 0.5, tema.decoracionSecundaria);
        r.triangulo(x, y - 0.5, 1.2, -0.8, ConversorColor.oscurecer(tema.decoracionSecundaria, 0.3));
        r.elipse(x, y + 0.22, 1.2, 0.18, tema.sueloArriba);
      }
      for (let i = 0; i < 40; i++) {
        const fase = (tiempo * 0.12 + i * 0.137) % 1;
        const x = i * 7.31 % 26 - 13 + Math.sin(tiempo + i) * 0.3;
        r.circulo(x, fase * 6, 0.05 + i % 3 * 0.02, ConversorColor.conAlfa(tema.decoracionPrincipal, 0.7 * (1 - fase)));
      }
    }
  };

  // src/vista/webgl/Pose.ts
  var Pose = class {
    constructor() {
      this.brazoDelantero = 0.9;
      this.brazoTrasero = 0.6;
      this.piernaDelantera = 0.28;
      this.piernaTrasera = -0.22;
      this.inclinacion = 0;
      this.rotacionCuerpo = 0;
      this.agachado = 0;
      this.elevacion = 0;
      this.cargaEspecial = 0;
      this.destello = false;
    }
  };

  // src/modelo/utilidades/Vector2D.ts
  var Vector2D = class _Vector2D {
    constructor(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
    establecer(x, y) {
      this.x = x;
      this.y = y;
    }
    copiar() {
      return new _Vector2D(this.x, this.y);
    }
    distanciaA(otro) {
      return Math.hypot(otro.x - this.x, otro.y - this.y);
    }
  };

  // src/modelo/eventos/EmisorEventos.ts
  var EmisorEventos = class {
    constructor() {
      this.observadores = [];
    }
    suscribir(observador) {
      if (!this.observadores.includes(observador)) {
        this.observadores.push(observador);
      }
    }
    desuscribir(observador) {
      this.observadores = this.observadores.filter((o) => o !== observador);
    }
    emitir(evento) {
      for (const observador of [...this.observadores]) {
        observador.notificar(evento);
      }
    }
    limpiar() {
      this.observadores = [];
    }
  };

  // src/modelo/eventos/EventoPersonaje.ts
  var EventoPersonaje = class {
    constructor(tipo, personaje, valor = 0) {
      this.tipo = tipo;
      this.personaje = personaje;
      this.valor = valor;
    }
  };

  // src/modelo/combate/Ataque.ts
  var Ataque = class _Ataque {
    constructor(tipo, nombre, danoBase, alcance, altura, arranque, activo, recuperacion, empuje) {
      this.tipo = tipo;
      this.nombre = nombre;
      this.danoBase = danoBase;
      this.alcance = alcance;
      this.altura = altura;
      this.arranque = arranque;
      this.activo = activo;
      this.recuperacion = recuperacion;
      this.empuje = empuje;
    }
    duracionTotal() {
      return this.arranque + this.activo + this.recuperacion;
    }
    estaActivo(tiempo) {
      return tiempo >= this.arranque && tiempo < this.arranque + this.activo;
    }
    static crearPuno() {
      return new _Ataque("PUNO" /* PUNO */, "Pu\xF1o", 6, 0.95, 1.45, 0.07, 0.1, 0.14, 2.5);
    }
    static crearPatada() {
      return new _Ataque("PATADA" /* PATADA */, "Patada", 9, 1.25, 0.95, 0.13, 0.12, 0.22, 4);
    }
    static crearEspecial(nombre) {
      return new _Ataque("ESPECIAL" /* ESPECIAL */, nombre, 16, 1.7, 1.25, 0.22, 0.18, 0.3, 7);
    }
  };

  // src/modelo/combate/CajaColision.ts
  var CajaColision = class {
    constructor(x, y, ancho, alto) {
      this.x = x;
      this.y = y;
      this.ancho = ancho;
      this.alto = alto;
    }
    intersecta(otra) {
      return this.x < otra.x + otra.ancho && otra.x < this.x + this.ancho && this.y < otra.y + otra.alto && otra.y < this.y + this.alto;
    }
  };

  // src/modelo/estados/EstadoPersonaje.ts
  var EstadoPersonaje = class {
    constructor(personaje) {
      this.personaje = personaje;
      this.tiempo = 0;
    }
    entrar() {
    }
    salir() {
    }
    actualizar(dt) {
      this.tiempo += dt;
    }
    obtenerTiempo() {
      return this.tiempo;
    }
    /** Ataque cuya ventana de golpe está activa en este momento (si hay). */
    obtenerAtaqueActivo() {
      return null;
    }
    permiteGirar() {
      return false;
    }
    esBloqueo() {
      return false;
    }
  };

  // src/modelo/estados/EstadoAtacando.ts
  var EstadoAtacando = class extends EstadoPersonaje {
    constructor(personaje, tipo) {
      super(personaje);
      this.tipo = tipo;
      this.ataque = null;
    }
    obtenerNombre() {
      return "atacando";
    }
    entrar() {
      this.ataque = this.personaje.iniciarAtaque(this.tipo);
      if (this.personaje.estaEnSuelo()) this.personaje.mover(0);
    }
    salir() {
      this.personaje.terminarAtaque();
    }
    manejarEntrada(_comando) {
    }
    actualizar(dt) {
      super.actualizar(dt);
      if (this.ataque && this.tiempo >= this.ataque.duracionTotal()) {
        GestorTransiciones.volverAEstadoNeutro(this.personaje);
      }
    }
    obtenerAtaque() {
      return this.ataque;
    }
    obtenerAtaqueActivo() {
      return this.ataque && this.ataque.estaActivo(this.tiempo) ? this.ataque : null;
    }
  };

  // src/modelo/estados/EstadoSaltando.ts
  var EstadoSaltando = class extends EstadoPersonaje {
    constructor(personaje, impulsar) {
      super(personaje);
      this.impulsar = impulsar;
    }
    obtenerNombre() {
      return "saltando";
    }
    entrar() {
      if (this.impulsar) this.personaje.saltar();
    }
    manejarEntrada(comando) {
      if (comando.puno) {
        this.personaje.cambiarEstado(new EstadoAtacando(this.personaje, "PUNO" /* PUNO */));
        return;
      }
      if (comando.patada) {
        this.personaje.cambiarEstado(new EstadoAtacando(this.personaje, "PATADA" /* PATADA */));
        return;
      }
      this.personaje.mover(comando.direccion * 0.85);
    }
    actualizar(dt) {
      super.actualizar(dt);
      if (this.tiempo > 0.1 && this.personaje.estaEnSuelo()) {
        this.personaje.cambiarEstado(new EstadoQuieto(this.personaje));
      }
    }
  };

  // src/modelo/estados/EstadoBloqueando.ts
  var EstadoBloqueando = class extends EstadoPersonaje {
    obtenerNombre() {
      return "bloqueando";
    }
    entrar() {
      this.personaje.mover(0);
    }
    manejarEntrada(comando) {
      if (!comando.bloquear) {
        this.personaje.cambiarEstado(new EstadoQuieto(this.personaje));
      }
    }
    permiteGirar() {
      return true;
    }
    esBloqueo() {
      return true;
    }
  };

  // src/modelo/estados/GestorTransiciones.ts
  var GestorTransiciones = class {
    /** Devuelve true si el comando provocó un cambio de estado. */
    static procesarAccionesEnSuelo(personaje, comando) {
      if (comando.especial && personaje.puedeUsarEspecial()) {
        personaje.cambiarEstado(new EstadoAtacando(personaje, "ESPECIAL" /* ESPECIAL */));
        return true;
      }
      if (comando.puno) {
        personaje.cambiarEstado(new EstadoAtacando(personaje, "PUNO" /* PUNO */));
        return true;
      }
      if (comando.patada) {
        personaje.cambiarEstado(new EstadoAtacando(personaje, "PATADA" /* PATADA */));
        return true;
      }
      if (comando.saltar && personaje.estaEnSuelo()) {
        personaje.cambiarEstado(new EstadoSaltando(personaje, true));
        return true;
      }
      if (comando.bloquear) {
        personaje.cambiarEstado(new EstadoBloqueando(personaje));
        return true;
      }
      return false;
    }
    /** Vuelve al estado neutro adecuado según si el personaje está en el aire o no. */
    static volverAEstadoNeutro(personaje) {
      personaje.cambiarEstado(
        personaje.estaEnSuelo() ? new EstadoQuieto(personaje) : new EstadoSaltando(personaje, false)
      );
    }
  };

  // src/modelo/estados/EstadoCaminando.ts
  var EstadoCaminando = class extends EstadoPersonaje {
    obtenerNombre() {
      return "caminando";
    }
    manejarEntrada(comando) {
      if (GestorTransiciones.procesarAccionesEnSuelo(this.personaje, comando)) return;
      if (comando.direccion === 0) {
        this.personaje.cambiarEstado(new EstadoQuieto(this.personaje));
      } else {
        this.personaje.mover(comando.direccion);
      }
    }
    permiteGirar() {
      return true;
    }
  };

  // src/modelo/estados/EstadoQuieto.ts
  var EstadoQuieto = class extends EstadoPersonaje {
    obtenerNombre() {
      return "quieto";
    }
    entrar() {
      this.personaje.mover(0);
    }
    manejarEntrada(comando) {
      if (GestorTransiciones.procesarAccionesEnSuelo(this.personaje, comando)) return;
      if (comando.direccion !== 0) {
        this.personaje.cambiarEstado(new EstadoCaminando(this.personaje));
        this.personaje.mover(comando.direccion);
      }
    }
    permiteGirar() {
      return true;
    }
  };

  // src/modelo/estados/EstadoAturdido.ts
  var EstadoAturdido = class extends EstadoPersonaje {
    constructor(personaje, duracion) {
      super(personaje);
      this.duracion = duracion;
    }
    obtenerNombre() {
      return "aturdido";
    }
    entrar() {
      this.personaje.mover(0);
    }
    manejarEntrada(_comando) {
    }
    actualizar(dt) {
      super.actualizar(dt);
      if (this.tiempo >= this.duracion) {
        GestorTransiciones.volverAEstadoNeutro(this.personaje);
      }
    }
  };

  // src/modelo/estados/EstadoDerrotado.ts
  var EstadoDerrotado = class extends EstadoPersonaje {
    obtenerNombre() {
      return "derrotado";
    }
    entrar() {
      this.personaje.mover(0);
    }
    manejarEntrada(_comando) {
    }
  };

  // src/modelo/estados/EstadoVictoria.ts
  var EstadoVictoria = class extends EstadoPersonaje {
    obtenerNombre() {
      return "victoria";
    }
    entrar() {
      this.personaje.mover(0);
    }
    manejarEntrada(_comando) {
    }
  };

  // src/modelo/Personaje.ts
  var _Personaje = class _Personaje {
    constructor(definicion, multiplicadorSalud = 1, multiplicadorFuerza = 1) {
      this.posicion = new Vector2D(0, 0);
      this.movimiento = new Vector2D(0, 0);
      this.eventos = new EmisorEventos();
      this.direccionMirada = 1;
      this.ataqueActual = null;
      this.ataqueConecto = false;
      this.empuje = 0;
      this.definicion = definicion;
      this.idPersonaje = definicion.id;
      this.nombre = definicion.nombre;
      const est = definicion.estadisticas;
      this.saludBase = Math.round(est.salud * multiplicadorSalud);
      this.saludActual = this.saludBase;
      this.fuerza = est.fuerza * multiplicadorFuerza;
      this.velocidad = est.velocidad;
      this.fuerzaSalto = est.salto;
      this.ataques = /* @__PURE__ */ new Map([
        ["PUNO" /* PUNO */, Ataque.crearPuno()],
        ["PATADA" /* PATADA */, Ataque.crearPatada()],
        ["ESPECIAL" /* ESPECIAL */, Ataque.crearEspecial(definicion.nombreEspecial)]
      ]);
      this.estado = new EstadoQuieto(this);
    }
    // ---------- Combatiente ----------
    atacar(objetivo) {
      if (!this.ataqueActual || this.ataqueConecto) return;
      this.ataqueConecto = true;
      if (this.ataqueActual.tipo === "ESPECIAL" /* ESPECIAL */) {
        this.ejecutarAtaqueEspecial(objetivo);
      } else {
        objetivo.recibirDano(this.calcularDano(this.ataqueActual));
      }
      this.alConectarGolpe();
    }
    recibirDano(cantidad) {
      if (this.estaDerrotado()) return;
      const bloqueando = this.estaBloqueando();
      const real = bloqueando ? Math.max(1, Math.round(cantidad * 0.2)) : cantidad;
      this.saludActual = Math.max(0, this.saludActual - real);
      this.eventos.emitir(new EventoPersonaje("SALUD" /* SALUD */, this, this.saludActual));
      this.alRecibirGolpe(real);
      if (this.saludActual <= 0) {
        this.cambiarEstado(new EstadoDerrotado(this));
        this.eventos.emitir(new EventoPersonaje("DERROTA" /* DERROTA */, this));
      } else if (bloqueando) {
        this.eventos.emitir(new EventoPersonaje("BLOQUEO" /* BLOQUEO */, this, real));
      } else {
        this.cambiarEstado(new EstadoAturdido(this, 0.18 + real * 0.01));
        this.eventos.emitir(new EventoPersonaje("GOLPE_RECIBIDO" /* GOLPE_RECIBIDO */, this, real));
      }
    }
    estaDerrotado() {
      return this.saludActual <= 0;
    }
    // ---------- Movible ----------
    mover(direccion) {
      const retrocede = direccion !== 0 && Math.sign(direccion) !== this.direccionMirada;
      this.movimiento.x = direccion * this.velocidad * (retrocede ? 0.75 : 1);
    }
    saltar() {
      if (this.estaEnSuelo()) this.movimiento.y = this.fuerzaSalto;
    }
    // ---------- Actualizable ----------
    actualizar(dt) {
      this.estado.actualizar(dt);
      this.movimiento.y -= _Personaje.GRAVEDAD * dt;
      this.posicion.x += (this.movimiento.x + this.empuje) * dt;
      this.posicion.y += this.movimiento.y * dt;
      this.empuje *= Math.exp(-7 * dt);
      if (Math.abs(this.empuje) < 0.05) this.empuje = 0;
      if (this.posicion.y <= 0) {
        this.posicion.y = 0;
        if (this.movimiento.y < 0) this.movimiento.y = 0;
      }
    }
    // ---------- Control del estado (patrón State) ----------
    aplicarComando(comando) {
      this.estado.manejarEntrada(comando);
    }
    cambiarEstado(nuevo) {
      this.estado.salir();
      this.estado = nuevo;
      nuevo.entrar();
    }
    iniciarAtaque(tipo) {
      const ataque = this.obtenerAtaque(tipo);
      this.ataqueActual = ataque;
      this.ataqueConecto = false;
      this.alIniciarAtaque(tipo);
      return ataque;
    }
    terminarAtaque() {
      this.ataqueActual = null;
    }
    celebrar() {
      if (!this.estaDerrotado()) this.cambiarEstado(new EstadoVictoria(this));
    }
    // ---------- Ganchos para las subclases ----------
    alIniciarAtaque(_tipo) {
    }
    alConectarGolpe() {
    }
    alRecibirGolpe(_cantidad) {
    }
    // ---------- Física y colisiones ----------
    obtenerCajaCuerpo() {
      const escala = this.definicion.escala;
      const ancho = 0.7 * escala;
      return new CajaColision(this.posicion.x - ancho / 2, this.posicion.y, ancho, 1.9 * escala);
    }
    obtenerCajaAtaque() {
      const ataque = this.estado.obtenerAtaqueActivo();
      if (!ataque || this.ataqueConecto) return null;
      const escala = this.definicion.escala;
      const inicio = 0.15 * escala;
      const ancho = ataque.alcance * escala;
      const x = this.direccionMirada > 0 ? this.posicion.x + inicio : this.posicion.x - inicio - ancho;
      return new CajaColision(x, this.posicion.y + ataque.altura * escala - 0.3, ancho, 0.6);
    }
    empujar(fuerza) {
      this.empuje = fuerza;
    }
    mirarHacia(x) {
      if (!this.estado.permiteGirar()) return;
      this.direccionMirada = x >= this.posicion.x ? 1 : -1;
    }
    reiniciar(x, direccion, restaurarSalud = true) {
      if (restaurarSalud) this.saludActual = this.saludBase;
      this.posicion.establecer(x, 0);
      this.movimiento.establecer(0, 0);
      this.empuje = 0;
      this.direccionMirada = direccion >= 0 ? 1 : -1;
      this.ataqueActual = null;
      this.cambiarEstado(new EstadoQuieto(this));
      this.eventos.emitir(new EventoPersonaje("SALUD" /* SALUD */, this, this.saludActual));
    }
    curar(cantidad) {
      this.saludActual = Math.min(this.saludBase, this.saludActual + cantidad);
      this.eventos.emitir(new EventoPersonaje("SALUD" /* SALUD */, this, this.saludActual));
    }
    calcularDano(ataque) {
      return Math.round(ataque.danoBase * this.fuerza);
    }
    // ---------- Consultas ----------
    estaEnSuelo() {
      return this.posicion.y <= 1e-4 && this.movimiento.y <= 0;
    }
    estaBloqueando() {
      return this.estado.esBloqueo();
    }
    estaAtacando() {
      return this.ataqueActual !== null;
    }
    obtenerAtaque(tipo) {
      return this.ataques.get(tipo);
    }
    obtenerAtaqueActual() {
      return this.ataqueActual;
    }
    obtenerEstado() {
      return this.estado;
    }
    obtenerDireccion() {
      return this.direccionMirada;
    }
    obtenerId() {
      return this.idPersonaje;
    }
    obtenerNombre() {
      return this.nombre;
    }
    obtenerSaludActual() {
      return this.saludActual;
    }
    obtenerSaludBase() {
      return this.saludBase;
    }
    porcentajeSalud() {
      return this.saludActual / this.saludBase;
    }
    obtenerFuerza() {
      return this.fuerza;
    }
    obtenerDefinicion() {
      return this.definicion;
    }
  };
  _Personaje.GRAVEDAD = 28;
  var Personaje = _Personaje;

  // src/modelo/PersonajeJugable.ts
  var _PersonajeJugable = class _PersonajeJugable extends Personaje {
    constructor(definicion) {
      super(definicion);
      this.energiaChi = 0;
      this.colorSkin = null;
      this.estiloKungFu = definicion.estilo;
    }
    ejecutarAtaqueEspecial(objetivo) {
      objetivo.recibirDano(this.calcularDano(this.obtenerAtaque("ESPECIAL" /* ESPECIAL */)));
    }
    puedeUsarEspecial() {
      return this.energiaChi >= _PersonajeJugable.CHI_MAXIMO;
    }
    obtenerCargaEspecial() {
      return this.energiaChi / _PersonajeJugable.CHI_MAXIMO;
    }
    bloquear() {
      this.cambiarEstado(new EstadoBloqueando(this));
    }
    reiniciar(x, direccion, restaurarSalud = true) {
      super.reiniciar(x, direccion, restaurarSalud);
      if (restaurarSalud) this.energiaChi = 0;
    }
    alIniciarAtaque(tipo) {
      if (tipo === "ESPECIAL" /* ESPECIAL */) {
        this.energiaChi = 0;
        this.eventos.emitir(new EventoPersonaje("CHI" /* CHI */, this, 0));
        this.eventos.emitir(new EventoPersonaje("ESPECIAL" /* ESPECIAL */, this));
      }
    }
    alConectarGolpe() {
      this.sumarChi(14);
    }
    alRecibirGolpe(cantidad) {
      this.sumarChi(cantidad * 0.8);
    }
    sumarChi(cantidad) {
      this.energiaChi = Math.min(_PersonajeJugable.CHI_MAXIMO, this.energiaChi + cantidad);
      this.eventos.emitir(new EventoPersonaje("CHI" /* CHI */, this, this.energiaChi));
    }
    aplicarSkin(colorHex) {
      this.colorSkin = colorHex;
    }
    obtenerSkin() {
      return this.colorSkin;
    }
    obtenerEstilo() {
      return this.estiloKungFu;
    }
    obtenerEnergiaChi() {
      return this.energiaChi;
    }
  };
  _PersonajeJugable.CHI_MAXIMO = 100;
  var PersonajeJugable = _PersonajeJugable;

  // src/vista/webgl/VistaPersonaje.ts
  var VistaPersonaje = class {
    dibujar(r, personaje, tiempoGlobal) {
      const def = personaje.obtenerDefinicion();
      const s = def.escala;
      const c = def.corpulencia;
      const pose = this.calcularPose(personaje, tiempoGlobal);
      const dir = personaje.obtenerDireccion();
      const base = personaje.posicion;
      let piel = ConversorColor.desdeHex(def.paleta.piel);
      let torso = ConversorColor.desdeHex(def.paleta.torso);
      let ropa = ConversorColor.desdeHex(def.paleta.ropa);
      const acento = ConversorColor.desdeHex(def.paleta.acento);
      if (personaje instanceof PersonajeJugable && personaje.obtenerSkin()) {
        torso = ConversorColor.desdeHex(personaje.obtenerSkin());
        ropa = ConversorColor.oscurecer(torso, 0.4);
      }
      if (pose.destello) {
        piel = ConversorColor.aclarar(piel, 0.7);
        torso = ConversorColor.aclarar(torso, 0.7);
        ropa = ConversorColor.aclarar(ropa, 0.7);
      }
      const oscuro = (color) => ConversorColor.oscurecer(color, 0.25);
      r.elipse(base.x, 0.02, 1.1 * s * Math.sqrt(c) / (1 + base.y * 0.3), 0.16, [0, 0, 0, 0.3]);
      if (personaje.puedeUsarEspecial() && !personaje.estaDerrotado()) {
        const pulso = 0.18 + Math.sin(tiempoGlobal * 6) * 0.07;
        r.elipse(base.x, base.y + 1 * s, 1.5 * s * c, 2.4 * s, ConversorColor.conAlfa(acento, pulso));
      }
      const rot = pose.rotacionCuerpo;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const punto = (lx, ly) => {
        const x = lx * cosR - ly * sinR;
        const y = lx * sinR + ly * cosR;
        return [base.x + dir * x, base.y + y + pose.elevacion];
      };
      const angulo = (a) => dir * (a + rot);
      const incl = pose.inclinacion;
      const caderaY = 0.85 * s + pose.agachado;
      const sobreTorso = (distancia, lateral = 0) => [
        -Math.sin(incl) * distancia + Math.cos(incl) * lateral,
        caderaY + Math.cos(incl) * distancia + Math.sin(incl) * lateral
      ];
      const largoPierna = 0.85 * s;
      const grosorPierna = 0.24 * s * Math.sqrt(c);
      const largoBrazo = 0.68 * s;
      const grosorBrazo = 0.17 * s * Math.sqrt(c);
      const pierna = (lateral, ang, color) => {
        const [x, y] = punto(lateral, caderaY);
        r.extremidad(x, y, grosorPierna, largoPierna, angulo(ang), color);
        const [px, py] = punto(lateral + Math.sin(ang) * largoPierna, caderaY - Math.cos(ang) * largoPierna);
        r.elipse(px + dir * 0.06 * s, py, 0.3 * s, 0.13 * s, ConversorColor.oscurecer(color, 0.3), angulo(ang));
      };
      const brazo = (lateral, ang, color) => {
        const [hx, hy] = sobreTorso(0.7 * s, lateral);
        const [x, y] = punto(hx, hy);
        r.extremidad(x, y, grosorBrazo, largoBrazo, angulo(ang + incl), color);
        const a = ang + incl;
        const [mx, my] = punto(hx + Math.sin(a) * largoBrazo, hy - Math.cos(a) * largoBrazo);
        r.circulo(mx, my, 0.1 * s, oscuro(piel));
        return [mx, my];
      };
      brazo(-0.12 * s * c, pose.brazoTrasero, oscuro(piel));
      pierna(-0.08 * s * c, pose.piernaTrasera, oscuro(ropa));
      pierna(0.08 * s * c, pose.piernaDelantera, ropa);
      const [tx, ty] = punto(...sobreTorso(0.38 * s));
      r.rectangulo(tx, ty, 0.5 * s * c, 0.8 * s, torso, angulo(incl));
      const [cx, cy] = punto(...sobreTorso(0.1 * s));
      r.rectangulo(cx, cy, 0.54 * s * c, 0.11 * s, acento, angulo(incl));
      const cabeza = sobreTorso(1 * s);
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
      const [mano1, mano2] = brazo(0.12 * s * c, pose.brazoDelantero, piel);
      if (pose.cargaEspecial > 0) {
        const radio = 0.5 * pose.cargaEspecial * s;
        r.circulo(mano1, mano2, radio * 1.6, ConversorColor.conAlfa(acento, 0.25));
        r.circulo(mano1, mano2, radio, ConversorColor.conAlfa(acento, 0.75));
        r.circulo(mano1, mano2, radio * 0.45, [1, 1, 1, 0.9]);
      }
    }
    extension(ataque, t) {
      if (t < ataque.arranque) return t / ataque.arranque * 0.35;
      if (t < ataque.arranque + ataque.activo) return 1;
      return Math.max(0, 1 - (t - ataque.arranque - ataque.activo) / ataque.recuperacion);
    }
    calcularPose(personaje, tiempoGlobal) {
      const pose = new Pose();
      const estado = personaje.obtenerEstado();
      const t = estado.obtenerTiempo();
      switch (estado.obtenerNombre()) {
        case "quieto": {
          pose.agachado = Math.sin(tiempoGlobal * 3.2) * 0.025 - 0.03;
          break;
        }
        case "caminando": {
          const paso = Math.sin(t * 10);
          pose.piernaDelantera = 0.45 * paso;
          pose.piernaTrasera = -0.45 * paso;
          pose.brazoDelantero = 0.9 + 0.15 * paso;
          pose.brazoTrasero = 0.6 - 0.15 * paso;
          pose.agachado = -Math.abs(paso) * 0.04;
          break;
        }
        case "saltando": {
          pose.piernaDelantera = 1.1;
          pose.piernaTrasera = 0.25;
          pose.brazoDelantero = 2.2;
          pose.brazoTrasero = 1.6;
          break;
        }
        case "atacando": {
          const ataque = personaje.obtenerAtaqueActual();
          if (!ataque) break;
          const e = this.extension(ataque, t);
          if (ataque.tipo === "PUNO" /* PUNO */) {
            pose.brazoDelantero = 0.9 + (1.62 - 0.9) * e;
            pose.inclinacion = -0.18 * e;
            pose.piernaDelantera = 0.35;
            pose.piernaTrasera = -0.35;
          } else if (ataque.tipo === "PATADA" /* PATADA */) {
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
        case "bloqueando": {
          pose.brazoDelantero = 2.5;
          pose.brazoTrasero = 2.2;
          pose.agachado = -0.1;
          pose.inclinacion = -0.06;
          break;
        }
        case "aturdido": {
          pose.inclinacion = 0.35;
          pose.brazoDelantero = -0.4;
          pose.brazoTrasero = -0.7;
          pose.piernaDelantera = 0.1;
          pose.piernaTrasera = -0.25;
          pose.destello = t < 0.09;
          break;
        }
        case "derrotado": {
          const k = Math.min(1, t / 0.45);
          pose.rotacionCuerpo = 1.45 * k;
          pose.brazoDelantero = 0.5 + 2.1 * k;
          pose.brazoTrasero = 0.4 + 2.3 * k;
          pose.piernaDelantera = 0.2;
          pose.piernaTrasera = -0.1;
          break;
        }
        case "victoria": {
          pose.brazoDelantero = 2.95;
          pose.brazoTrasero = 0.5;
          pose.elevacion = Math.abs(Math.sin(t * 6)) * 0.15;
          break;
        }
      }
      return pose;
    }
  };

  // src/vista/webgl/Particula.ts
  var Particula = class {
    constructor(x, y, vx, vy, vidaMaxima, radio, color) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.vidaMaxima = vidaMaxima;
      this.radio = radio;
      this.color = color;
      this.vida = vidaMaxima;
    }
    actualizar(dt) {
      this.vida -= dt;
      this.vy -= 6 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= Math.exp(-3 * dt);
    }
    estaViva() {
      return this.vida > 0;
    }
  };

  // src/vista/webgl/VistaEfectos.ts
  var VistaEfectos = class {
    constructor() {
      this.particulas = [];
    }
    generar(x, y, color, cantidad, velocidad, radio) {
      for (let i = 0; i < cantidad; i++) {
        const angulo = Math.random() * Math.PI * 2;
        const rapidez = velocidad * (0.4 + Math.random() * 0.8);
        this.particulas.push(new Particula(
          x,
          y,
          Math.cos(angulo) * rapidez,
          Math.sin(angulo) * rapidez + 1,
          0.25 + Math.random() * 0.3,
          radio * (0.6 + Math.random() * 0.8),
          color
        ));
      }
    }
    generarImpacto(impacto) {
      const { x, y } = impacto;
      if (impacto.tipo === "BLOQUEO" /* BLOQUEO */) {
        this.generar(x, y, [0.6, 0.85, 1, 1], 8, 3, 0.07);
        return;
      }
      const especial = impacto.tipoAtaque === "ESPECIAL" /* ESPECIAL */;
      const color = especial ? [1, 0.55, 0.95, 1] : [1, 0.8, 0.3, 1];
      this.generar(x, y, color, especial ? 20 : 11, especial ? 6 : 4, especial ? 0.12 : 0.08);
      this.generar(x, y, [1, 1, 1, 1], 4, 2, 0.1);
      if (impacto.tipo === "KO" /* KO */) {
        this.generar(x, y, [1, 0.3, 0.2, 1], 26, 7, 0.13);
      }
    }
    actualizar(dt) {
      for (const p of this.particulas) p.actualizar(dt);
      this.particulas = this.particulas.filter((p) => p.estaViva());
    }
    dibujar(r) {
      for (const p of this.particulas) {
        const alfa = Math.max(0, p.vida / p.vidaMaxima);
        r.circulo(p.x, p.y, p.radio * (0.4 + alfa * 0.6), ConversorColor.conAlfa(p.color, alfa));
      }
    }
    limpiar() {
      this.particulas = [];
    }
  };

  // src/vista/webgl/VistaPelea.ts
  var VistaPelea = class {
    constructor(renderizador) {
      this.renderizador = renderizador;
      this.vistaEscenario = new VistaEscenario();
      this.vistaPersonaje = new VistaPersonaje();
      this.efectos = new VistaEfectos();
    }
    dibujarPelea(modo, camara, tiempo) {
      const r = this.renderizador;
      r.iniciarFrame(camara);
      this.vistaEscenario.dibujar(r, modo.obtenerEscenario(), camara, tiempo);
      const [a, b] = modo.obtenerLuchadores();
      const orden = a.estaAtacando() && !b.estaAtacando() ? [b, a] : [a, b];
      for (const luchador of orden) this.vistaPersonaje.dibujar(r, luchador, tiempo);
      this.efectos.dibujar(r);
    }
    /** Fondo animado de los menús. */
    dibujarFondo(escenario, camara, tiempo) {
      this.renderizador.iniciarFrame(camara);
      this.vistaEscenario.dibujar(this.renderizador, escenario, camara, tiempo);
    }
  };

  // src/vista/pantallas/Pantalla.ts
  var Pantalla = class {
    constructor(contenedor, id, claseExtra = "") {
      this.raiz = document.createElement("div");
      this.raiz.id = id;
      this.raiz.className = `pantalla ${claseExtra}`.trim();
      contenedor.appendChild(this.raiz);
    }
    mostrar() {
      this.raiz.classList.add("visible");
    }
    ocultar() {
      this.raiz.classList.remove("visible");
    }
    estaVisible() {
      return this.raiz.classList.contains("visible");
    }
    /** Crea un elemento HTML con clase y texto (el texto nunca se interpreta como HTML). */
    crear(etiqueta, clase = "", texto = "", padre) {
      const elemento = document.createElement(etiqueta);
      if (clase) elemento.className = clase;
      if (texto) elemento.textContent = texto;
      if (padre) padre.appendChild(elemento);
      return elemento;
    }
    boton(texto, padre, alPulsar, clase = "boton") {
      const boton = this.crear("button", clase, texto, padre);
      boton.type = "button";
      boton.addEventListener("click", alPulsar);
      return boton;
    }
  };

  // src/vista/pantallas/VistaLogin.ts
  var VistaLogin = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-login");
      this.alIniciarSesion = () => {
      };
      this.alRegistrar = () => {
      };
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-estrecho", "", this.raiz);
      this.crear("h1", "titulo-juego", "Kung Fu Panda", panel);
      this.crear("h2", "subtitulo-juego", "Leyendas del Valle", panel);
      const formulario = this.crear("form", "formulario", "", panel);
      const etiquetaUsuario = this.crear("label", "", "Usuario", formulario);
      this.campoUsuario = this.crear("input", "campo", "", etiquetaUsuario);
      this.campoUsuario.autocomplete = "username";
      this.campoUsuario.maxLength = 16;
      const etiquetaContrasena = this.crear("label", "", "Contrase\xF1a", formulario);
      this.campoContrasena = this.crear("input", "campo", "", etiquetaContrasena);
      this.campoContrasena.type = "password";
      this.campoContrasena.autocomplete = "current-password";
      const botones = this.crear("div", "fila-botones", "", formulario);
      const entrar = this.crear("button", "boton principal", "Iniciar sesi\xF3n", botones);
      entrar.type = "submit";
      this.boton("Crear cuenta", botones, () => this.alRegistrar(this.campoUsuario.value.trim(), this.campoContrasena.value));
      formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        this.alIniciarSesion(this.campoUsuario.value.trim(), this.campoContrasena.value);
      });
      this.mensaje = this.crear("p", "mensaje", "", panel);
      this.crear("p", "nota", "Las cuentas y el progreso se guardan en este navegador.", panel);
    }
    mostrarMensaje(texto, esError) {
      this.mensaje.textContent = texto;
      this.mensaje.classList.toggle("error", esError);
    }
    limpiar() {
      this.campoContrasena.value = "";
      this.mostrarMensaje("", false);
    }
    mostrar() {
      super.mostrar();
      this.campoUsuario.focus();
    }
  };

  // src/vista/pantallas/VistaMenuPrincipal.ts
  var VistaMenuPrincipal = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-menu");
      this.alHistoria = () => {
      };
      this.alCombate = () => {
      };
      this.alTienda = () => {
      };
      this.alOpciones = () => {
      };
      this.alCerrarSesion = () => {
      };
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-estrecho", "", this.raiz);
      this.crear("h1", "titulo-juego", "Kung Fu Panda", panel);
      this.crear("h2", "subtitulo-juego", "Leyendas del Valle", panel);
      this.tarjeta = this.crear("div", "tarjeta-jugador", "", panel);
      const menu = this.crear("div", "menu-vertical", "", panel);
      this.boton("Modo Historia", menu, () => this.alHistoria(), "boton principal");
      this.boton("Combate Local (2 jugadores)", menu, () => this.alCombate(), "boton principal");
      this.boton("Tienda", menu, () => this.alTienda());
      this.boton("Opciones", menu, () => this.alOpciones());
      this.boton("Cerrar sesi\xF3n", menu, () => this.alCerrarSesion(), "boton secundario");
    }
    actualizarJugador(usuario) {
      const perfil = usuario.obtenerPerfil();
      this.tarjeta.replaceChildren();
      this.crear("div", "tarjeta-nombre", usuario.obtenerUsername(), this.tarjeta);
      const titulo = perfil.obtenerTituloEquipado();
      this.crear("div", "tarjeta-titulo", titulo ? `\xAB${titulo.obtenerNombre()}\xBB` : "Aprendiz", this.tarjeta);
      const datos = this.crear("div", "tarjeta-datos", "", this.tarjeta);
      this.crear("span", "", `Nivel ${perfil.obtenerNivel()}`, datos);
      this.crear("span", "monedas", `${perfil.obtenerMonedas()} monedas`, datos);
      this.crear("span", "", `${perfil.obtenerVictorias()} V / ${perfil.obtenerDerrotas()} D`, datos);
    }
  };

  // src/modelo/datos/DefinicionPersonaje.ts
  var DefinicionPersonaje = class {
    constructor(id, nombre, estilo, descripcion, estadisticas, nombreEspecial, paleta, escala, corpulencia) {
      this.id = id;
      this.nombre = nombre;
      this.estilo = estilo;
      this.descripcion = descripcion;
      this.estadisticas = estadisticas;
      this.nombreEspecial = nombreEspecial;
      this.paleta = paleta;
      this.escala = escala;
      this.corpulencia = corpulencia;
    }
  };

  // src/modelo/datos/EstadisticasPersonaje.ts
  var EstadisticasPersonaje = class {
    constructor(salud, fuerza, velocidad, salto) {
      this.salud = salud;
      this.fuerza = fuerza;
      this.velocidad = velocidad;
      this.salto = salto;
    }
  };

  // src/modelo/datos/PaletaColores.ts
  var PaletaColores = class {
    constructor(piel, torso, ropa, acento) {
      this.piel = piel;
      this.torso = torso;
      this.ropa = ropa;
      this.acento = acento;
    }
  };

  // src/modelo/catalogos/CatalogoPersonajes.ts
  var _CatalogoPersonajes = class _CatalogoPersonajes {
    static obtenerJugables() {
      return [..._CatalogoPersonajes.jugables];
    }
    static obtener(id) {
      const definicion = [..._CatalogoPersonajes.jugables, ..._CatalogoPersonajes.enemigos].find((d) => d.id === id);
      if (!definicion) throw new Error(`No existe el personaje con id ${id}`);
      return definicion;
    }
  };
  _CatalogoPersonajes.ID_PROTAGONISTA = 1;
  _CatalogoPersonajes.jugables = [
    new DefinicionPersonaje(
      1,
      "Po",
      "Estilo del Guerrero Drag\xF3n",
      "Resistente y con mucho aguante. Lento pero dif\xEDcil de tumbar.",
      new EstadisticasPersonaje(125, 1, 3.2, 9),
      "Panzazo del Drag\xF3n",
      new PaletaColores("#e8dcc0", "#c2562f", "#6b4a2b", "#f2c14e"),
      1,
      1.35
    ),
    new DefinicionPersonaje(
      2,
      "Tigresa",
      "Estilo del Tigre",
      "Golpes potentes y precisos. La m\xE1s equilibrada.",
      new EstadisticasPersonaje(100, 1.2, 4, 10),
      "Garra de Tigre",
      new PaletaColores("#e39a4b", "#b3263a", "#2b2b2b", "#f0d060"),
      1,
      1
    ),
    new DefinicionPersonaje(
      3,
      "Mono",
      "Estilo del Mono",
      "Muy \xE1gil y saltar\xEDn, pega m\xE1s suave.",
      new EstadisticasPersonaje(90, 0.9, 4.6, 11),
      "Bast\xF3n Veloz",
      new PaletaColores("#a77a4f", "#5b7d3a", "#3d3d3d", "#d9b26f"),
      0.92,
      0.95
    ),
    new DefinicionPersonaje(
      4,
      "Grulla",
      "Estilo de la Grulla",
      "El mejor salto del grupo. Ligero y elegante.",
      new EstadisticasPersonaje(85, 0.95, 4.2, 12.5),
      "Viento de Alas",
      new PaletaColores("#f4f1ea", "#4a6fa5", "#2f3e57", "#c9343a"),
      1.05,
      0.85
    ),
    new DefinicionPersonaje(
      5,
      "V\xEDbora",
      "Estilo de la V\xEDbora",
      "R\xE1pida y escurridiza, con golpes encadenados.",
      new EstadisticasPersonaje(85, 0.95, 4.4, 9.5),
      "L\xE1tigo de Seda",
      new PaletaColores("#7fb24a", "#e07aa3", "#3f6e2c", "#ffd866"),
      0.9,
      0.8
    ),
    new DefinicionPersonaje(
      6,
      "Mantis",
      "Estilo de la Mantis",
      "Peque\xF1o pero el m\xE1s fuerte por golpe.",
      new EstadisticasPersonaje(75, 1.25, 4.8, 10.5),
      "Mil Golpes",
      new PaletaColores("#4fa34a", "#7a9e3a", "#2e5a2a", "#e8c547"),
      0.75,
      0.8
    ),
    new DefinicionPersonaje(
      7,
      "Shifu",
      "Estilo del Panda Rojo",
      "Maestro veterano: r\xE1pido y t\xE9cnico.",
      new EstadisticasPersonaje(90, 1.15, 4.5, 11),
      "Palma del Maestro",
      new PaletaColores("#c0603a", "#d8b46a", "#6e4b2a", "#8a2f2f"),
      0.8,
      0.9
    ),
    new DefinicionPersonaje(
      8,
      "Tai Lung",
      "Estilo del Leopardo",
      "Fuerza bruta y velocidad. Un rival temible.",
      new EstadisticasPersonaje(115, 1.2, 4, 10),
      "Golpe Paralizante",
      new PaletaColores("#d8c9a3", "#4b4b5a", "#6d5a8a", "#3c7fb5"),
      1.1,
      1.15
    ),
    new DefinicionPersonaje(
      9,
      "Shen",
      "Estilo del Pavo Real",
      "Astuto, con ataques de largo alcance.",
      new EstadisticasPersonaje(90, 1.05, 4.1, 10),
      "Abanico de Cuchillas",
      new PaletaColores("#f2f2f2", "#8c1d2e", "#2a2a2a", "#d4af37"),
      1,
      0.9
    ),
    new DefinicionPersonaje(
      10,
      "Kai",
      "Estilo del Jade",
      "Enorme y muy resistente, pero lento.",
      new EstadisticasPersonaje(130, 1.15, 3.4, 9),
      "Cadenas de Jade",
      new PaletaColores("#5d7a4a", "#2f6b4f", "#4a3b2a", "#3bd18a"),
      1.2,
      1.3
    )
  ];
  _CatalogoPersonajes.enemigos = [
    new DefinicionPersonaje(
      101,
      "Jabal\xED Bandido",
      "Pelea callejera",
      "Bandido del valle.",
      new EstadisticasPersonaje(90, 0.9, 3.4, 8.5),
      "Embestida",
      new PaletaColores("#7a5a44", "#5a5040", "#3a3328", "#a03030"),
      1,
      1.3
    ),
    new DefinicionPersonaje(
      102,
      "Lobo Guardi\xE1n",
      "Estilo del Lobo",
      "Soldado de \xE9lite.",
      new EstadisticasPersonaje(95, 1, 4, 9.5),
      "Aullido Feroz",
      new PaletaColores("#8a8a95", "#3f3f4a", "#2a2a33", "#b0302c"),
      1.05,
      1
    ),
    new DefinicionPersonaje(
      103,
      "Gorila Carcelero",
      "Fuerza bruta",
      "Vigila la prisi\xF3n.",
      new EstadisticasPersonaje(120, 1.15, 3, 8),
      "Pu\xF1o de Piedra",
      new PaletaColores("#4a4a4a", "#6a6a72", "#333333", "#c4a24a"),
      1.2,
      1.4
    ),
    new DefinicionPersonaje(
      104,
      "Cocodrilo Bandido",
      "Estilo del Pantano",
      "Ladr\xF3n de los muelles.",
      new EstadisticasPersonaje(105, 1.05, 3.4, 8.5),
      "Coletazo",
      new PaletaColores("#5f7a3a", "#7a5c3a", "#3a2e22", "#c25a2a"),
      1.05,
      1.2
    ),
    new DefinicionPersonaje(
      105,
      "Guerrero de Jade",
      "Estilo del Jade",
      "Esp\xEDritu atrapado en jade.",
      new EstadisticasPersonaje(110, 1.1, 3.6, 9),
      "Golpe de Jade",
      new PaletaColores("#3fae7a", "#2c8a5e", "#1f5e42", "#9ff2c8"),
      1.05,
      1.1
    )
  ];
  var CatalogoPersonajes = _CatalogoPersonajes;

  // src/vista/pantallas/VistaHistoria.ts
  var VistaHistoria = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-historia");
      this.alElegirCapitulo = () => {
      };
      this.alCambiarDificultad = () => {
      };
      this.alVolver = () => {
      };
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-ancho", "", this.raiz);
      this.crear("h2", "titulo-seccion", "Modo Historia", panel);
      this.crear("p", "descripcion", "Juegas como Po. Vence a todos los rivales del cap\xEDtulo para desbloquear el siguiente.", panel);
      const fila = this.crear("div", "fila-opciones", "", panel);
      this.crear("span", "etiqueta", "Dificultad:", fila);
      this.selectorDificultad = this.crear("div", "selector", "", fila);
      this.lista = this.crear("div", "lista-capitulos", "", panel);
      const pie = this.crear("div", "fila-botones", "", panel);
      this.boton("Volver", pie, () => this.alVolver(), "boton secundario");
    }
    renderizar(capitulos, capituloMaximo, dificultad) {
      this.selectorDificultad.replaceChildren();
      const opciones = [
        ["FACIL" /* FACIL */, "F\xE1cil"],
        ["MEDIO" /* MEDIO */, "Medio"],
        ["DIFICIL" /* DIFICIL */, "Dif\xEDcil"]
      ];
      for (const [valor, texto] of opciones) {
        const boton = this.boton(texto, this.selectorDificultad, () => this.alCambiarDificultad(valor), "boton-selector");
        boton.classList.toggle("activo", valor === dificultad);
      }
      this.lista.replaceChildren();
      for (const capitulo of capitulos) {
        const bloqueado = capitulo.numero > capituloMaximo;
        const tarjeta = this.crear("button", "tarjeta-capitulo" + (bloqueado ? " bloqueado" : ""), "", this.lista);
        tarjeta.type = "button";
        tarjeta.disabled = bloqueado;
        this.crear("div", "capitulo-numero", `Cap\xEDtulo ${capitulo.numero}`, tarjeta);
        this.crear("div", "capitulo-titulo", bloqueado ? "\u{1F512} Bloqueado" : capitulo.titulo, tarjeta);
        if (!bloqueado) {
          this.crear("div", "capitulo-descripcion", capitulo.descripcion, tarjeta);
          const jefe = CatalogoPersonajes.obtener(capitulo.idJefe).nombre;
          const escenario = CatalogoEscenarios.obtener(capitulo.idEscenario).obtenerNombre();
          this.crear(
            "div",
            "capitulo-detalle",
            `${escenario} \xB7 ${capitulo.totalEnemigos()} rivales \xB7 Jefe: ${jefe} \xB7 +${capitulo.recompensa} monedas`,
            tarjeta
          );
          tarjeta.addEventListener("click", () => this.alElegirCapitulo(capitulo.numero));
        }
      }
    }
  };

  // src/vista/pantallas/VistaSeleccionPersonaje.ts
  var VistaSeleccionPersonaje = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-seleccion");
      this.alElegirPersonaje = () => {
      };
      this.alElegirTurno = () => {
      };
      this.alCambiarControlJugador2 = () => {
      };
      this.alCambiarEscenario = () => {
      };
      this.alConfirmar = () => {
      };
      this.alVolver = () => {
      };
      this.definiciones = [];
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-ancho", "", this.raiz);
      this.crear("h2", "titulo-seccion", "Combate Local", panel);
      this.ranuras = this.crear("div", "ranuras", "", panel);
      this.rejilla = this.crear("div", "rejilla-personajes", "", panel);
      const opciones = this.crear("div", "fila-opciones", "", panel);
      const etiquetaControl = this.crear("label", "etiqueta", "Jugador 2: ", opciones);
      this.selectorControl = this.crear("select", "campo campo-corto", "", etiquetaControl);
      const valores = [
        ["humano", "Humano (mismo teclado)"],
        ["FACIL" /* FACIL */, "CPU F\xE1cil"],
        ["MEDIO" /* MEDIO */, "CPU Medio"],
        ["DIFICIL" /* DIFICIL */, "CPU Dif\xEDcil"]
      ];
      for (const [valor, texto] of valores) {
        const opcion = this.crear("option", "", texto, this.selectorControl);
        opcion.value = valor;
      }
      this.selectorControl.addEventListener("change", () => {
        const valor = this.selectorControl.value;
        this.alCambiarControlJugador2(valor === "humano" ? null : valor);
      });
      const etiquetaEscenario = this.crear("label", "etiqueta", "Escenario: ", opciones);
      this.selectorEscenario = this.crear("select", "campo campo-corto", "", etiquetaEscenario);
      this.selectorEscenario.addEventListener("change", () => this.alCambiarEscenario(Number(this.selectorEscenario.value)));
      this.mensaje = this.crear("p", "mensaje", "", panel);
      const pie = this.crear("div", "fila-botones", "", panel);
      this.boton("Volver", pie, () => this.alVolver(), "boton secundario");
      this.boton("\xA1Pelear!", pie, () => this.alConfirmar(), "boton principal");
    }
    renderizar(definiciones, escenarios) {
      this.definiciones = definiciones;
      this.rejilla.replaceChildren();
      for (const def of definiciones) {
        const tarjeta = this.crear("button", "tarjeta-personaje", "", this.rejilla);
        tarjeta.type = "button";
        tarjeta.dataset.id = String(def.id);
        tarjeta.appendChild(this.crearRetrato(def));
        this.crear("div", "personaje-nombre", def.nombre, tarjeta);
        this.crear("div", "personaje-estilo", def.estilo, tarjeta);
        const est = def.estadisticas;
        this.barra(tarjeta, "Vida", est.salud / 130);
        this.barra(tarjeta, "Fuerza", est.fuerza / 1.25);
        this.barra(tarjeta, "Veloc.", est.velocidad / 4.8);
        tarjeta.title = `${def.descripcion}
Especial: ${def.nombreEspecial}`;
        tarjeta.addEventListener("click", () => this.alElegirPersonaje(def.id));
      }
      this.selectorEscenario.replaceChildren();
      for (const escenario of escenarios) {
        const opcion = this.crear("option", "", escenario.obtenerNombre(), this.selectorEscenario);
        opcion.value = String(escenario.obtenerId());
      }
    }
    actualizarSeleccion(seleccion, turno) {
      this.ranuras.replaceChildren();
      for (const jugador of [1, 2]) {
        const id = jugador === 1 ? seleccion.idJugador1 : seleccion.idJugador2;
        const def = this.definiciones.find((d) => d.id === id);
        const ranura = this.crear("button", `ranura jugador${jugador}` + (turno === jugador ? " activa" : ""), "", this.ranuras);
        ranura.type = "button";
        ranura.addEventListener("click", () => this.alElegirTurno(jugador));
        this.crear("div", "ranura-jugador", jugador === 1 ? "Jugador 1" : "Jugador 2", ranura);
        if (def) {
          ranura.appendChild(this.crearRetrato(def));
          this.crear("div", "personaje-nombre", def.nombre, ranura);
          this.crear("div", "personaje-estilo", `Especial: ${def.nombreEspecial}`, ranura);
        } else {
          this.crear("div", "ranura-vacia", turno === jugador ? "Elige un luchador\u2026" : "\u2014", ranura);
        }
      }
      for (const tarjeta of Array.from(this.rejilla.children)) {
        const id = Number(tarjeta.dataset.id);
        tarjeta.classList.toggle("elegido-j1", id === seleccion.idJugador1);
        tarjeta.classList.toggle("elegido-j2", id === seleccion.idJugador2);
      }
      this.selectorControl.value = seleccion.dificultadCpu ?? "humano";
      this.selectorEscenario.value = String(seleccion.idEscenario);
    }
    mostrarMensaje(texto) {
      this.mensaje.textContent = texto;
      this.mensaje.classList.toggle("error", texto.length > 0);
    }
    crearRetrato(def) {
      const retrato = this.crear("div", "retrato");
      const cuerpo = this.crear("div", "retrato-cuerpo", "", retrato);
      cuerpo.style.background = def.paleta.torso;
      cuerpo.style.borderBottom = `5px solid ${def.paleta.acento}`;
      const cabeza = this.crear("div", "retrato-cabeza", "", retrato);
      cabeza.style.background = def.paleta.piel;
      cabeza.style.borderTop = `4px solid ${def.paleta.acento}`;
      return retrato;
    }
    barra(padre, nombre, valor) {
      const fila = this.crear("div", "fila-estadistica", "", padre);
      this.crear("span", "", nombre, fila);
      const barra = this.crear("div", "mini-barra", "", fila);
      const relleno = this.crear("div", "mini-relleno", "", barra);
      relleno.style.width = `${Math.round(Math.min(1, valor) * 100)}%`;
    }
  };

  // src/vista/pantallas/VistaTienda.ts
  var VistaTienda = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-tienda");
      this.alComprar = () => {
      };
      this.alEquipar = () => {
      };
      this.alVolver = () => {
      };
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-ancho", "", this.raiz);
      const cabecera = this.crear("div", "cabecera-tienda", "", panel);
      this.crear("h2", "titulo-seccion", "Tienda", cabecera);
      this.monedas = this.crear("div", "monedas grande", "", cabecera);
      this.crear("p", "descripcion", "Las skins cambian el color del traje de tu luchador (Jugador 1). Los t\xEDtulos aparecen bajo tu nombre.", panel);
      this.contenido = this.crear("div", "contenido-tienda", "", panel);
      this.mensaje = this.crear("p", "mensaje", "", panel);
      const pie = this.crear("div", "fila-botones", "", panel);
      this.boton("Volver", pie, () => this.alVolver(), "boton secundario");
    }
    renderizar(accesorios, perfil) {
      this.monedas.textContent = `${perfil.obtenerMonedas()} monedas`;
      this.contenido.replaceChildren();
      const secciones = [["SKIN" /* SKIN */, "Skins"], ["TITULO" /* TITULO */, "T\xEDtulos"]];
      for (const [tipo, nombre] of secciones) {
        this.crear("h3", "subtitulo-seccion", nombre, this.contenido);
        const rejilla = this.crear("div", "rejilla-tienda", "", this.contenido);
        for (const accesorio of accesorios.filter((a) => a.obtenerTipo() === tipo)) {
          this.tarjeta(rejilla, accesorio, perfil);
        }
      }
    }
    tarjeta(padre, accesorio, perfil) {
      const tarjeta = this.crear("div", "tarjeta-accesorio", "", padre);
      const muestra = this.crear("div", "muestra", "", tarjeta);
      if (accesorio.obtenerTipo() === "SKIN" /* SKIN */) {
        muestra.style.background = accesorio.obtenerValor();
      } else {
        muestra.classList.add("muestra-titulo");
        muestra.textContent = "\xAB\xBB";
      }
      this.crear("div", "accesorio-nombre", accesorio.obtenerNombre(), tarjeta);
      this.crear("div", "accesorio-descripcion", accesorio.obtenerDescripcion(), tarjeta);
      const id = accesorio.obtenerId();
      if (!perfil.tieneAccesorio(accesorio)) {
        const boton = this.boton(`Comprar \xB7 ${accesorio.obtenerPrecio()}`, tarjeta, () => this.alComprar(id), "boton principal");
        boton.disabled = perfil.obtenerMonedas() < accesorio.obtenerPrecio();
      } else if (perfil.estaEquipado(accesorio)) {
        this.boton("Equipado \u2713 (quitar)", tarjeta, () => this.alEquipar(id), "boton equipado");
      } else {
        this.boton("Equipar", tarjeta, () => this.alEquipar(id));
      }
    }
    mostrarMensaje(texto, esError = false) {
      this.mensaje.textContent = texto;
      this.mensaje.classList.toggle("error", esError);
    }
  };

  // src/modelo/enums/AccionJugador.ts
  var AccionJugador = /* @__PURE__ */ ((AccionJugador2) => {
    AccionJugador2["IZQUIERDA"] = "IZQUIERDA";
    AccionJugador2["DERECHA"] = "DERECHA";
    AccionJugador2["SALTAR"] = "SALTAR";
    AccionJugador2["BLOQUEAR"] = "BLOQUEAR";
    AccionJugador2["PUNO"] = "PUNO";
    AccionJugador2["PATADA"] = "PATADA";
    AccionJugador2["ESPECIAL"] = "ESPECIAL";
    return AccionJugador2;
  })(AccionJugador || {});

  // src/modelo/datos/MapeoControles.ts
  var MapeoControles = class _MapeoControles {
    constructor(asignaciones) {
      this.teclas = /* @__PURE__ */ new Map();
      for (const accion of Object.values(AccionJugador)) {
        this.teclas.set(accion, asignaciones[accion]);
      }
    }
    static porDefectoJugador1() {
      return new _MapeoControles({
        ["IZQUIERDA" /* IZQUIERDA */]: "KeyA",
        ["DERECHA" /* DERECHA */]: "KeyD",
        ["SALTAR" /* SALTAR */]: "KeyW",
        ["BLOQUEAR" /* BLOQUEAR */]: "KeyS",
        ["PUNO" /* PUNO */]: "KeyF",
        ["PATADA" /* PATADA */]: "KeyG",
        ["ESPECIAL" /* ESPECIAL */]: "KeyH"
      });
    }
    static porDefectoJugador2() {
      return new _MapeoControles({
        ["IZQUIERDA" /* IZQUIERDA */]: "ArrowLeft",
        ["DERECHA" /* DERECHA */]: "ArrowRight",
        ["SALTAR" /* SALTAR */]: "ArrowUp",
        ["BLOQUEAR" /* BLOQUEAR */]: "ArrowDown",
        ["PUNO" /* PUNO */]: "KeyK",
        ["PATADA" /* PATADA */]: "KeyL",
        ["ESPECIAL" /* ESPECIAL */]: "KeyO"
      });
    }
    static desdeJSON(datos, porDefecto) {
      const mapeo = porDefecto.clonar();
      if (datos && typeof datos === "object") {
        for (const accion of Object.values(AccionJugador)) {
          const valor = datos[accion];
          if (typeof valor === "string" && valor.length > 0) {
            mapeo.asignar(accion, valor);
          }
        }
      }
      return mapeo;
    }
    /** Texto amigable para mostrar una tecla en pantalla. */
    static etiqueta(codigo) {
      const especiales = {
        ArrowLeft: "\u2190",
        ArrowRight: "\u2192",
        ArrowUp: "\u2191",
        ArrowDown: "\u2193",
        Space: "Espacio",
        Enter: "Enter",
        ShiftLeft: "Shift Izq",
        ShiftRight: "Shift Der",
        ControlLeft: "Ctrl Izq",
        ControlRight: "Ctrl Der",
        Semicolon: "\xD1",
        Comma: ",",
        Period: "."
      };
      if (especiales[codigo]) return especiales[codigo];
      if (codigo.startsWith("Key")) return codigo.slice(3);
      if (codigo.startsWith("Digit")) return codigo.slice(5);
      if (codigo.startsWith("Numpad")) return "Num " + codigo.slice(6);
      return codigo;
    }
    asignar(accion, codigo) {
      this.teclas.set(accion, codigo);
    }
    obtenerCodigo(accion) {
      return this.teclas.get(accion) ?? "";
    }
    accionDe(codigo) {
      for (const [accion, tecla] of this.teclas) {
        if (tecla === codigo) return accion;
      }
      return void 0;
    }
    clonar() {
      return new _MapeoControles(this.toJSON());
    }
    toJSON() {
      const salida = {};
      for (const accion of Object.values(AccionJugador)) {
        salida[accion] = this.obtenerCodigo(accion);
      }
      return salida;
    }
  };

  // src/vista/pantallas/VistaConfiguracion.ts
  var _VistaConfiguracion = class _VistaConfiguracion extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-configuracion");
      this.alCambiarVolumen = () => {
      };
      this.alSolicitarTecla = () => {
      };
      this.alRestaurar = () => {
      };
      this.alVolver = () => {
      };
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-medio", "", this.raiz);
      this.crear("h2", "titulo-seccion", "Opciones", panel);
      this.crear("h3", "subtitulo-seccion", "Volumen", panel);
      this.deslizadorMusica = this.deslizador(panel, "M\xFAsica", (v) => this.alCambiarVolumen("musica", v));
      this.deslizadorEfectos = this.deslizador(panel, "Efectos", (v) => this.alCambiarVolumen("efectos", v));
      this.crear("h3", "subtitulo-seccion", "Controles", panel);
      this.crear("p", "descripcion", "Pulsa un bot\xF3n y luego la tecla nueva (Esc para cancelar).", panel);
      const tabla = this.crear("table", "tabla-controles", "", panel);
      const cabecera = this.crear("tr", "", "", this.crear("thead", "", "", tabla));
      for (const texto of ["Acci\xF3n", "Jugador 1", "Jugador 2"]) this.crear("th", "", texto, cabecera);
      this.tabla = this.crear("tbody", "", "", tabla);
      this.mensaje = this.crear("p", "mensaje", "", panel);
      const pie = this.crear("div", "fila-botones", "", panel);
      this.boton("Restaurar controles", pie, () => this.alRestaurar(), "boton secundario");
      this.boton("Guardar y volver", pie, () => this.alVolver(), "boton principal");
    }
    deslizador(padre, nombre, alCambiar) {
      const fila = this.crear("label", "fila-deslizador", "", padre);
      this.crear("span", "", nombre, fila);
      const entrada = this.crear("input", "", "", fila);
      entrada.type = "range";
      entrada.min = "0";
      entrada.max = "100";
      entrada.addEventListener("input", () => alCambiar(Number(entrada.value) / 100));
      return entrada;
    }
    renderizar(configuracion, esperando = null) {
      this.deslizadorMusica.value = String(Math.round(configuracion.obtenerVolumenMusica() * 100));
      this.deslizadorEfectos.value = String(Math.round(configuracion.obtenerVolumenEfectos() * 100));
      this.tabla.replaceChildren();
      for (const accion of Object.values(AccionJugador)) {
        const fila = this.crear("tr", "", "", this.tabla);
        this.crear("td", "", _VistaConfiguracion.NOMBRES[accion], fila);
        for (const jugador of [1, 2]) {
          const celda = this.crear("td", "", "", fila);
          const espera = esperando?.jugador === jugador && esperando.accion === accion;
          const texto = espera ? "Pulsa una tecla\u2026" : MapeoControles.etiqueta(configuracion.obtenerMapeo(jugador).obtenerCodigo(accion));
          const boton = this.boton(texto, celda, () => this.alSolicitarTecla(jugador, accion), "boton-tecla");
          boton.classList.toggle("esperando", espera);
        }
      }
    }
    mostrarMensaje(texto) {
      this.mensaje.textContent = texto;
    }
  };
  _VistaConfiguracion.NOMBRES = {
    ["IZQUIERDA" /* IZQUIERDA */]: "Izquierda",
    ["DERECHA" /* DERECHA */]: "Derecha",
    ["SALTAR" /* SALTAR */]: "Saltar",
    ["BLOQUEAR" /* BLOQUEAR */]: "Bloquear",
    ["PUNO" /* PUNO */]: "Pu\xF1o",
    ["PATADA" /* PATADA */]: "Patada",
    ["ESPECIAL" /* ESPECIAL */]: "Especial"
  };
  var VistaConfiguracion = _VistaConfiguracion;

  // src/vista/pantallas/VistaResultado.ts
  var VistaResultado = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-resultado");
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-estrecho", "", this.raiz);
      this.titulo = this.crear("h2", "titulo-resultado", "", panel);
      this.lineas = this.crear("div", "lineas-resultado", "", panel);
      this.botones = this.crear("div", "menu-vertical", "", panel);
    }
    mostrarResultado(resultado, alContinuar, alReintentar) {
      this.titulo.textContent = resultado.titulo;
      this.titulo.classList.toggle("victoria", resultado.victoria);
      this.lineas.replaceChildren();
      for (const linea of resultado.lineas) this.crear("div", "", linea, this.lineas);
      this.botones.replaceChildren();
      if (alReintentar) this.boton("Jugar otra vez", this.botones, alReintentar, "boton principal");
      this.boton("Volver", this.botones, alContinuar, alReintentar ? "boton secundario" : "boton principal");
    }
  };

  // src/vista/pantallas/VistaHUD.ts
  var VistaHUD = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-hud", "superpuesta");
      this.nombres = [];
      this.subtitulos = [];
      this.vidas = [];
      this.vidasRetrasadas = [];
      this.chis = [];
      this.construir();
    }
    construir() {
      const superior = this.crear("div", "hud-superior", "", this.raiz);
      for (const lado of [1, 2]) {
        if (lado === 2) {
          const centro = this.crear("div", "hud-centro", "", superior);
          this.tiempo = this.crear("div", "hud-tiempo", "60", centro);
          this.info = this.crear("div", "hud-info", "", centro);
        }
        const bloque = this.crear("div", `hud-lado lado${lado}`, "", superior);
        this.nombres.push(this.crear("div", "hud-nombre", "", bloque));
        this.subtitulos.push(this.crear("div", "hud-subtitulo", "", bloque));
        const vida = this.crear("div", "barra-vida", "", bloque);
        this.vidasRetrasadas.push(this.crear("div", "relleno-retrasado", "", vida));
        this.vidas.push(this.crear("div", "relleno", "", vida));
        const chi = this.crear("div", "barra-chi", "", bloque);
        this.chis.push(this.crear("div", "relleno", "", chi));
      }
      this.anuncio = this.crear("div", "hud-anuncio", "", this.raiz);
      this.anuncioTitulo = this.crear("div", "anuncio-titulo", "", this.anuncio);
      this.anuncioSubtitulo = this.crear("div", "anuncio-subtitulo", "", this.anuncio);
      this.ayuda = this.crear("div", "hud-ayuda", "", this.raiz);
    }
    configurarLuchadores(nombre1, subtitulo1, nombre2, subtitulo2) {
      this.nombres[0].textContent = nombre1;
      this.subtitulos[0].textContent = subtitulo1;
      this.nombres[1].textContent = nombre2;
      this.subtitulos[1].textContent = subtitulo2;
    }
    actualizarVida(lado, porcentaje) {
      const ancho = `${Math.max(0, Math.min(1, porcentaje)) * 100}%`;
      this.vidas[lado - 1].style.width = ancho;
      this.vidasRetrasadas[lado - 1].style.width = ancho;
      this.vidas[lado - 1].classList.toggle("critica", porcentaje < 0.25);
    }
    actualizarChi(lado, porcentaje) {
      const barra = this.chis[lado - 1];
      barra.style.width = `${Math.max(0, Math.min(1, porcentaje)) * 100}%`;
      barra.classList.toggle("lleno", porcentaje >= 1);
    }
    actualizarTiempo(segundos) {
      const texto = String(segundos);
      if (this.tiempo.textContent !== texto) this.tiempo.textContent = texto;
      this.tiempo.classList.toggle("urgente", segundos <= 10);
    }
    actualizarInfo(texto) {
      if (this.info.textContent !== texto) this.info.textContent = texto;
    }
    anunciar(titulo, subtitulo = "") {
      this.anuncioTitulo.textContent = titulo;
      this.anuncioSubtitulo.textContent = subtitulo;
      this.anuncio.classList.remove("mostrar");
      void this.anuncio.offsetWidth;
      this.anuncio.classList.add("mostrar");
    }
    mostrarAyuda(texto) {
      this.ayuda.textContent = texto;
    }
  };

  // src/vista/pantallas/VistaPausa.ts
  var VistaPausa = class extends Pantalla {
    constructor(contenedor) {
      super(contenedor, "pantalla-pausa", "superpuesta oscurecida");
      this.alReanudar = () => {
      };
      this.alAbandonar = () => {
      };
      this.construir();
    }
    construir() {
      const panel = this.crear("div", "panel panel-estrecho", "", this.raiz);
      this.crear("h2", "titulo-seccion", "Pausa", panel);
      this.controles = this.crear("div", "resumen-controles", "", panel);
      const menu = this.crear("div", "menu-vertical", "", panel);
      this.boton("Reanudar (Esc)", menu, () => this.alReanudar(), "boton principal");
      this.boton("Abandonar partida", menu, () => this.alAbandonar(), "boton secundario");
    }
    mostrarControles(lineas) {
      this.controles.replaceChildren();
      for (const linea of lineas) this.crear("div", "", linea, this.controles);
    }
  };

  // src/modelo/AccesorioTienda.ts
  var AccesorioTienda = class {
    constructor(idAccesorio, nombre, precio, tipo, descripcion, valor = "") {
      this.idAccesorio = idAccesorio;
      this.nombre = nombre;
      this.precio = precio;
      this.tipo = tipo;
      this.descripcion = descripcion;
      this.valor = valor;
    }
    obtenerId() {
      return this.idAccesorio;
    }
    obtenerNombre() {
      return this.nombre;
    }
    obtenerPrecio() {
      return this.precio;
    }
    obtenerTipo() {
      return this.tipo;
    }
    obtenerDescripcion() {
      return this.descripcion;
    }
    obtenerValor() {
      return this.valor;
    }
  };

  // src/modelo/catalogos/CatalogoAccesorios.ts
  var _CatalogoAccesorios = class _CatalogoAccesorios {
    static obtenerTodos() {
      return [..._CatalogoAccesorios.accesorios];
    }
    static obtener(id) {
      return _CatalogoAccesorios.accesorios.find((a) => a.obtenerId() === id);
    }
  };
  _CatalogoAccesorios.accesorios = [
    new AccesorioTienda(1, "T\xFAnica Dorada", 100, "SKIN" /* SKIN */, "Traje color oro para tu luchador.", "#d4a017"),
    new AccesorioTienda(2, "Sombra Nocturna", 150, "SKIN" /* SKIN */, "Traje oscuro de ninja.", "#2b2d42"),
    new AccesorioTienda(3, "Jade Imperial", 200, "SKIN" /* SKIN */, "Traje verde jade del palacio.", "#2e9e6a"),
    new AccesorioTienda(4, "Llama Carmes\xED", 250, "SKIN" /* SKIN */, "Traje rojo fuego.", "#c0392b"),
    new AccesorioTienda(5, "Maestro de los Fideos", 50, "TITULO" /* TITULO */, "T\xEDtulo que aparece bajo tu nombre."),
    new AccesorioTienda(6, "Pu\xF1o de Jade", 120, "TITULO" /* TITULO */, "T\xEDtulo que aparece bajo tu nombre."),
    new AccesorioTienda(7, "Leyenda del Valle", 300, "TITULO" /* TITULO */, "T\xEDtulo que aparece bajo tu nombre."),
    new AccesorioTienda(8, "Guerrero Drag\xF3n", 500, "TITULO" /* TITULO */, "El t\xEDtulo m\xE1s prestigioso.")
  ];
  var CatalogoAccesorios = _CatalogoAccesorios;

  // src/modelo/PerfilJugador.ts
  var PerfilJugador = class _PerfilJugador {
    constructor() {
      this.monedas = 100;
      this.victorias = 0;
      this.derrotas = 0;
      this.experiencia = 0;
      this.capituloMaximo = 1;
      this.accesoriosAdquiridos = [];
      this.skinEquipada = null;
      this.tituloEquipado = null;
    }
    static desdeJSON(datos) {
      const perfil = new _PerfilJugador();
      if (!datos || typeof datos !== "object") return perfil;
      const d = datos;
      const numero = (valor, defecto) => typeof valor === "number" ? valor : defecto;
      perfil.monedas = numero(d.monedas, 100);
      perfil.victorias = numero(d.victorias, 0);
      perfil.derrotas = numero(d.derrotas, 0);
      perfil.experiencia = numero(d.experiencia, 0);
      perfil.capituloMaximo = numero(d.capituloMaximo, 1);
      const ids = Array.isArray(d.accesorios) ? d.accesorios : [];
      perfil.accesoriosAdquiridos = ids.map((id) => CatalogoAccesorios.obtener(Number(id))).filter((a) => a !== void 0);
      perfil.skinEquipada = perfil.buscarAdquirido(d.skin);
      perfil.tituloEquipado = perfil.buscarAdquirido(d.titulo);
      return perfil;
    }
    buscarAdquirido(id) {
      if (typeof id !== "number") return null;
      return this.accesoriosAdquiridos.find((a) => a.obtenerId() === id) ?? null;
    }
    agregarMonedas(cantidad) {
      this.monedas += Math.max(0, Math.round(cantidad));
    }
    /** Descuenta monedas si alcanzan. Devuelve false si no hay suficientes. */
    gastarMonedas(cantidad) {
      if (cantidad > this.monedas) return false;
      this.monedas -= cantidad;
      return true;
    }
    adquirirAccesorio(accesorio) {
      if (!this.tieneAccesorio(accesorio)) this.accesoriosAdquiridos.push(accesorio);
    }
    tieneAccesorio(accesorio) {
      return this.accesoriosAdquiridos.some((a) => a.obtenerId() === accesorio.obtenerId());
    }
    /** Equipa el accesorio; si ya estaba equipado, lo quita. */
    equiparAccesorio(accesorio) {
      if (!this.tieneAccesorio(accesorio)) return false;
      if (accesorio.obtenerTipo() === "SKIN" /* SKIN */) {
        this.skinEquipada = this.estaEquipado(accesorio) ? null : accesorio;
      } else {
        this.tituloEquipado = this.estaEquipado(accesorio) ? null : accesorio;
      }
      return true;
    }
    estaEquipado(accesorio) {
      const id = accesorio.obtenerId();
      return this.skinEquipada?.obtenerId() === id || this.tituloEquipado?.obtenerId() === id;
    }
    registrarResultado(victoria) {
      if (victoria) {
        this.victorias++;
        this.experiencia += 50;
      } else {
        this.derrotas++;
        this.experiencia += 15;
      }
    }
    desbloquearCapitulo(numero) {
      this.capituloMaximo = Math.max(this.capituloMaximo, numero);
    }
    obtenerNivel() {
      return Math.floor(this.experiencia / 150) + 1;
    }
    obtenerMonedas() {
      return this.monedas;
    }
    obtenerVictorias() {
      return this.victorias;
    }
    obtenerDerrotas() {
      return this.derrotas;
    }
    obtenerExperiencia() {
      return this.experiencia;
    }
    obtenerCapituloMaximo() {
      return this.capituloMaximo;
    }
    obtenerSkinEquipada() {
      return this.skinEquipada;
    }
    obtenerTituloEquipado() {
      return this.tituloEquipado;
    }
    toJSON() {
      return {
        monedas: this.monedas,
        victorias: this.victorias,
        derrotas: this.derrotas,
        experiencia: this.experiencia,
        capituloMaximo: this.capituloMaximo,
        accesorios: this.accesoriosAdquiridos.map((a) => a.obtenerId()),
        skin: this.skinEquipada?.obtenerId() ?? null,
        titulo: this.tituloEquipado?.obtenerId() ?? null
      };
    }
  };

  // src/modelo/Usuario.ts
  var Usuario = class _Usuario {
    constructor(idUsuario, username, contrasenaHash, perfil) {
      this.idUsuario = idUsuario;
      this.username = username;
      this.contrasenaHash = contrasenaHash;
      this.perfil = perfil ?? new PerfilJugador();
    }
    static crear(username, contrasena) {
      return new _Usuario(Date.now(), username, _Usuario.hashear(username.toLowerCase() + ":" + contrasena));
    }
    static desdeJSON(datos) {
      if (typeof datos.username !== "string" || typeof datos.contrasenaHash !== "string") return null;
      return new _Usuario(
        Number(datos.idUsuario) || Date.now(),
        datos.username,
        datos.contrasenaHash,
        PerfilJugador.desdeJSON(datos.perfil)
      );
    }
    /** Hash FNV-1a de 64 bits (dos pasadas de 32) en hexadecimal. */
    static hashear(texto) {
      let h1 = 2166136261;
      let h2 = 16777619;
      for (let i = 0; i < texto.length; i++) {
        const c = texto.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
        h2 = Math.imul(h2 ^ c, 1540483477) >>> 0;
      }
      return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
    }
    validarContrasena(contrasena) {
      return _Usuario.hashear(this.username.toLowerCase() + ":" + contrasena) === this.contrasenaHash;
    }
    obtenerId() {
      return this.idUsuario;
    }
    obtenerUsername() {
      return this.username;
    }
    obtenerPerfil() {
      return this.perfil;
    }
    toJSON() {
      return {
        idUsuario: this.idUsuario,
        username: this.username,
        contrasenaHash: this.contrasenaHash,
        perfil: this.perfil.toJSON()
      };
    }
  };

  // src/modelo/datos/Configuracion.ts
  var Configuracion = class _Configuracion {
    constructor() {
      this.volumenMusica = 0.4;
      this.volumenEfectos = 0.8;
      this.mapeoJugador1 = MapeoControles.porDefectoJugador1();
      this.mapeoJugador2 = MapeoControles.porDefectoJugador2();
    }
    static desdeJSON(datos) {
      const config = new _Configuracion();
      if (datos && typeof datos === "object") {
        const d = datos;
        if (typeof d.volumenMusica === "number") config.establecerVolumenMusica(d.volumenMusica);
        if (typeof d.volumenEfectos === "number") config.establecerVolumenEfectos(d.volumenEfectos);
        config.mapeoJugador1 = MapeoControles.desdeJSON(d.jugador1, MapeoControles.porDefectoJugador1());
        config.mapeoJugador2 = MapeoControles.desdeJSON(d.jugador2, MapeoControles.porDefectoJugador2());
      }
      return config;
    }
    obtenerVolumenMusica() {
      return this.volumenMusica;
    }
    obtenerVolumenEfectos() {
      return this.volumenEfectos;
    }
    establecerVolumenMusica(valor) {
      this.volumenMusica = Math.min(1, Math.max(0, valor));
    }
    establecerVolumenEfectos(valor) {
      this.volumenEfectos = Math.min(1, Math.max(0, valor));
    }
    obtenerMapeo(jugador) {
      return jugador === 1 ? this.mapeoJugador1 : this.mapeoJugador2;
    }
    restaurarControles() {
      this.mapeoJugador1 = MapeoControles.porDefectoJugador1();
      this.mapeoJugador2 = MapeoControles.porDefectoJugador2();
    }
    toJSON() {
      return {
        volumenMusica: this.volumenMusica,
        volumenEfectos: this.volumenEfectos,
        jugador1: this.mapeoJugador1.toJSON(),
        jugador2: this.mapeoJugador2.toJSON()
      };
    }
  };

  // src/controlador/GuardadoController.ts
  var _GuardadoController = class _GuardadoController {
    constructor() {
      this.memoria = /* @__PURE__ */ new Map();
    }
    static obtenerInstancia() {
      if (!_GuardadoController.instancia) _GuardadoController.instancia = new _GuardadoController();
      return _GuardadoController.instancia;
    }
    leer(clave) {
      try {
        const valor = window.localStorage.getItem(clave);
        if (valor !== null) return valor;
      } catch {
      }
      return this.memoria.get(clave) ?? null;
    }
    escribir(clave, valor) {
      this.memoria.set(clave, valor);
      try {
        window.localStorage.setItem(clave, valor);
      } catch {
      }
    }
    leerUsuariosCrudos() {
      try {
        const datos = JSON.parse(this.leer(_GuardadoController.CLAVE_USUARIOS) ?? "[]");
        return Array.isArray(datos) ? datos : [];
      } catch {
        return [];
      }
    }
    buscarUsuario(username) {
      const buscado = username.toLowerCase();
      const crudo = this.leerUsuariosCrudos().find(
        (u) => typeof u.username === "string" && u.username.toLowerCase() === buscado
      );
      return crudo ? Usuario.desdeJSON(crudo) : null;
    }
    guardarUsuario(usuario) {
      const lista = this.leerUsuariosCrudos().filter((u) => Number(u.idUsuario) !== usuario.obtenerId());
      lista.push(usuario.toJSON());
      this.escribir(_GuardadoController.CLAVE_USUARIOS, JSON.stringify(lista));
    }
    cargarConfiguracion() {
      try {
        return Configuracion.desdeJSON(JSON.parse(this.leer(_GuardadoController.CLAVE_CONFIGURACION) ?? "null"));
      } catch {
        return new Configuracion();
      }
    }
    guardarConfiguracion(configuracion) {
      this.escribir(_GuardadoController.CLAVE_CONFIGURACION, JSON.stringify(configuracion.toJSON()));
    }
  };
  _GuardadoController.instancia = null;
  _GuardadoController.CLAVE_USUARIOS = "kfp_usuarios";
  _GuardadoController.CLAVE_CONFIGURACION = "kfp_configuracion";
  var GuardadoController = _GuardadoController;

  // src/controlador/AudioController.ts
  var _AudioController = class _AudioController {
    constructor() {
      this.contexto = null;
      this.salidaEfectos = null;
      this.salidaMusica = null;
      this.ruido = null;
      this.volumenEfectos = 0.8;
      this.volumenMusica = 0.4;
      this.intervaloMusica = null;
      this.paso = 0;
      this.nota = 2;
      this.modoPelea = false;
    }
    static obtenerInstancia() {
      if (!_AudioController.instancia) _AudioController.instancia = new _AudioController();
      return _AudioController.instancia;
    }
    /** Los navegadores solo permiten sonido después de una interacción del usuario. */
    desbloquear() {
      const ctx = this.obtenerContexto();
      if (ctx && this.intervaloMusica === null) this.iniciarMusica();
    }
    obtenerContexto() {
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
      if (this.contexto.state === "suspended") void this.contexto.resume();
      return this.contexto;
    }
    aplicarConfiguracion(configuracion) {
      this.volumenEfectos = configuracion.obtenerVolumenEfectos();
      this.volumenMusica = configuracion.obtenerVolumenMusica();
      this.aplicarVolumenes();
    }
    aplicarVolumenes() {
      if (this.salidaEfectos) this.salidaEfectos.gain.value = this.volumenEfectos * 0.6;
      if (this.salidaMusica) this.salidaMusica.gain.value = this.volumenMusica * 0.35;
    }
    establecerModoPelea(enPelea) {
      if (this.modoPelea === enPelea) return;
      this.modoPelea = enPelea;
      if (this.intervaloMusica !== null) {
        window.clearInterval(this.intervaloMusica);
        this.intervaloMusica = null;
        this.iniciarMusica();
      }
    }
    iniciarMusica() {
      const intervalo = this.modoPelea ? 170 : 300;
      this.intervaloMusica = window.setInterval(() => this.tocarPasoMusica(), intervalo);
    }
    tocarPasoMusica() {
      const ctx = this.contexto;
      if (!ctx || !this.salidaMusica || this.volumenMusica <= 0) return;
      this.paso++;
      if (this.paso % 4 === 0) this.tono(70, 0.25, "sine", 0.5, this.salidaMusica, 40);
      if (this.modoPelea && this.paso % 2 === 1) this.tono(110, 0.12, "triangle", 0.18, this.salidaMusica, 60);
      if (Math.random() < (this.modoPelea ? 0.75 : 0.55)) {
        this.nota = Math.max(0, Math.min(_AudioController.ESCALA.length - 1, this.nota + Math.floor(Math.random() * 5) - 2));
        const frecuencia = 293.66 * Math.pow(2, _AudioController.ESCALA[this.nota] / 12);
        this.tono(frecuencia, 0.35, "triangle", 0.35, this.salidaMusica);
      }
    }
    tono(frecuencia, duracion, forma, volumen, salida, frecuenciaFinal) {
      const ctx = this.contexto;
      if (!ctx) return;
      const ahora = ctx.currentTime;
      const oscilador = ctx.createOscillator();
      const ganancia = ctx.createGain();
      oscilador.type = forma;
      oscilador.frequency.setValueAtTime(frecuencia, ahora);
      if (frecuenciaFinal) oscilador.frequency.exponentialRampToValueAtTime(frecuenciaFinal, ahora + duracion);
      ganancia.gain.setValueAtTime(volumen, ahora);
      ganancia.gain.exponentialRampToValueAtTime(1e-3, ahora + duracion);
      oscilador.connect(ganancia).connect(salida);
      oscilador.start(ahora);
      oscilador.stop(ahora + duracion + 0.02);
    }
    chasquido(duracion, volumen, frecuenciaFiltro) {
      const ctx = this.contexto;
      if (!ctx || !this.ruido || !this.salidaEfectos) return;
      const ahora = ctx.currentTime;
      const fuente = ctx.createBufferSource();
      fuente.buffer = this.ruido;
      const filtro = ctx.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = frecuenciaFiltro;
      const ganancia = ctx.createGain();
      ganancia.gain.setValueAtTime(volumen, ahora);
      ganancia.gain.exponentialRampToValueAtTime(1e-3, ahora + duracion);
      fuente.connect(filtro).connect(ganancia).connect(this.salidaEfectos);
      fuente.start(ahora);
      fuente.stop(ahora + duracion + 0.02);
    }
    reproducir(sonido) {
      if (!this.obtenerContexto() || !this.salidaEfectos) return;
      const salida = this.salidaEfectos;
      switch (sonido) {
        case "golpe":
          this.chasquido(0.09, 0.9, 1800);
          this.tono(140, 0.12, "sine", 0.9, salida, 50);
          break;
        case "bloqueo":
          this.tono(900, 0.06, "square", 0.25, salida, 600);
          this.chasquido(0.05, 0.4, 4e3);
          break;
        case "ko":
          this.tono(420, 0.7, "sine", 0.8, salida, 50);
          this.chasquido(0.3, 0.7, 900);
          break;
        case "especial":
          this.tono(220, 0.35, "sawtooth", 0.35, salida, 880);
          this.chasquido(0.2, 0.6, 2500);
          break;
        case "menu":
          this.tono(660, 0.06, "triangle", 0.4, salida);
          break;
        case "compra":
          this.tono(880, 0.12, "triangle", 0.5, salida);
          window.setTimeout(() => this.tono(1320, 0.2, "triangle", 0.5, salida), 90);
          break;
        case "error":
          this.tono(200, 0.18, "square", 0.3, salida, 150);
          break;
        case "gong":
          this.tono(180, 1.4, "sine", 0.7, salida, 170);
          this.tono(271, 1, "sine", 0.35, salida, 260);
          break;
      }
    }
  };
  _AudioController.instancia = null;
  _AudioController.ESCALA = [0, 2, 4, 7, 9, 12, 14, 16];
  var AudioController = _AudioController;

  // src/modelo/combate/ComandoLuchador.ts
  var ComandoLuchador = class {
    constructor() {
      this.direccion = 0;
      this.saltar = false;
      this.bloquear = false;
      this.puno = false;
      this.patada = false;
      this.especial = false;
    }
  };

  // src/controlador/EntradaController.ts
  var EntradaController = class {
    constructor(configuracion) {
      this.configuracion = configuracion;
      this.mantenidas = /* @__PURE__ */ new Set();
      this.recienPulsadas = /* @__PURE__ */ new Set();
      this.capturador = null;
      window.addEventListener("keydown", (evento) => this.alPulsar(evento));
      window.addEventListener("keyup", (evento) => this.mantenidas.delete(evento.code));
      window.addEventListener("blur", () => {
        this.mantenidas.clear();
        this.recienPulsadas.clear();
      });
    }
    alPulsar(evento) {
      if (this.capturador) {
        evento.preventDefault();
        const capturador = this.capturador;
        this.capturador = null;
        capturador(evento.code);
        return;
      }
      const enCampoDeTexto = evento.target instanceof HTMLInputElement || evento.target instanceof HTMLSelectElement;
      if (enCampoDeTexto) return;
      if (!evento.repeat) this.recienPulsadas.add(evento.code);
      this.mantenidas.add(evento.code);
      if (this.esTeclaDeJuego(evento.code)) evento.preventDefault();
    }
    esTeclaDeJuego(codigo) {
      if (codigo === "Space" || codigo.startsWith("Arrow")) return true;
      return [1, 2].some((j) => this.configuracion.obtenerMapeo(j).accionDe(codigo) !== void 0);
    }
    comandoJugador(jugador) {
      const mapeo = this.configuracion.obtenerMapeo(jugador);
      const mantenida = (accion) => this.mantenidas.has(mapeo.obtenerCodigo(accion));
      const pulsada = (accion) => this.recienPulsadas.has(mapeo.obtenerCodigo(accion));
      const comando = new ComandoLuchador();
      comando.direccion = (mantenida("DERECHA" /* DERECHA */) ? 1 : 0) - (mantenida("IZQUIERDA" /* IZQUIERDA */) ? 1 : 0);
      comando.bloquear = mantenida("BLOQUEAR" /* BLOQUEAR */);
      comando.saltar = pulsada("SALTAR" /* SALTAR */);
      comando.puno = pulsada("PUNO" /* PUNO */);
      comando.patada = pulsada("PATADA" /* PATADA */);
      comando.especial = pulsada("ESPECIAL" /* ESPECIAL */);
      return comando;
    }
    fuePulsada(codigo) {
      return this.recienPulsadas.has(codigo);
    }
    /** La siguiente tecla que se pulse se entrega al callback (para reasignar controles). */
    capturarSiguienteTecla(callback) {
      this.capturador = callback;
    }
    cancelarCaptura() {
      this.capturador = null;
    }
    /** Se llama al final de cada frame. */
    finFrame() {
      this.recienPulsadas.clear();
    }
  };

  // src/controlador/NavegacionController.ts
  var NavegacionController = class {
    constructor() {
      this.pantallas = /* @__PURE__ */ new Map();
      this.actual = null;
    }
    registrar(nombre, pantalla) {
      this.pantallas.set(nombre, pantalla);
    }
    mostrar(nombre) {
      for (const [clave, pantalla] of this.pantallas) {
        if (clave !== nombre) pantalla.ocultar();
      }
      this.pantallas.get(nombre)?.mostrar();
      this.actual = nombre;
    }
    ocultarTodas() {
      for (const pantalla of this.pantallas.values()) pantalla.ocultar();
      this.actual = null;
    }
    obtenerActual() {
      return this.actual;
    }
  };

  // src/vista/webgl/Camara2D.ts
  var Camara2D = class {
    constructor() {
      this.centroX = 0;
      this.centroY = 2.5;
      this.mitadAlto = 3.4;
      this.aspecto = 16 / 9;
      this.desplazamientoX = 0;
      this.desplazamientoY = 0;
    }
    mitadAncho() {
      return this.mitadAlto * this.aspecto;
    }
    /** Valores para el uniform u_camara del shader: centro (con temblor) y medio tamaño visible. */
    valoresUniforme() {
      return [this.centroX + this.desplazamientoX, this.centroY + this.desplazamientoY, this.mitadAncho(), this.mitadAlto];
    }
  };

  // src/controlador/CamaraController.ts
  var CamaraController = class {
    constructor() {
      this.camara = new Camara2D();
      this.temblor = 0;
      this.tiempoMenu = 0;
    }
    obtenerCamara() {
      return this.camara;
    }
    seguir(a, b, limite, dt) {
      const maximo = Math.max(0, limite + 0.9 - this.camara.mitadAncho());
      const objetivo = Math.max(-maximo, Math.min(maximo, (a.posicion.x + b.posicion.x) / 2));
      this.camara.centroX += (objetivo - this.camara.centroX) * Math.min(1, dt * 5);
      this.aplicarTemblor(dt);
    }
    temblar(intensidad) {
      this.temblor = Math.max(this.temblor, intensidad);
    }
    aplicarTemblor(dt) {
      if (this.temblor > 0) {
        this.camara.desplazamientoX = (Math.random() - 0.5) * this.temblor;
        this.camara.desplazamientoY = (Math.random() - 0.5) * this.temblor;
        this.temblor = Math.max(0, this.temblor - dt * 1.5);
      } else {
        this.camara.desplazamientoX = 0;
        this.camara.desplazamientoY = 0;
      }
    }
    derivaMenu(dt) {
      this.tiempoMenu += dt;
      this.camara.centroX = Math.sin(this.tiempoMenu * 0.08) * 4;
      this.camara.desplazamientoX = 0;
      this.camara.desplazamientoY = 0;
    }
    reiniciar() {
      this.camara.centroX = 0;
      this.temblor = 0;
    }
  };

  // src/modelo/Enemigo.ts
  var Enemigo = class _Enemigo extends Personaje {
    constructor(definicion, dificultad, estrategia, recompensaMonedas) {
      super(definicion, _Enemigo.multiplicadorSalud(dificultad), _Enemigo.multiplicadorFuerza(dificultad));
      this.enfriamientoEspecial = 4;
      this.dificultad = dificultad;
      this.estrategia = estrategia;
      this.recompensaMonedas = recompensaMonedas;
    }
    static multiplicadorSalud(dificultad) {
      switch (dificultad) {
        case "FACIL" /* FACIL */:
          return 0.8;
        case "MEDIO" /* MEDIO */:
          return 1;
        case "DIFICIL" /* DIFICIL */:
          return 1.1;
        case "JEFE" /* JEFE */:
          return 1.35;
      }
    }
    static multiplicadorFuerza(dificultad) {
      switch (dificultad) {
        case "FACIL" /* FACIL */:
          return 0.7;
        case "MEDIO" /* MEDIO */:
          return 0.9;
        case "DIFICIL" /* DIFICIL */:
          return 1;
        case "JEFE" /* JEFE */:
          return 1.1;
      }
    }
    ejecutarAtaqueEspecial(objetivo) {
      objetivo.recibirDano(this.calcularDano(this.obtenerAtaque("ESPECIAL" /* ESPECIAL */)));
    }
    puedeUsarEspecial() {
      return this.enfriamientoEspecial <= 0;
    }
    obtenerCargaEspecial() {
      return 1 - Math.max(0, this.enfriamientoEspecial) / this.duracionEnfriamiento();
    }
    /** Pide a su estrategia (Strategy) el comando para este frame. */
    decidirAccion(objetivo, dt) {
      return this.estrategia.decidir(this, objetivo, dt);
    }
    actualizar(dt) {
      super.actualizar(dt);
      this.enfriamientoEspecial -= dt;
    }
    alIniciarAtaque(tipo) {
      if (tipo === "ESPECIAL" /* ESPECIAL */) {
        this.enfriamientoEspecial = this.duracionEnfriamiento();
        this.eventos.emitir(new EventoPersonaje("ESPECIAL" /* ESPECIAL */, this));
      }
    }
    duracionEnfriamiento() {
      return this.dificultad === "JEFE" /* JEFE */ ? 6 : 9;
    }
    obtenerDificultad() {
      return this.dificultad;
    }
    obtenerRecompensa() {
      return this.recompensaMonedas;
    }
  };

  // src/controlador/HUDController.ts
  var HUDController = class {
    constructor(vista, audio) {
      this.vista = vista;
      this.audio = audio;
      this.modo = null;
      this.luchadores = [];
      this.subtitulos = ["", ""];
      this.observadorPartida = {
        notificar: (evento) => this.alEventoPartida(evento)
      };
    }
    vincular(modo, subtitulos) {
      this.desvincular();
      this.modo = modo;
      this.subtitulos = subtitulos;
      modo.eventos.suscribir(this.observadorPartida);
      this.vincularLuchadores();
      this.vista.mostrar();
    }
    vincularLuchadores() {
      if (!this.modo) return;
      for (const luchador of this.luchadores) luchador.eventos.desuscribir(this);
      this.luchadores = [...this.modo.obtenerLuchadores()];
      this.luchadores.forEach((luchador) => luchador.eventos.suscribir(this));
      const [a, b] = this.luchadores;
      this.vista.configurarLuchadores(
        a.obtenerNombre(),
        this.subtituloDe(a, this.subtitulos[0]),
        b.obtenerNombre(),
        this.subtituloDe(b, this.subtitulos[1])
      );
      this.vista.actualizarVida(1, a.porcentajeSalud());
      this.vista.actualizarVida(2, b.porcentajeSalud());
    }
    subtituloDe(luchador, preferido) {
      if (preferido) return preferido;
      if (luchador instanceof Enemigo) {
        const nombres = {
          ["FACIL" /* FACIL */]: "Rival \xB7 f\xE1cil",
          ["MEDIO" /* MEDIO */]: "Rival \xB7 medio",
          ["DIFICIL" /* DIFICIL */]: "Rival \xB7 dif\xEDcil",
          ["JEFE" /* JEFE */]: "Jefe del cap\xEDtulo"
        };
        return nombres[luchador.obtenerDificultad()];
      }
      return luchador instanceof PersonajeJugable ? luchador.obtenerEstilo() : "";
    }
    notificar(evento) {
      const lado = this.luchadores.indexOf(evento.personaje) + 1;
      if (lado === 0) return;
      switch (evento.tipo) {
        case "SALUD" /* SALUD */:
          this.vista.actualizarVida(lado, evento.personaje.porcentajeSalud());
          break;
        case "DERROTA" /* DERROTA */:
          this.audio.reproducir("ko");
          break;
        case "ESPECIAL" /* ESPECIAL */:
          this.audio.reproducir("especial");
          break;
        default:
          break;
      }
    }
    alEventoPartida(evento) {
      switch (evento.tipo) {
        case "INICIO_RONDA" /* INICIO_RONDA */:
          this.vincularLuchadores();
          this.vista.anunciar(evento.titulo, evento.subtitulo);
          this.audio.reproducir("gong");
          break;
        case "PELEA" /* PELEA */:
        case "FIN_RONDA" /* FIN_RONDA */:
          this.vista.anunciar(evento.titulo, evento.subtitulo);
          break;
        default:
          break;
      }
    }
    /** Lo que cambia continuamente (tiempo y cargas) se refresca cada frame. */
    actualizarFrame(modo) {
      this.vista.actualizarTiempo(modo.obtenerSegundosRestantes());
      this.vista.actualizarInfo(modo.obtenerInfoRonda());
      this.luchadores.forEach((luchador, i) => this.vista.actualizarChi(i + 1, luchador.obtenerCargaEspecial()));
    }
    desvincular() {
      this.modo?.eventos.desuscribir(this.observadorPartida);
      for (const luchador of this.luchadores) luchador.eventos.desuscribir(this);
      this.modo = null;
      this.luchadores = [];
      this.vista.ocultar();
    }
  };

  // src/controlador/PeleaController.ts
  var PeleaController = class {
    constructor(entrada, ia, colision, camara, hud, vistaHUD, vistaPelea, vistaPausa, audio, configuracion) {
      this.entrada = entrada;
      this.ia = ia;
      this.colision = colision;
      this.camara = camara;
      this.hud = hud;
      this.vistaHUD = vistaHUD;
      this.vistaPelea = vistaPelea;
      this.vistaPausa = vistaPausa;
      this.audio = audio;
      this.configuracion = configuracion;
      this.modo = null;
      this.opciones = null;
      this.pausado = false;
      this.tiempo = 0;
      this.tiempoFinalizada = 0;
      vistaPausa.alReanudar = () => this.reanudar();
      vistaPausa.alAbandonar = () => this.abandonar();
    }
    comenzar(modo, opciones) {
      this.modo = modo;
      this.opciones = opciones;
      this.pausado = false;
      this.tiempoFinalizada = 0;
      this.camara.reiniciar();
      this.vistaPelea.efectos.limpiar();
      this.hud.vincular(modo, opciones.subtitulos);
      const ayuda = [this.textoControles(1)];
      if (opciones.jugador2Humano) ayuda.push(this.textoControles(2));
      this.vistaHUD.mostrarAyuda(ayuda.join("   |   ") + "   |   Esc: pausa");
      modo.iniciarPartida();
      this.audio.establecerModoPelea(true);
    }
    estaActiva() {
      return this.modo !== null;
    }
    actualizar(dt) {
      if (!this.modo) return;
      this.tiempo += dt;
      if (this.entrada.fuePulsada("Escape") || this.entrada.fuePulsada("KeyP")) {
        if (this.pausado) this.reanudar();
        else this.pausar();
      }
      const modo = this.modo;
      if (!this.pausado) this.simular(modo, dt);
      if (this.modo) this.vistaPelea.dibujarPelea(modo, this.camara.obtenerCamara(), this.tiempo);
    }
    simular(modo, dt) {
      const opciones = this.opciones;
      const [a, b] = modo.obtenerLuchadores();
      if (modo.permiteControl()) {
        a.aplicarComando(this.entrada.comandoJugador(1));
        b.aplicarComando(opciones.jugador2Humano ? this.entrada.comandoJugador(2) : this.ia.decidir(b, a, dt, opciones.estrategiaJugador2));
      } else {
        const vacio = new ComandoLuchador();
        a.aplicarComando(vacio);
        b.aplicarComando(vacio);
      }
      if (!a.estaDerrotado() && !b.estaDerrotado()) {
        a.mirarHacia(b.posicion.x);
        b.mirarHacia(a.posicion.x);
      }
      modo.actualizar(dt);
      const limite = modo.obtenerEscenario().obtenerLimite();
      for (const impacto of this.colision.resolver(a, b, limite)) this.alImpacto(impacto);
      this.vistaPelea.efectos.actualizar(dt);
      this.camara.seguir(a, b, limite, dt);
      this.hud.actualizarFrame(modo);
      if (modo.obtenerEstado() === "FINALIZADA" /* FINALIZADA */) {
        this.tiempoFinalizada += dt;
        if (this.tiempoFinalizada > 0.4) this.terminar();
      }
    }
    alImpacto(impacto) {
      this.vistaPelea.efectos.generarImpacto(impacto);
      if (impacto.tipo === "BLOQUEO" /* BLOQUEO */) {
        this.audio.reproducir("bloqueo");
        this.camara.temblar(0.04);
        return;
      }
      this.audio.reproducir("golpe");
      if (impacto.tipo === "KO" /* KO */) this.camara.temblar(0.4);
      else this.camara.temblar(impacto.tipoAtaque === "ESPECIAL" /* ESPECIAL */ ? 0.3 : 0.1);
    }
    pausar() {
      if (!this.modo || this.modo.obtenerEstado() !== "EN_PROGRESO" /* EN_PROGRESO */) return;
      this.modo.pausarJuego();
      this.pausado = true;
      const lineas = [this.textoControles(1)];
      if (this.opciones?.jugador2Humano) lineas.push(this.textoControles(2));
      this.vistaPausa.mostrarControles(lineas);
      this.vistaPausa.mostrar();
    }
    reanudar() {
      this.modo?.reanudarJuego();
      this.pausado = false;
      this.vistaPausa.ocultar();
    }
    abandonar() {
      const opciones = this.opciones;
      this.limpiar();
      opciones?.alAbandonar();
    }
    terminar() {
      const resultado = this.modo.obtenerResultado();
      const opciones = this.opciones;
      this.limpiar();
      opciones?.alTerminar(resultado);
    }
    limpiar() {
      this.hud.desvincular();
      this.vistaPausa.ocultar();
      this.modo = null;
      this.opciones = null;
      this.pausado = false;
      this.audio.establecerModoPelea(false);
    }
    textoControles(jugador) {
      const m = this.configuracion.obtenerMapeo(jugador);
      const t = (accion) => MapeoControles.etiqueta(m.obtenerCodigo(accion));
      return `J${jugador}: ${t("IZQUIERDA" /* IZQUIERDA */)}/${t("DERECHA" /* DERECHA */)} mover \xB7 ${t("SALTAR" /* SALTAR */)} saltar \xB7 ${t("BLOQUEAR" /* BLOQUEAR */)} bloquear \xB7 ${t("PUNO" /* PUNO */)} pu\xF1o \xB7 ${t("PATADA" /* PATADA */)} patada \xB7 ${t("ESPECIAL" /* ESPECIAL */)} especial`;
    }
  };

  // src/controlador/IAController.ts
  var IAController = class {
    decidir(personaje, objetivo, dt, estrategia) {
      if (personaje instanceof Enemigo) return personaje.decidirAccion(objetivo, dt);
      if (estrategia) return estrategia.decidir(personaje, objetivo, dt);
      return new ComandoLuchador();
    }
  };

  // src/modelo/combate/Impacto.ts
  var Impacto = class {
    constructor(x, y, tipo, tipoAtaque) {
      this.x = x;
      this.y = y;
      this.tipo = tipo;
      this.tipoAtaque = tipoAtaque;
    }
  };

  // src/controlador/ColisionController.ts
  var ColisionController = class {
    resolver(a, b, limite) {
      const impactos = [];
      this.procesarAtaque(a, b, impactos);
      this.procesarAtaque(b, a, impactos);
      this.separar(a, b, limite);
      return impactos;
    }
    procesarAtaque(atacante, defensor, impactos) {
      const caja = atacante.obtenerCajaAtaque();
      const ataque = atacante.obtenerAtaqueActual();
      if (!caja || !ataque || defensor.estaDerrotado()) return;
      const cuerpo = defensor.obtenerCajaCuerpo();
      if (!caja.intersecta(cuerpo)) return;
      const bloqueado = defensor.estaBloqueando();
      atacante.atacar(defensor);
      defensor.empujar(atacante.obtenerDireccion() * ataque.empuje * (bloqueado ? 0.6 : 1));
      const x = (Math.max(caja.x, cuerpo.x) + Math.min(caja.x + caja.ancho, cuerpo.x + cuerpo.ancho)) / 2;
      const y = caja.y + caja.alto / 2;
      const tipo = bloqueado ? "BLOQUEO" /* BLOQUEO */ : defensor.estaDerrotado() ? "KO" /* KO */ : "GOLPE" /* GOLPE */;
      impactos.push(new Impacto(x, y, tipo, ataque.tipo));
    }
    separar(a, b, limite) {
      const ca = a.obtenerCajaCuerpo();
      const cb = b.obtenerCajaCuerpo();
      const dx = b.posicion.x - a.posicion.x;
      const minimo = (ca.ancho + cb.ancho) / 2;
      const seSolapanEnAltura = ca.y < cb.y + cb.alto * 0.7 && cb.y < ca.y + ca.alto * 0.7;
      if (Math.abs(dx) < minimo && seSolapanEnAltura) {
        const sentido = Math.sign(dx) || (a.obtenerDireccion() > 0 ? 1 : -1);
        const empuje = (minimo - Math.abs(dx)) / 2;
        a.posicion.x -= sentido * empuje;
        b.posicion.x += sentido * empuje;
      }
      for (const luchador of [a, b]) {
        luchador.posicion.x = Math.max(-limite, Math.min(limite, luchador.posicion.x));
      }
      const distancia = b.posicion.x - a.posicion.x;
      if (Math.abs(distancia) < minimo && seSolapanEnAltura) {
        const sentido = Math.sign(distancia) || 1;
        if (Math.abs(a.posicion.x) >= limite) b.posicion.x = a.posicion.x + sentido * minimo;
        else if (Math.abs(b.posicion.x) >= limite) a.posicion.x = b.posicion.x - sentido * minimo;
      }
    }
  };

  // src/modelo/datos/SeleccionCombate.ts
  var SeleccionCombate = class {
    constructor() {
      this.idJugador1 = null;
      this.idJugador2 = null;
      this.idEscenario = 1;
      /** null = el Jugador 2 es humano; si no, es la CPU con esa dificultad. */
      this.dificultadCpu = null;
    }
    estaCompleta() {
      return this.idJugador1 !== null && this.idJugador2 !== null;
    }
  };

  // src/controlador/SeleccionPersonajeController.ts
  var SeleccionPersonajeController = class {
    constructor(vista, navegacion) {
      this.vista = vista;
      this.navegacion = navegacion;
      this.seleccion = new SeleccionCombate();
      this.turno = 1;
      this.alConfirmar = () => {
      };
      this.alVolver = () => {
      };
      vista.renderizar(CatalogoPersonajes.obtenerJugables(), CatalogoEscenarios.obtenerTodos());
      vista.alElegirPersonaje = (id) => this.elegirPersonaje(id);
      vista.alElegirTurno = (jugador) => {
        this.turno = jugador;
        this.refrescar();
      };
      vista.alCambiarControlJugador2 = (dificultad) => {
        this.seleccion.dificultadCpu = dificultad;
        this.refrescar();
      };
      vista.alCambiarEscenario = (id) => {
        this.seleccion.idEscenario = id;
        this.refrescar();
      };
      vista.alConfirmar = () => this.confirmar();
      vista.alVolver = () => this.alVolver();
    }
    abrir(alConfirmar, alVolver) {
      this.alConfirmar = alConfirmar;
      this.alVolver = alVolver;
      if (this.seleccion.idJugador1 === null) this.turno = 1;
      this.vista.mostrarMensaje("");
      this.refrescar();
      this.navegacion.mostrar("seleccion");
    }
    elegirPersonaje(id) {
      if (this.turno === 1) {
        this.seleccion.idJugador1 = id;
        if (this.seleccion.idJugador2 === null) this.turno = 2;
      } else {
        this.seleccion.idJugador2 = id;
        if (this.seleccion.idJugador1 === null) this.turno = 1;
      }
      this.vista.mostrarMensaje("");
      this.refrescar();
    }
    confirmar() {
      if (!this.seleccion.estaCompleta()) {
        this.vista.mostrarMensaje("Los dos jugadores deben elegir un luchador.");
        return;
      }
      this.alConfirmar(this.seleccion);
    }
    refrescar() {
      this.vista.actualizarSeleccion(this.seleccion, this.turno);
    }
  };

  // src/controlador/casosdeuso/AutenticacionController.ts
  var _AutenticacionController = class _AutenticacionController {
    constructor(vista, guardado, alAutenticar) {
      this.vista = vista;
      this.guardado = guardado;
      this.alAutenticar = alAutenticar;
      vista.alIniciarSesion = (usuario, contrasena) => this.autenticarCuenta(usuario, contrasena);
      vista.alRegistrar = (usuario, contrasena) => this.registrarCuenta(usuario, contrasena);
    }
    autenticarCuenta(username, contrasena) {
      if (!username || !contrasena) {
        this.vista.mostrarMensaje("Escribe tu usuario y contrase\xF1a.", true);
        return false;
      }
      const usuario = this.guardado.buscarUsuario(username);
      if (!usuario || !usuario.validarContrasena(contrasena)) {
        this.vista.mostrarMensaje("Usuario o contrase\xF1a incorrectos.", true);
        return false;
      }
      this.vista.limpiar();
      this.alAutenticar(usuario);
      return true;
    }
    registrarCuenta(username, contrasena) {
      if (!_AutenticacionController.PATRON_USUARIO.test(username)) {
        this.vista.mostrarMensaje("El usuario debe tener de 3 a 16 letras, n\xFAmeros o _.", true);
        return false;
      }
      if (contrasena.length < 4) {
        this.vista.mostrarMensaje("La contrase\xF1a debe tener al menos 4 caracteres.", true);
        return false;
      }
      if (this.guardado.buscarUsuario(username)) {
        this.vista.mostrarMensaje("Ese usuario ya existe. Inicia sesi\xF3n.", true);
        return false;
      }
      const usuario = Usuario.crear(username, contrasena);
      this.guardado.guardarUsuario(usuario);
      this.vista.limpiar();
      this.alAutenticar(usuario);
      return true;
    }
    cerrarSesion() {
      this.vista.limpiar();
    }
  };
  _AutenticacionController.PATRON_USUARIO = /^[A-Za-z0-9_ñÑáéíóúÁÉÍÓÚ]{3,16}$/;
  var AutenticacionController = _AutenticacionController;

  // src/controlador/casosdeuso/ConfiguracionController.ts
  var ConfiguracionController = class {
    constructor(vista, navegacion, configuracion, entrada, audio, guardado, alVolver) {
      this.vista = vista;
      this.navegacion = navegacion;
      this.configuracion = configuracion;
      this.entrada = entrada;
      this.audio = audio;
      this.guardado = guardado;
      this.alVolver = alVolver;
      this.esperando = null;
      vista.alCambiarVolumen = (tipo, valor) => this.ajustarVolumen(tipo, valor);
      vista.alSolicitarTecla = (jugador, accion) => this.configurarControl(jugador, accion);
      vista.alRestaurar = () => this.restaurarControles();
      vista.alVolver = () => this.guardarYVolver();
    }
    abrir() {
      this.esperando = null;
      this.vista.mostrarMensaje("");
      this.vista.renderizar(this.configuracion);
      this.navegacion.mostrar("configuracion");
    }
    ajustarVolumen(tipo, valor) {
      if (tipo === "musica") this.configuracion.establecerVolumenMusica(valor);
      else this.configuracion.establecerVolumenEfectos(valor);
      this.audio.aplicarConfiguracion(this.configuracion);
      if (tipo === "efectos") this.audio.reproducir("golpe");
    }
    configurarControl(jugador, accion) {
      this.esperando = { jugador, accion };
      this.vista.mostrarMensaje("");
      this.vista.renderizar(this.configuracion, this.esperando);
      this.entrada.capturarSiguienteTecla((codigo) => this.alCapturarTecla(codigo));
    }
    alCapturarTecla(codigo) {
      const pendiente = this.esperando;
      this.esperando = null;
      if (!pendiente) return;
      if (codigo === "Escape") {
        this.vista.mostrarMensaje("Cambio cancelado.");
        this.vista.renderizar(this.configuracion);
        return;
      }
      const mapeo = this.configuracion.obtenerMapeo(pendiente.jugador);
      const anterior = mapeo.obtenerCodigo(pendiente.accion);
      let mensaje = `Tecla ${MapeoControles.etiqueta(codigo)} asignada.`;
      for (const jugador of [1, 2]) {
        const otro = this.configuracion.obtenerMapeo(jugador);
        const accionEnConflicto = otro.accionDe(codigo);
        if (accionEnConflicto && !(jugador === pendiente.jugador && accionEnConflicto === pendiente.accion)) {
          otro.asignar(accionEnConflicto, anterior);
          mensaje = `La tecla ya estaba en uso (J${jugador}); se intercambiaron.`;
        }
      }
      mapeo.asignar(pendiente.accion, codigo);
      this.guardado.guardarConfiguracion(this.configuracion);
      this.vista.renderizar(this.configuracion);
      this.vista.mostrarMensaje(mensaje);
    }
    restaurarControles() {
      this.configuracion.restaurarControles();
      this.guardado.guardarConfiguracion(this.configuracion);
      this.vista.renderizar(this.configuracion);
      this.vista.mostrarMensaje("Controles restaurados.");
    }
    guardarYVolver() {
      if (this.esperando) {
        this.esperando = null;
        this.entrada.cancelarCaptura();
      }
      this.guardado.guardarConfiguracion(this.configuracion);
      this.alVolver();
    }
  };

  // src/controlador/casosdeuso/TiendaController.ts
  var TiendaController = class {
    constructor(vista, navegacion, guardado, audio, alVolver) {
      this.vista = vista;
      this.navegacion = navegacion;
      this.guardado = guardado;
      this.audio = audio;
      this.alVolver = alVolver;
      vista.alComprar = (id) => this.comprarAccesorio(id);
      vista.alEquipar = (id) => this.equiparAccesorio(id);
      vista.alVolver = () => this.alVolver();
    }
    usuario() {
      return JuegoController.obtenerInstancia().obtenerUsuario();
    }
    abrir() {
      this.vista.mostrarMensaje("");
      this.renderizar();
      this.navegacion.mostrar("tienda");
    }
    comprarAccesorio(id) {
      const usuario = this.usuario();
      const accesorio = CatalogoAccesorios.obtener(id);
      if (!usuario || !accesorio) return;
      const perfil = usuario.obtenerPerfil();
      if (perfil.tieneAccesorio(accesorio)) {
        this.vista.mostrarMensaje("Ya tienes ese accesorio.");
        return;
      }
      if (!perfil.gastarMonedas(accesorio.obtenerPrecio())) {
        this.audio.reproducir("error");
        this.vista.mostrarMensaje("No tienes suficientes monedas. \xA1Gana peleas para conseguir m\xE1s!", true);
        return;
      }
      perfil.adquirirAccesorio(accesorio);
      perfil.equiparAccesorio(accesorio);
      this.guardado.guardarUsuario(usuario);
      this.audio.reproducir("compra");
      this.vista.mostrarMensaje(`\xA1Compraste \xAB${accesorio.obtenerNombre()}\xBB! Ya est\xE1 equipado.`);
      this.renderizar();
    }
    equiparAccesorio(id) {
      const usuario = this.usuario();
      const accesorio = CatalogoAccesorios.obtener(id);
      if (!usuario || !accesorio) return;
      const perfil = usuario.obtenerPerfil();
      if (!perfil.equiparAccesorio(accesorio)) return;
      this.guardado.guardarUsuario(usuario);
      this.vista.mostrarMensaje(perfil.estaEquipado(accesorio) ? `\xAB${accesorio.obtenerNombre()}\xBB equipado.` : `\xAB${accesorio.obtenerNombre()}\xBB quitado.`);
      this.renderizar();
    }
    renderizar() {
      const usuario = this.usuario();
      if (usuario) this.vista.renderizar(CatalogoAccesorios.obtenerTodos(), usuario.obtenerPerfil());
    }
  };

  // src/modelo/eventos/EventoPartida.ts
  var EventoPartida = class {
    constructor(tipo, titulo = "", subtitulo = "") {
      this.tipo = tipo;
      this.titulo = titulo;
      this.subtitulo = subtitulo;
    }
  };

  // src/modelo/combate/Temporizador.ts
  var Temporizador = class {
    constructor(duracion) {
      this.duracion = duracion;
      this.restante = duracion;
    }
    actualizar(dt) {
      this.restante = Math.max(0, this.restante - dt);
    }
    reiniciar(duracion = this.duracion) {
      this.duracion = duracion;
      this.restante = duracion;
    }
    terminado() {
      return this.restante <= 0;
    }
    obtenerSegundos() {
      return Math.ceil(this.restante);
    }
  };

  // src/modelo/ModoJuego.ts
  var ModoJuego = class {
    constructor(escenario, perfil, duracionRonda) {
      this.estado = "EN_ESPERA" /* EN_ESPERA */;
      this.fase = "PRESENTACION" /* PRESENTACION */;
      this.tiempoFase = 0;
      this.peleaAnunciada = false;
      this.eventos = new EmisorEventos();
      this.escenario = escenario;
      this.perfil = perfil;
      this.temporizador = new Temporizador(duracionRonda);
    }
    pausarJuego() {
      if (this.estado === "EN_PROGRESO" /* EN_PROGRESO */) this.estado = "PAUSADA" /* PAUSADA */;
    }
    reanudarJuego() {
      if (this.estado === "PAUSADA" /* PAUSADA */) this.estado = "EN_PROGRESO" /* EN_PROGRESO */;
    }
    finalizarPartida() {
      this.estado = "FINALIZADA" /* FINALIZADA */;
      this.eventos.emitir(new EventoPartida("FIN_PARTIDA" /* FIN_PARTIDA */));
    }
    actualizar(dt) {
      if (this.estado !== "EN_PROGRESO" /* EN_PROGRESO */) return;
      const [a, b] = this.obtenerLuchadores();
      a.actualizar(dt);
      b.actualizar(dt);
      this.tiempoFase += dt;
      switch (this.fase) {
        case "PRESENTACION" /* PRESENTACION */:
          if (!this.peleaAnunciada && this.tiempoFase >= 1.3) {
            this.peleaAnunciada = true;
            this.eventos.emitir(new EventoPartida("PELEA" /* PELEA */, "\xA1Pelea!"));
          }
          if (this.tiempoFase >= 1.7) this.cambiarFase("COMBATE" /* COMBATE */);
          break;
        case "COMBATE" /* COMBATE */:
          this.temporizador.actualizar(dt);
          if (a.estaDerrotado() || b.estaDerrotado() || this.temporizador.terminado()) {
            this.cambiarFase("FIN_RONDA" /* FIN_RONDA */);
            this.alTerminarRonda();
          }
          break;
        case "FIN_RONDA" /* FIN_RONDA */:
          if (this.tiempoFase >= 2.6) this.alAvanzar();
          break;
      }
    }
    comenzarRonda(titulo, subtitulo) {
      this.temporizador.reiniciar();
      this.peleaAnunciada = false;
      this.cambiarFase("PRESENTACION" /* PRESENTACION */);
      this.eventos.emitir(new EventoPartida("INICIO_RONDA" /* INICIO_RONDA */, titulo, subtitulo));
    }
    cambiarFase(fase) {
      this.fase = fase;
      this.tiempoFase = 0;
    }
    permiteControl() {
      return this.estado === "EN_PROGRESO" /* EN_PROGRESO */ && this.fase === "COMBATE" /* COMBATE */;
    }
    obtenerSegundosRestantes() {
      return this.temporizador.obtenerSegundos();
    }
    obtenerEstado() {
      return this.estado;
    }
    obtenerEscenario() {
      return this.escenario;
    }
    obtenerPerfil() {
      return this.perfil;
    }
  };

  // src/modelo/combate/ResultadoPartida.ts
  var ResultadoPartida = class {
    constructor(titulo, victoria, lineas, monedasGanadas) {
      this.titulo = titulo;
      this.victoria = victoria;
      this.lineas = lineas;
      this.monedasGanadas = monedasGanadas;
    }
  };

  // src/modelo/datos/Capitulo.ts
  var Capitulo = class {
    constructor(numero, titulo, descripcion, idEscenario, idsEnemigos, idJefe, recompensa) {
      this.numero = numero;
      this.titulo = titulo;
      this.descripcion = descripcion;
      this.idEscenario = idEscenario;
      this.idsEnemigos = idsEnemigos;
      this.idJefe = idJefe;
      this.recompensa = recompensa;
    }
    totalEnemigos() {
      return this.idsEnemigos.length + 1;
    }
  };

  // src/modelo/catalogos/CatalogoCapitulos.ts
  var _CatalogoCapitulos = class _CatalogoCapitulos {
    static obtenerTodos() {
      return [..._CatalogoCapitulos.capitulos];
    }
    static obtener(numero) {
      return _CatalogoCapitulos.capitulos.find((c) => c.numero === numero) ?? _CatalogoCapitulos.capitulos[0];
    }
    static total() {
      return _CatalogoCapitulos.capitulos.length;
    }
  };
  _CatalogoCapitulos.capitulos = [
    new Capitulo(
      1,
      "El Guerrero Inesperado",
      "Unos bandidos atacan el Valle de la Paz. Demuestra que eres digno de entrenar.",
      1,
      [101],
      102,
      50
    ),
    new Capitulo(
      2,
      "Fuga en Chorh-Gom",
      "Un antiguo alumno escap\xF3 de la prisi\xF3n. Detenlo antes de que llegue al valle.",
      2,
      [103, 102],
      8,
      80
    ),
    new Capitulo(
      3,
      "Fuego sobre Gongmen",
      "Un pavo real con un arma terrible amenaza la ciudad.",
      3,
      [102, 104],
      9,
      110
    ),
    new Capitulo(
      4,
      "Asedio al Palacio de Jade",
      "Guerreros de jade invaden el palacio. Defiende a tus maestros.",
      4,
      [101, 104],
      105,
      140
    ),
    new Capitulo(
      5,
      "El Reino de los Esp\xEDritus",
      "Enfrenta al guerrero que roba el chi de los maestros.",
      5,
      [105, 105],
      10,
      200
    )
  ];
  var CatalogoCapitulos = _CatalogoCapitulos;

  // src/modelo/ia/EstrategiaBase.ts
  var EstrategiaBase = class {
    constructor() {
      this.temporizador = 0;
      this.direccionActual = 0;
      this.bloqueando = false;
    }
    decidir(propio, objetivo, dt) {
      const comando = new ComandoLuchador();
      this.temporizador -= dt;
      const dx = objetivo.posicion.x - propio.posicion.x;
      const distancia = Math.abs(dx);
      const haciaObjetivo = Math.sign(dx) || 1;
      if (this.temporizador > 0) {
        comando.direccion = this.direccionActual;
        comando.bloquear = this.bloqueando;
        return comando;
      }
      this.temporizador = this.tiempoReaccion() * (0.7 + Math.random() * 0.6);
      this.direccionActual = 0;
      this.bloqueando = false;
      if (objetivo.estaDerrotado()) return comando;
      if (objetivo.estaAtacando() && distancia < 2.4 && Math.random() < this.probabilidadBloqueo()) {
        this.bloqueando = true;
        comando.bloquear = true;
        return comando;
      }
      if (distancia <= 1.35) {
        if (propio.puedeUsarEspecial() && Math.random() < this.probabilidadEspecial()) {
          comando.especial = true;
        } else if (Math.random() < this.probabilidadAtaque()) {
          if (Math.random() < 0.55) comando.puno = true;
          else comando.patada = true;
        } else if (Math.random() < 0.35) {
          this.direccionActual = -haciaObjetivo;
        }
      } else if (distancia <= 2 && propio.puedeUsarEspecial() && Math.random() < this.probabilidadEspecial()) {
        comando.especial = true;
      } else {
        this.direccionActual = haciaObjetivo;
        if (Math.random() < this.probabilidadSalto()) comando.saltar = true;
      }
      comando.direccion = this.direccionActual;
      return comando;
    }
  };

  // src/modelo/ia/EstrategiaFacil.ts
  var EstrategiaFacil = class extends EstrategiaBase {
    tiempoReaccion() {
      return 0.55;
    }
    probabilidadAtaque() {
      return 0.35;
    }
    probabilidadBloqueo() {
      return 0.1;
    }
    probabilidadSalto() {
      return 0.05;
    }
    probabilidadEspecial() {
      return 0.3;
    }
  };

  // src/modelo/ia/EstrategiaMedia.ts
  var EstrategiaMedia = class extends EstrategiaBase {
    tiempoReaccion() {
      return 0.35;
    }
    probabilidadAtaque() {
      return 0.55;
    }
    probabilidadBloqueo() {
      return 0.35;
    }
    probabilidadSalto() {
      return 0.08;
    }
    probabilidadEspecial() {
      return 0.6;
    }
  };

  // src/modelo/ia/EstrategiaDificil.ts
  var EstrategiaDificil = class extends EstrategiaBase {
    tiempoReaccion() {
      return 0.18;
    }
    probabilidadAtaque() {
      return 0.8;
    }
    probabilidadBloqueo() {
      return 0.6;
    }
    probabilidadSalto() {
      return 0.1;
    }
    probabilidadEspecial() {
      return 0.9;
    }
  };

  // src/modelo/fabricas/FabricaPersonajes.ts
  var FabricaPersonajes = class _FabricaPersonajes {
    static crearJugable(id) {
      return new PersonajeJugable(CatalogoPersonajes.obtener(id));
    }
    static crearEnemigo(id, dificultad) {
      return new Enemigo(
        CatalogoPersonajes.obtener(id),
        dificultad,
        _FabricaPersonajes.crearEstrategia(dificultad),
        _FabricaPersonajes.recompensaPara(dificultad)
      );
    }
    /** El jefe de capítulo siempre es nivel JEFE, pero su IA depende de la dificultad elegida. */
    static crearJefe(id, dificultadHistoria) {
      const estrategia = dificultadHistoria === "FACIL" /* FACIL */ ? new EstrategiaMedia() : new EstrategiaDificil();
      return new Enemigo(
        CatalogoPersonajes.obtener(id),
        "JEFE" /* JEFE */,
        estrategia,
        _FabricaPersonajes.recompensaPara("JEFE" /* JEFE */)
      );
    }
    static crearEstrategia(dificultad) {
      switch (dificultad) {
        case "FACIL" /* FACIL */:
          return new EstrategiaFacil();
        case "MEDIO" /* MEDIO */:
          return new EstrategiaMedia();
        default:
          return new EstrategiaDificil();
      }
    }
    static recompensaPara(dificultad) {
      switch (dificultad) {
        case "FACIL" /* FACIL */:
          return 15;
        case "MEDIO" /* MEDIO */:
          return 25;
        case "DIFICIL" /* DIFICIL */:
          return 40;
        case "JEFE" /* JEFE */:
          return 60;
      }
    }
  };

  // src/modelo/ModoHistoria.ts
  var ModoHistoria = class extends ModoJuego {
    constructor(perfil, numeroCapitulo, dificultad, protagonista) {
      const capitulo = CatalogoCapitulos.obtener(numeroCapitulo);
      super(CatalogoEscenarios.obtener(capitulo.idEscenario), perfil, 90);
      this.dificultad = dificultad;
      this.protagonista = protagonista;
      this.enemigos = [];
      this.indiceEnemigo = 0;
      this.fuePerdido = false;
      this.monedasGanadas = 0;
      this.capituloActual = numeroCapitulo;
      this.capitulo = capitulo;
      this.cargarCapitulo(numeroCapitulo);
      this.enemigoActual = this.enemigos[0];
    }
    cargarCapitulo(numero) {
      this.capituloActual = numero;
      this.capitulo = CatalogoCapitulos.obtener(numero);
      this.escenario = CatalogoEscenarios.obtener(this.capitulo.idEscenario);
      this.enemigos = [
        ...this.capitulo.idsEnemigos.map((id) => FabricaPersonajes.crearEnemigo(id, this.dificultad)),
        FabricaPersonajes.crearJefe(this.capitulo.idJefe, this.dificultad)
      ];
      this.indiceEnemigo = 0;
      this.enemigoActual = this.enemigos[0];
    }
    iniciarPartida() {
      this.estado = "EN_PROGRESO" /* EN_PROGRESO */;
      this.fuePerdido = false;
      this.monedasGanadas = 0;
      this.protagonista.reiniciar(-2.5, 1);
      this.enemigoActual.reiniciar(2.5, -1);
      this.comenzarRonda(`Cap\xEDtulo ${this.capituloActual}`, `Primer rival: ${this.enemigoActual.obtenerNombre()}`);
    }
    siguienteEnemigo() {
      this.indiceEnemigo++;
      return this.enemigos[this.indiceEnemigo] ?? null;
    }
    alTerminarRonda() {
      const po = this.protagonista;
      const rival = this.enemigoActual;
      const gano = !po.estaDerrotado() && (rival.estaDerrotado() || po.porcentajeSalud() > rival.porcentajeSalud());
      const motivo = po.estaDerrotado() || rival.estaDerrotado() ? "K.O." : "\xA1Tiempo!";
      if (gano) {
        this.monedasGanadas += rival.obtenerRecompensa();
        po.celebrar();
        this.eventos.emitir(new EventoPartida(
          "FIN_RONDA" /* FIN_RONDA */,
          motivo,
          `${po.obtenerNombre()} vence a ${rival.obtenerNombre()}`
        ));
      } else {
        this.fuePerdido = true;
        rival.celebrar();
        this.eventos.emitir(new EventoPartida(
          "FIN_RONDA" /* FIN_RONDA */,
          motivo,
          `${rival.obtenerNombre()} te ha vencido`
        ));
      }
    }
    alAvanzar() {
      if (this.verificarFinDePartida()) {
        this.perfil.agregarMonedas(this.monedasGanadas);
        if (!this.fuePerdido) {
          this.perfil.agregarMonedas(this.capitulo.recompensa);
          this.perfil.registrarResultado(true);
          this.guardarProgreso();
        } else {
          this.perfil.registrarResultado(false);
        }
        this.finalizarPartida();
        return;
      }
      const siguiente = this.siguienteEnemigo();
      if (!siguiente) return;
      this.enemigoActual = siguiente;
      this.protagonista.curar(Math.round(this.protagonista.obtenerSaludBase() * 0.35));
      this.protagonista.reiniciar(-2.5, 1, false);
      siguiente.reiniciar(2.5, -1);
      const esJefe = this.indiceEnemigo === this.enemigos.length - 1;
      this.comenzarRonda(
        esJefe ? "\xA1Jefe final!" : `Rival ${this.indiceEnemigo + 1} de ${this.enemigos.length}`,
        siguiente.obtenerNombre()
      );
    }
    verificarFinDePartida() {
      return this.fuePerdido || this.indiceEnemigo >= this.enemigos.length - 1;
    }
    /** Desbloquea el siguiente capítulo en el perfil. */
    guardarProgreso() {
      this.perfil.desbloquearCapitulo(Math.min(this.capituloActual + 1, CatalogoCapitulos.total()));
    }
    obtenerLuchadores() {
      return [this.protagonista, this.enemigoActual];
    }
    obtenerInfoRonda() {
      return `Cap\xEDtulo ${this.capituloActual} \xB7 Rival ${this.indiceEnemigo + 1}/${this.enemigos.length}`;
    }
    obtenerCapituloActual() {
      return this.capituloActual;
    }
    obtenerDificultad() {
      return this.dificultad;
    }
    obtenerResultado() {
      const lineas = [`Cap\xEDtulo ${this.capituloActual}: ${this.capitulo.titulo}`];
      if (this.fuePerdido) {
        lineas.push(`Ca\xEDste ante ${this.enemigoActual.obtenerNombre()}.`);
        lineas.push(`Monedas ganadas: ${this.monedasGanadas}`);
        return new ResultadoPartida("Derrota", false, lineas, this.monedasGanadas);
      }
      const total = this.monedasGanadas + this.capitulo.recompensa;
      lineas.push(`Derrotaste a ${this.enemigos.length} rivales.`);
      lineas.push(`Monedas: ${this.monedasGanadas} + ${this.capitulo.recompensa} de bonificaci\xF3n = ${total}`);
      if (this.capituloActual < CatalogoCapitulos.total()) {
        lineas.push(`\xA1Cap\xEDtulo ${this.capituloActual + 1} desbloqueado!`);
      } else {
        lineas.push("\xA1Completaste la historia!");
      }
      return new ResultadoPartida("\xA1Cap\xEDtulo completado!", true, lineas, total);
    }
  };

  // src/controlador/casosdeuso/HistoriaController.ts
  var HistoriaController = class {
    constructor(vista, vistaResultado, navegacion, pelea, guardado, alVolver) {
      this.vista = vista;
      this.vistaResultado = vistaResultado;
      this.navegacion = navegacion;
      this.pelea = pelea;
      this.guardado = guardado;
      this.alVolver = alVolver;
      this.dificultad = "MEDIO" /* MEDIO */;
      vista.alElegirCapitulo = (numero) => this.iniciarCapitulo(numero);
      vista.alCambiarDificultad = (dificultad) => {
        this.dificultad = dificultad;
        this.renderizar();
      };
      vista.alVolver = () => this.alVolver();
    }
    abrir() {
      this.renderizar();
      this.navegacion.mostrar("historia");
    }
    renderizar() {
      const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
      if (!usuario) return;
      this.vista.renderizar(CatalogoCapitulos.obtenerTodos(), usuario.obtenerPerfil().obtenerCapituloMaximo(), this.dificultad);
    }
    iniciarCapitulo(numero) {
      const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
      if (!usuario) return;
      const perfil = usuario.obtenerPerfil();
      if (numero > perfil.obtenerCapituloMaximo()) return;
      const po = FabricaPersonajes.crearJugable(CatalogoPersonajes.ID_PROTAGONISTA);
      po.aplicarSkin(perfil.obtenerSkinEquipada()?.obtenerValor() ?? null);
      const modo = new ModoHistoria(perfil, numero, this.dificultad, po);
      const titulo = perfil.obtenerTituloEquipado();
      this.navegacion.ocultarTodas();
      this.pelea.comenzar(modo, {
        jugador2Humano: false,
        estrategiaJugador2: null,
        subtitulos: [titulo ? `\xAB${titulo.obtenerNombre()}\xBB` : "", ""],
        alTerminar: (resultado) => this.alTerminar(resultado, numero),
        alAbandonar: () => this.abrir()
      });
    }
    alTerminar(resultado, numero) {
      const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
      if (usuario) this.guardado.guardarUsuario(usuario);
      this.vistaResultado.mostrarResultado(resultado, () => this.abrir(), () => this.iniciarCapitulo(numero));
      this.navegacion.mostrar("resultado");
    }
  };

  // src/modelo/combate/Ronda.ts
  var Ronda = class {
    constructor(numero, ganador, motivo) {
      this.numero = numero;
      this.ganador = ganador;
      this.motivo = motivo;
    }
  };

  // src/modelo/ModoCombate.ts
  var _ModoCombate = class _ModoCombate extends ModoJuego {
    constructor(escenario, perfil, luchador1, luchador2, duracionRonda = 60, rondasParaGanar = 2) {
      super(escenario, perfil, duracionRonda);
      this.luchador1 = luchador1;
      this.luchador2 = luchador2;
      this.rondaActual = 0;
      this.victoriasJugador1 = 0;
      this.victoriasJugador2 = 0;
      this.rondas = [];
      this.monedasGanadas = 0;
      this.duracionRonda = duracionRonda;
      this.rondasParaGanar = rondasParaGanar;
    }
    iniciarPartida() {
      this.estado = "EN_PROGRESO" /* EN_PROGRESO */;
      this.rondaActual = 0;
      this.victoriasJugador1 = 0;
      this.victoriasJugador2 = 0;
      this.iniciarRonda();
    }
    iniciarRonda() {
      this.rondaActual++;
      this.luchador1.reiniciar(-2.5, 1);
      this.luchador2.reiniciar(2.5, -1);
      const subtitulo = `${this.luchador1.obtenerNombre()} vs ${this.luchador2.obtenerNombre()}`;
      this.comenzarRonda(`Ronda ${this.rondaActual}`, subtitulo);
    }
    /** Gana quien dejó K.O. al otro; si se acabó el tiempo, quien tenga más vida. */
    verificarGanadorRonda() {
      const l1 = this.luchador1;
      const l2 = this.luchador2;
      if (l1.estaDerrotado() && !l2.estaDerrotado()) return l2;
      if (l2.estaDerrotado() && !l1.estaDerrotado()) return l1;
      if (l1.porcentajeSalud() > l2.porcentajeSalud()) return l1;
      if (l2.porcentajeSalud() > l1.porcentajeSalud()) return l2;
      return null;
    }
    alTerminarRonda() {
      const ganador = this.verificarGanadorRonda();
      const motivo = this.luchador1.estaDerrotado() || this.luchador2.estaDerrotado() ? "K.O." : "\xA1Tiempo!";
      if (ganador === this.luchador1) this.victoriasJugador1++;
      if (ganador === this.luchador2) this.victoriasJugador2++;
      this.rondas.push(new Ronda(this.rondaActual, ganador?.obtenerNombre() ?? null, motivo));
      ganador?.celebrar();
      const subtitulo = ganador ? `${ganador.obtenerNombre()} gana la ronda` : "Empate";
      this.eventos.emitir(new EventoPartida("FIN_RONDA" /* FIN_RONDA */, motivo, subtitulo));
    }
    alAvanzar() {
      if (this.verificarFinDePartida()) {
        if (this.victoriasJugador1 !== this.victoriasJugador2) {
          const ganoJugador1 = this.victoriasJugador1 > this.victoriasJugador2;
          this.perfil.registrarResultado(ganoJugador1);
          if (ganoJugador1) {
            this.monedasGanadas = _ModoCombate.PREMIO_VICTORIA;
            this.perfil.agregarMonedas(this.monedasGanadas);
          }
        }
        this.finalizarPartida();
      } else {
        this.iniciarRonda();
      }
    }
    verificarFinDePartida() {
      return this.victoriasJugador1 >= this.rondasParaGanar || this.victoriasJugador2 >= this.rondasParaGanar || this.rondaActual >= _ModoCombate.MAXIMO_RONDAS;
    }
    obtenerLuchadores() {
      return [this.luchador1, this.luchador2];
    }
    obtenerInfoRonda() {
      return `Ronda ${this.rondaActual} \xB7 ${this.victoriasJugador1} - ${this.victoriasJugador2}`;
    }
    obtenerMarcador() {
      return [this.victoriasJugador1, this.victoriasJugador2];
    }
    obtenerDuracionRonda() {
      return this.duracionRonda;
    }
    obtenerResultado() {
      const v1 = this.victoriasJugador1;
      const v2 = this.victoriasJugador2;
      const lineas = this.rondas.map(
        (r) => `Ronda ${r.numero}: ${r.ganador ?? "empate"} (${r.motivo})`
      );
      lineas.push(`Marcador final: ${v1} - ${v2}`);
      if (this.monedasGanadas > 0) lineas.push(`+${this.monedasGanadas} monedas para tu perfil`);
      if (v1 === v2) return new ResultadoPartida("Empate", false, lineas, 0);
      const ganador = v1 > v2 ? this.luchador1 : this.luchador2;
      const jugador = v1 > v2 ? "Jugador 1" : "Jugador 2";
      return new ResultadoPartida(`\xA1${ganador.obtenerNombre()} gana! (${jugador})`, v1 > v2, lineas, this.monedasGanadas);
    }
  };
  _ModoCombate.MAXIMO_RONDAS = 5;
  _ModoCombate.PREMIO_VICTORIA = 30;
  var ModoCombate = _ModoCombate;

  // src/controlador/casosdeuso/CombateController.ts
  var _CombateController = class _CombateController {
    constructor(seleccion, vistaResultado, navegacion, pelea, guardado, alVolver) {
      this.seleccion = seleccion;
      this.vistaResultado = vistaResultado;
      this.navegacion = navegacion;
      this.pelea = pelea;
      this.guardado = guardado;
      this.alVolver = alVolver;
    }
    abrir() {
      this.seleccion.abrir((s) => this.iniciarCombate(s), () => this.alVolver());
    }
    iniciarCombate(seleccion) {
      const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
      if (!usuario || seleccion.idJugador1 === null || seleccion.idJugador2 === null) return;
      const perfil = usuario.obtenerPerfil();
      const luchador1 = FabricaPersonajes.crearJugable(seleccion.idJugador1);
      luchador1.aplicarSkin(perfil.obtenerSkinEquipada()?.obtenerValor() ?? null);
      const luchador2 = FabricaPersonajes.crearJugable(seleccion.idJugador2);
      if (seleccion.idJugador1 === seleccion.idJugador2) luchador2.aplicarSkin(_CombateController.COLOR_ESPEJO);
      const modo = new ModoCombate(CatalogoEscenarios.obtener(seleccion.idEscenario), perfil, luchador1, luchador2);
      const titulo = perfil.obtenerTituloEquipado();
      const cpu = seleccion.dificultadCpu;
      const nombresCpu = { FACIL: "CPU \xB7 f\xE1cil", MEDIO: "CPU \xB7 medio", DIFICIL: "CPU \xB7 dif\xEDcil" };
      this.navegacion.ocultarTodas();
      this.pelea.comenzar(modo, {
        jugador2Humano: cpu === null,
        estrategiaJugador2: cpu ? FabricaPersonajes.crearEstrategia(cpu) : null,
        subtitulos: [titulo ? `\xAB${titulo.obtenerNombre()}\xBB` : "", cpu ? nombresCpu[cpu] : ""],
        alTerminar: (resultado) => this.alTerminar(resultado, seleccion),
        alAbandonar: () => this.abrir()
      });
    }
    alTerminar(resultado, seleccion) {
      const usuario = JuegoController.obtenerInstancia().obtenerUsuario();
      if (usuario) this.guardado.guardarUsuario(usuario);
      this.vistaResultado.mostrarResultado(resultado, () => this.alVolver(), () => this.iniciarCombate(seleccion));
      this.navegacion.mostrar("resultado");
    }
  };
  _CombateController.COLOR_ESPEJO = "#5b5f97";
  var CombateController = _CombateController;

  // src/controlador/JuegoController.ts
  var _JuegoController = class _JuegoController {
    constructor() {
      this.usuario = null;
      this.ultimoTiempo = 0;
      this.tiempoTotal = 0;
      this.escenarioMenu = CatalogoEscenarios.obtener(1);
      this.bucle = (marca) => {
        const dt = this.ultimoTiempo ? Math.min(0.05, (marca - this.ultimoTiempo) / 1e3) : 1 / 60;
        this.ultimoTiempo = marca;
        this.tiempoTotal += dt;
        if (this.pelea.estaActiva()) {
          this.pelea.actualizar(dt);
        } else {
          this.camara.derivaMenu(dt);
          this.vistaPelea.dibujarFondo(this.escenarioMenu, this.camara.obtenerCamara(), this.tiempoTotal);
        }
        this.entrada.finFrame();
        requestAnimationFrame(this.bucle);
      };
    }
    static obtenerInstancia() {
      if (!_JuegoController.instancia) _JuegoController.instancia = new _JuegoController();
      return _JuegoController.instancia;
    }
    iniciar(lienzo, ui) {
      const guardado = GuardadoController.obtenerInstancia();
      const audio = AudioController.obtenerInstancia();
      this.configuracion = guardado.cargarConfiguracion();
      audio.aplicarConfiguracion(this.configuracion);
      this.vistaPelea = new VistaPelea(new RenderizadorWebGL(lienzo));
      const vistaLogin = new VistaLogin(ui);
      this.vistaMenu = new VistaMenuPrincipal(ui);
      const vistaHistoria = new VistaHistoria(ui);
      const vistaSeleccion = new VistaSeleccionPersonaje(ui);
      const vistaTienda = new VistaTienda(ui);
      const vistaConfiguracion = new VistaConfiguracion(ui);
      const vistaResultado = new VistaResultado(ui);
      const vistaHUD = new VistaHUD(ui);
      const vistaPausa = new VistaPausa(ui);
      this.navegacion = new NavegacionController();
      this.navegacion.registrar("login", vistaLogin);
      this.navegacion.registrar("menu", this.vistaMenu);
      this.navegacion.registrar("historia", vistaHistoria);
      this.navegacion.registrar("seleccion", vistaSeleccion);
      this.navegacion.registrar("tienda", vistaTienda);
      this.navegacion.registrar("configuracion", vistaConfiguracion);
      this.navegacion.registrar("resultado", vistaResultado);
      this.entrada = new EntradaController(this.configuracion);
      this.camara = new CamaraController();
      const hud = new HUDController(vistaHUD, audio);
      this.pelea = new PeleaController(
        this.entrada,
        new IAController(),
        new ColisionController(),
        this.camara,
        hud,
        vistaHUD,
        this.vistaPelea,
        vistaPausa,
        audio,
        this.configuracion
      );
      const volverAlMenu = () => this.mostrarMenu();
      this.autenticacion = new AutenticacionController(vistaLogin, guardado, (u) => this.alIniciarSesion(u));
      const configuracion = new ConfiguracionController(
        vistaConfiguracion,
        this.navegacion,
        this.configuracion,
        this.entrada,
        audio,
        guardado,
        volverAlMenu
      );
      const tienda = new TiendaController(vistaTienda, this.navegacion, guardado, audio, volverAlMenu);
      const historia = new HistoriaController(vistaHistoria, vistaResultado, this.navegacion, this.pelea, guardado, volverAlMenu);
      const seleccion = new SeleccionPersonajeController(vistaSeleccion, this.navegacion);
      const combate = new CombateController(seleccion, vistaResultado, this.navegacion, this.pelea, guardado, volverAlMenu);
      this.vistaMenu.alHistoria = () => historia.abrir();
      this.vistaMenu.alCombate = () => combate.abrir();
      this.vistaMenu.alTienda = () => tienda.abrir();
      this.vistaMenu.alOpciones = () => configuracion.abrir();
      this.vistaMenu.alCerrarSesion = () => this.cerrarSesion();
      window.addEventListener("pointerdown", () => audio.desbloquear());
      window.addEventListener("keydown", () => audio.desbloquear());
      ui.addEventListener("click", (evento) => {
        if (evento.target.closest("button")) audio.reproducir("menu");
      });
      const escenarios = CatalogoEscenarios.obtenerTodos();
      this.escenarioMenu = escenarios[Math.floor(Math.random() * escenarios.length)];
      this.navegacion.mostrar("login");
      requestAnimationFrame(this.bucle);
    }
    alIniciarSesion(usuario) {
      this.usuario = usuario;
      this.mostrarMenu();
    }
    mostrarMenu() {
      if (!this.usuario) {
        this.navegacion.mostrar("login");
        return;
      }
      this.vistaMenu.actualizarJugador(this.usuario);
      this.navegacion.mostrar("menu");
    }
    cerrarSesion() {
      this.usuario = null;
      this.autenticacion.cerrarSesion();
      this.navegacion.mostrar("login");
    }
    obtenerUsuario() {
      return this.usuario;
    }
  };
  _JuegoController.instancia = null;
  var JuegoController = _JuegoController;

  // src/main.ts
  function arrancar() {
    const lienzo = document.getElementById("lienzo");
    const ui = document.getElementById("ui");
    if (!lienzo || !ui) return;
    try {
      JuegoController.obtenerInstancia().iniciar(lienzo, ui);
    } catch (error) {
      const aviso = document.createElement("div");
      aviso.className = "aviso-error";
      aviso.textContent = "No se pudo iniciar el juego: " + (error instanceof Error ? error.message : String(error));
      ui.appendChild(aviso);
      console.error(error);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }
})();
//# sourceMappingURL=juego.js.map
