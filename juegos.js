// Catálogo de la web. Para añadir un juego, copia un bloque y cambia sus datos.
// Los juegos propios usan media/<id>-fondo.webp y media/<id>-figura.webp (más sus versiones -s, de 1200 x 500).
const JUEGOS = [
  {
    "id": "bitrush",
    "nombre": "BitRush",
    "genero": "Parkour 3D",
    "url": "https://frmoisesfr.github.io/orbitRush/",
    "resumen": "Salta entre plataformas, desafía la gravedad y conquista 25 circuitos en cinco mundos.",
    "detalles": "En el juego verás el título Orbit Rush. Elige un personaje y encadena saltos, impulsos y deslizamientos para batir tu mejor tiempo.",
    "controles": "Usa los controles táctiles o muévete con WASD. Pulsa Espacio para saltar, E para impulsarte y Q para reducir la gravedad.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": true,
    "foco": 0.79,
    "base": "#0a0a2c",
    "capturas": []
  },
  {
    "id": "gravity",
    "nombre": "Gravity Shift",
    "genero": "Plataformas",
    "url": "https://frmoisesfr.github.io/gravity-shift/",
    "resumen": "Invierte la gravedad, camina por el techo y recoge cristales de energía con un pequeño robot.",
    "detalles": "Recorre 24 niveles en seis mundos. Cuando los termines, te esperan un modo sin fin con niveles procedurales y un reto diario.",
    "controles": "Muévete con los botones táctiles, A y D o las flechas. Cambia la gravedad con el botón «Gravedad» o con Espacio. Pulsa R para reiniciar.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#ffc21a",
    "propio": true,
    "foco": 0.75,
    "base": "#06285f",
    "capturas": [
      "gravity-Captura1.webp",
      "gravity-Captura2.webp"
    ],
    "nuevo": true
  },
  {
    "id": "musical",
    "nombre": "Órbita musical",
    "genero": "Música",
    "url": "https://frmoisesfr.github.io/orbitamusical/",
    "resumen": "Escucha la melodía y encuentra cada nota en un viaje musical entre planetas.",
    "detalles": "Aprende a leer el pentagrama y entrena el oído con las ocho notas de la escala. Practica a tu ritmo o prueba el reto diario.",
    "controles": "Toca o haz clic en las burbujas de las notas en el mismo orden en que suenan. Usa «Repetir sonido» para volver a escucharlas.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#ff91f7",
    "propio": true,
    "foco": 0.77,
    "base": "#12062e",
    "capturas": []
  },
  {
    "id": "echo",
    "nombre": "Echo Runner",
    "genero": "Puzle y sigilo",
    "url": "https://frmoisesfr.github.io/echo-runner/",
    "resumen": "Ilumina un laberinto a oscuras con pulsos de sonido, sin que los enemigos te oigan.",
    "detalles": "Cada pulso sonoro revela el camino durante unos segundos, pero también alerta a los enemigos. Avanza en sigilo, usa señuelos y encuentra la salida.",
    "controles": "Muévete con el joystick táctil, WASD o las flechas. Lanza un eco con Espacio o con el botón ECO y mantenlo para cargarlo. Mayús activa el sigilo y E lanza un señuelo.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#4fdcff",
    "propio": true,
    "foco": 0.73,
    "base": "#020407",
    "capturas": [
      "echo-Captura1.webp",
      "echo-Captura2.webp"
    ],
    "nuevo": true
  },
  {
    "id": "ollietap",
    "nombre": "OllieTap",
    "genero": "Skate",
    "url": "https://frmoisesfr.github.io/ollieTap/",
    "resumen": "Coge impulso, clava cada ollie y encadena trucos en seis circuitos de skate.",
    "detalles": "Tu skater sigue el trazado. Tú controlas la velocidad y el momento del salto. Asegura el aterrizaje para que cuente cada truco.",
    "controles": "Usa «Impulso» para acelerar. Pulsa «Ollie» o Espacio en la marca amarilla y repite en el aire para hacer un kickflip.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#ffad54",
    "propio": true,
    "foco": 0.73,
    "base": "#04162f",
    "capturas": []
  },
  {
    "id": "photon",
    "nombre": "Photon Lab",
    "genero": "Puzle de luz",
    "url": "https://frmoisesfr.github.io/photon-lab/",
    "resumen": "Dirige la luz con espejos, prismas y filtros para devolver la energía al laboratorio.",
    "detalles": "Gira cada pieza hasta que los haces lleguen a su receptor. Funciona en ordenador y en móvil, y el progreso se guarda en tu navegador.",
    "controles": "Toca o haz clic en las piezas del tablero para girarlas y dirigir los haces.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#ffc94d",
    "propio": true,
    "foco": 0.75,
    "base": "#060b1c",
    "capturas": [
      "photon-Captura1.webp"
    ],
    "nuevo": true
  },
  {
    "id": "leyenda",
    "nombre": "Soy Leyenda",
    "genero": "Motociclismo",
    "url": "https://frmoisesfr.github.io/SoyLeyenda/",
    "resumen": "Forja tu carrera como piloto de motos. Cada decisión deja huella dentro y fuera de la pista.",
    "detalles": "Desde el taller familiar hasta el podio, elige en quién confiar, estudia a tus rivales y prepara la moto para el domingo.",
    "controles": "Toca o haz clic para elegir tus respuestas, ajustar la moto y decidir la estrategia de carrera.",
    "tutorial": "",
    "motor": "JavaScript",
    "color": "#ff754b",
    "propio": true,
    "foco": 0.71,
    "base": "#140508",
    "capturas": []
  },
  {
    "id": "pcbuilder",
    "nombre": "PC Builder Cards",
    "genero": "Estrategia",
    "url": "https://frmoisesfr.github.io/PCBuilderCards/",
    "resumen": "Combina cartas de hardware, monta tu PC y ponlo a prueba en un duelo.",
    "detalles": "Elige componentes compatibles y planifica cada turno para completar el montaje y conseguir que tu equipo arranque.",
    "controles": "Selecciona las cartas con el ratón o con el dedo. Entra en «Tutorial» para practicar tu primer turno.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#5ce5ff",
    "propio": true,
    "foco": 0.76,
    "base": "#030a22",
    "capturas": []
  },
  {
    "id": "triangulo2d",
    "nombre": "Triángulo Saltarín",
    "genero": "Arcade",
    "url": "https://play.unity.com/es/games/a1da662d-e753-4e4a-97e0-b4b4093c9e09/triangulo-saltarin",
    "resumen": "Mini juego 2D donde controlas un triángulo rosa que debe coger todas las pelotas que caen del cielo.",
    "detalles": "Mini juego 2D donde controlas un triángulo rosa que debe coger todas las pelotas que caen del cielo. Esquiva al triángulo azul que intenta estorbarte y supera tu propio récord de tiempo. ¿Eres lo suficientemente rápido?",
    "controles": "Usa las flechas de dirección para mover el triángulo rosa.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": false,
    "capturas": [
      "triangulo2d-Captura2.webp",
      "triangulo2d-Captura3.webp",
      "triangulo2d-Captura1.webp"
    ]
  },
  {
    "id": "mario",
    "nombre": "Mario Bross New",
    "genero": "Plataformas",
    "url": "https://play.unity.com/en/games/62ad70cb-3993-4038-be24-8174020c07bc/super-mario-bross-new",
    "resumen": "Versión personalizada y moderna de Super Mario Bros.",
    "detalles": "Versión personalizada y moderna de Super Mario Bros. Recorre el primer nivel intentando llegar al final con la máxima puntuación. Coge la estrella mágica para obtener súper poderes y ¡cuidado con las setas!",
    "controles": "Pulsa Enter para empezar y sigue las indicaciones del juego.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": false,
    "capturas": [
      "plataformas.svg"
    ]
  },
  {
    "id": "metroid",
    "nombre": "Metroid 2D",
    "genero": "Plataformas",
    "url": "https://play.unity.com/api/v1/games/game/b613709e-932e-4472-9011-919d64112d84/build/latest/frame",
    "resumen": "Recoge todas las bolas rojas antes de perder tus vidas.",
    "detalles": "Recorre el escenario, recoge las bolas rojas y evita a los enemigos. El tiempo que tardes determinará la puntuación final.",
    "controles": "Escoge «Cómo jugar» en el menú de inicio para consultar las teclas.",
    "tutorial": "https://drive.google.com/drive/folders/1riLYo7RDpDKx4t_WUlLw2XFJyyL-qp8O",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": false,
    "capturas": [
      "metroid-Captura1.webp",
      "metroid-Captura2.webp",
      "metroid-Captura3.webp",
      "metroid-Captura4.webp"
    ]
  },
  {
    "id": "isla",
    "nombre": "La Isla",
    "genero": "Cinematográfico",
    "url": "https://play.unity.com/api/v1/games/game/10a5ab71-cd3a-4dd4-82f8-2f1bc4091b52/build/latest/frame",
    "resumen": "Una isla en 3D donde dos forajidos se enfrentan en un duelo final bajo la lluvia.",
    "detalles": "Una isla en 3D donde dos forajidos se enfrentan en un duelo final bajo la lluvia. Solo dos disparos para decidir el destino. Cambia de cámara con un clic para vivir la escena desde distintos ángulos.",
    "controles": "Haz clic para alternar entre las cámaras.",
    "tutorial": "https://drive.google.com/drive/folders/1V4OPeahdKubrevq99toB2Ycw4QB5E6xS?usp=sharing",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": false,
    "capturas": [
      "isla-Captura1.webp",
      "isla-Captura2.webp",
      "isla-Captura3.webp",
      "isla-Captura4.webp"
    ]
  },
  {
    "id": "escena3d",
    "nombre": "Escena 3D",
    "genero": "Proyecto inicial",
    "url": "https://play.unity.com/api/v1/games/game/fe249ee7-829b-479a-abdd-ff40cf76a85e/build/latest/frame",
    "resumen": "Escena 3D de ejemplo con prefabs gratuitos, efectos de partículas, cambio de cámaras, postproducción y música de fondo.",
    "detalles": "Escena 3D de ejemplo con prefabs gratuitos, efectos de partículas, cambio de cámaras, postproducción y música de fondo. Uno de los mejores proyectos para iniciarse en Unity 3D y entender su funcionamiento desde cero.",
    "controles": "Explora el escenario cambiando el punto de vista.",
    "tutorial": "https://drive.google.com/drive/folders/1V4OPeahdKubrevq99toB2Ycw4QB5E6xS?usp=sharing",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": false,
    "capturas": [
      "escena3d-Captura1.webp",
      "escena3d-Captura2.webp",
      "escena3d-Captura3.webp"
    ]
  },
  {
    "id": "atardecer",
    "nombre": "Atardecer",
    "genero": "Cinematográfico",
    "url": "https://play.unity.com/api/v1/games/game/c3860427-57fe-4019-a483-2a09a04bd408/build/latest/frame",
    "resumen": "Escena de atardecer en 3D con prefabs gratuitos, fuego, efectos de partículas, cambio de cámaras, postproducción y música de fondo.",
    "detalles": "Escena de atardecer en 3D con prefabs gratuitos, fuego, efectos de partículas, cambio de cámaras, postproducción y música de fondo. Ideal para iniciarse en Unity 3D y descubrir todo su potencial visual.",
    "controles": "Cambia de cámara para observar la luz y las partículas desde distintos ángulos.",
    "tutorial": "https://drive.google.com/drive/folders/1V4OPeahdKubrevq99toB2Ycw4QB5E6xS?usp=sharing",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": false,
    "capturas": [
      "atardecer-Captura1.webp",
      "atardecer-Captura2.webp",
      "atardecer-Captura3.webp",
      "atardecer-Captura4.webp"
    ]
  },
  {
    "id": "galaxia",
    "nombre": "Galaxia",
    "genero": "Cinematográfico",
    "url": "https://play.unity.com/api/v1/games/game/4fa307b8-e2de-4300-b015-b4db2baa52b7/build/latest/frame",
    "resumen": "Escena de Galaxia Star Wars con prefabs gratuitos, efectos de partículas en los motores de las naves, cambio de cámaras, postproducción y música de fondo.",
    "detalles": "Escena de Galaxia Star Wars con prefabs gratuitos, efectos de partículas en los motores de las naves, cambio de cámaras, postproducción y música de fondo. El universo te espera.",
    "controles": "Cambia de cámara para seguir el recorrido de las naves.",
    "tutorial": "",
    "motor": "Unity y C#",
    "color": "#c1ff46",
    "propio": false,
    "capturas": [
      "galaxia-Captura1.webp",
      "galaxia-Captura2.webp"
    ]
  }
];
