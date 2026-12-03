=====================================================================
  KUNG FU PANDA: LEYENDAS DEL VALLE
  Juego de peleas 2D en WebGL - Proyecto académico (POO + MVC)
=====================================================================

ENLACES
-------
Repositorio en GitHub : https://github.com/USUARIO/kung-fu-panda-leyendas   (cambiar)
Juego desplegado      : https://USUARIO.github.io/kung-fu-panda-leyendas/   (cambiar)

DESCRIPCIÓN
-----------
Juego de peleas 1 contra 1 al estilo Street Fighter / Mortal Kombat,
ambientado en el universo de Kung Fu Panda. Todo se dibuja con WebGL2
(shaders propios, sin librerías), con cámara 2D.

 - Modo Historia: 5 capítulos jugando como Po; en cada uno se enfrentan
   rivales en orden y un jefe final. Dificultad Fácil, Medio o Difícil.
 - Combate Local: 2 jugadores en el mismo teclado (o contra la CPU),
   al mejor de 3 rondas, con 10 personajes jugables y 5 escenarios.
 - Tienda: skins (cambian el color del traje) y títulos, comprados con
   las monedas que se ganan peleando.
 - Opciones: volumen de música/efectos y reasignación de controles.
 - Cuentas de usuario guardadas en el navegador (localStorage).

Lenguaje: TypeScript (orientado a objetos) compilado a JavaScript.
Gráficos: WebGL2 puro.  Sonido: Web Audio (generado por código).

CÓMO EJECUTARLO
---------------
Opción rápida: abrir index.html en Chrome, Edge o Firefox
(el juego ya viene compilado en dist/juego.js).

Para modificar el código:
  1. Instalar Node.js 18 o superior.
  2. npm install
  3. npm run build      (verifica tipos con tsc y genera dist/juego.js)
  4. Abrir index.html o ejecutar: npm start (servidor en http://localhost:8080)

Para publicarlo: subir la carpeta a GitHub y activar GitHub Pages
(Settings > Pages > Branch: main / root). No necesita servidor.

CONTROLES (se pueden cambiar en Opciones)
-----------------------------------------
                Jugador 1     Jugador 2
  Moverse       A / D         Flecha izq. / der.
  Saltar        W             Flecha arriba
  Bloquear      S             Flecha abajo
  Puño          F             K
  Patada        G             L
  Especial      H             O
  Pausa         Esc (o P)

El ataque especial se carga golpeando y recibiendo golpes (barra azul);
cuando está lleno el personaje brilla y puede usarlo.

ARQUITECTURA MVC (una clase por archivo)
----------------------------------------
src/
  main.ts                     Punto de entrada
  modelo/                     MODELO: reglas y datos del juego
    (10 clases del diagrama en la raíz de modelo/)
    combate/ datos/ catalogos/ estados/ eventos/ fabricas/ ia/
    enums/ interfaces/ utilidades/
  vista/                      VISTA
    webgl/                    Renderizado WebGL (shaders, escenario, personajes, efectos)
    pantallas/                Pantallas HTML (login, menú, tienda, HUD, etc.)
  controlador/                CONTROLADOR
    casosdeuso/               Un controlador por caso de uso
    (resto)                   Controladores de apoyo
diagramas/                    Diagrama de casos de uso y de clases (PlantUML)

PATRONES DE DISEÑO
------------------
1. SINGLETON
   - controlador/JuegoController.ts      (controlador principal y sesión)
   - controlador/GuardadoController.ts   (acceso único a localStorage)
   - controlador/AudioController.ts      (un solo contexto de audio)
   Constructor privado + método estático obtenerInstancia().

2. FACTORY
   - modelo/fabricas/FabricaPersonajes.ts
   Crea PersonajeJugable, Enemigo, jefes y estrategias de IA a partir de
   un id y una dificultad, sin que el resto del código conozca las clases.

3. STATE
   - modelo/estados/EstadoPersonaje.ts (abstracta) y sus estados concretos:
     EstadoQuieto, EstadoCaminando, EstadoSaltando, EstadoAtacando,
     EstadoBloqueando, EstadoAturdido, EstadoDerrotado, EstadoVictoria.
   El Personaje delega en su estado cómo reaccionar a cada comando.

4. OBSERVER
   - modelo/interfaces/Observador.ts (interfaz)
   - modelo/eventos/EmisorEventos.ts (sujeto)
   - controlador/HUDController.ts (observador)
   Personaje y ModoJuego avisan cambios de vida, especial y rondas; el HUD
   se actualiza sin que el modelo conozca la vista.

5. STRATEGY (adicional)
   - modelo/ia/EstrategiaIA.ts (interfaz), EstrategiaBase (abstracta),
     EstrategiaFacil, EstrategiaMedia, EstrategiaDificil.
   Cada dificultad de la IA es una estrategia intercambiable.

CLASES ABSTRACTAS
-----------------
  modelo/ModoJuego.ts                 Base de ModoHistoria y ModoCombate
  modelo/Personaje.ts                 Base de PersonajeJugable y Enemigo
  modelo/estados/EstadoPersonaje.ts   Base de los estados (patrón State)
  modelo/ia/EstrategiaBase.ts         Base de las estrategias de IA
  vista/pantallas/Pantalla.ts         Base de todas las pantallas HTML

INTERFACES
----------
  modelo/interfaces/Combatiente.ts    atacar, recibirDano, estaDerrotado
  modelo/interfaces/Movible.ts        mover, saltar
  modelo/interfaces/Actualizable.ts   actualizar(dt)
  modelo/interfaces/Observador.ts     notificar(evento)   (patrón Observer)
  modelo/ia/EstrategiaIA.ts           decidir(...)        (patrón Strategy)

CLASES DEL MODELO QUE APARECEN EN EL DIAGRAMA (10)
--------------------------------------------------
  ModoJuego, ModoHistoria, ModoCombate, Personaje, PersonajeJugable,
  Enemigo, Escenario, Usuario, PerfilJugador, AccesorioTienda

CLASES DEL MODELO QUE NO APARECEN EN EL DIAGRAMA
------------------------------------------------
  combate/    Ataque, CajaColision, ComandoLuchador, Impacto,
              ResultadoPartida, Ronda, Temporizador
  datos/      Capitulo, Configuracion, DefinicionPersonaje,
              EstadisticasPersonaje, MapeoControles, PaletaColores,
              SeleccionCombate
  catalogos/  CatalogoAccesorios, CatalogoCapitulos, CatalogoEscenarios,
              CatalogoPersonajes
  eventos/    EmisorEventos, EventoPartida, EventoPersonaje
  fabricas/   FabricaPersonajes
  estados/    EstadoPersonaje, EstadoQuieto, EstadoCaminando,
              EstadoSaltando, EstadoAtacando, EstadoBloqueando,
              EstadoAturdido, EstadoDerrotado, EstadoVictoria,
              GestorTransiciones
  ia/         EstrategiaBase, EstrategiaFacil, EstrategiaMedia,
              EstrategiaDificil
  utilidades/ Vector2D

CONTROLADORES DE LOS CASOS DE USO (5)
-------------------------------------
  Iniciar Sesión             -> casosdeuso/AutenticacionController
  Configurar Opciones        -> casosdeuso/ConfiguracionController
  Gestionar Accesorios       -> casosdeuso/TiendaController
  Jugar Modo Historia        -> casosdeuso/HistoriaController
  Jugar Combate Local        -> casosdeuso/CombateController

CONTROLADORES QUE NO SON DE CASOS DE USO
----------------------------------------
  JuegoController, NavegacionController, PeleaController,
  EntradaController, IAController, ColisionController, CamaraController,
  AudioController, HUDController, GuardadoController,
  SeleccionPersonajeController

NOTAS
-----
 - Las cuentas y el progreso se guardan solo en el navegador donde se juega.
 - La contraseña se guarda como hash; es un hash simple para fines
   académicos, no apto para un sistema real.
 - Los luchadores son figuras genéricas dibujadas con WebGL (se
   diferencian por color, tamaño y complexión); no usan arte de la película.
 - Proyecto académico sin fines comerciales. Kung Fu Panda es una marca
   de DreamWorks Animation.
