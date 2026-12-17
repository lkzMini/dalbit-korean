# Dalbit — coreano para directos y música

Práctica diaria y gratuita de vocabulario coreano, pensada tanto para quien empieza desde cero con el Hangul como para quien quiere entender transmisiones en vivo, canciones y redes. Sin cuenta, sin instalación y sin servidor: el progreso queda en tu navegador.

Producción: <https://lkzmini.github.io/dalbit-korean/>

## Qué incluye

- **Aspecto:** tema claro y cálido por defecto, con modo oscuro opcional (botón 🌙/☀️); la elección se recuerda.
- **Español e inglés:** botón ES/EN en la barra superior. Cambia toda la interfaz y el vocabulario (significados, ejemplos, unidades) al instante, incluso en medio de una sesión; la elección se recuerda en el navegador. Sin elección previa, se usa el idioma del navegador.

- **Primeros pasos (alfabeto):** sección para empezar desde cero. Las 40 letras del hangul en cuatro grupos (vocales, consonantes, consonantes tensas y vocales combinadas) con romanización, cómo suenan, una palabra de ejemplo del vocabulario y sonido (voz del navegador); un armador de sílabas (consonante + vocal + final opcional, con la posición de la vocal); un quiz de reconocimiento letra → sonido y atajos para practicarlas en Teclear. Los datos están en `alphabet-data.js` (con tests) y la interfaz en `alphabet.js`.
- **60 palabras en seis unidades:** saludos y cortesía, directos y redes, música y escenario, sentimientos y gustos, tiempo y frecuencia, y conversación.
- **Sesiones cortas:** hasta 8 ejercicios con un máximo de dos palabras nuevas; repaso espaciado (niveles 0–5, intervalos de 1, 3, 7, 14 y 30 días).
- **Lectura:** modo libre para leer en voz alta una palabra y revisar después su romanización, significado y pronunciación. No cuenta para el repaso.
- **Teclear:** entrenador de escritura con el teclado coreano de dos sets (두벌식). Detecta la tecla física, así que funciona con tu teclado en cualquier distribución. Ejercicios de vocales, consonantes, Shift, vocales compuestas, sílabas al azar, palabras del vocabulario y tus teclas más falladas; teclado en pantalla con guía opcional (ocultala para entrenar de memoria).
- **Pronunciación:** biblioteca de voz propia (`audio/`, ver abajo) y, si falta, voz coreana del navegador (`speechSynthesis`, si existe) y un enlace a [Forvo](https://forvo.com/) en cada palabra para escuchar a hablantes nativos.
- **Progreso local:** racha, precisión, actividad semanal y avance por unidad; exportación e importación en JSON y reinicio confirmado.

## Probarla en local

1. `python -m http.server 8000` en la raíz del repositorio.
2. Abrí `http://localhost:8000/`.
3. `npm test` ejecuta la lógica automatizada y `npm run check` valida la sintaxis.

## Decisiones

| Área | Decisión |
|---|---|
| Arquitectura | Módulos ES nativos: currículo, repaso, sesiones, almacenamiento, métricas e interfaz. Sin dependencias de ejecución. |
| Idiomas | Textos de la interfaz en `i18n.js`; traducciones del vocabulario en `translations.js`. Español es la fuente guardada y el inglés se aplica por getters. Un test exige que ambos diccionarios tengan las mismas claves. |
| Contenido | Vocabulario general de directos y música; no se nombran personas ni grupos concretos. Romanización orientativa. |
| Repaso | Un error baja un nivel y vence el repaso hoy. Una palabra aparece una sola vez por sesión. |
| Audio | La voz del navegador depende del dispositivo; si falta, el ejercicio pasa a reconocimiento visual. Forvo cubre la pronunciación nativa. |
| Datos | Persistencia local versionada. Un dato ilegible se respalda antes de empezar un estado nuevo. |
| Despliegue | GitHub Pages con rutas relativas (`/dalbit-korean/`). |

## Alcance

Es una herramienta de práctica, no un curso completo. El alfabeto se enseña en la sección de primeros pasos; las letras todavía no tienen grabaciones propias (usan la voz coreana del navegador si existe). Las palabras están en forma cortés (`-요`) o de diccionario según corresponda, y la gramática todavía no se enseña de forma explícita.

El proyecto anterior de escritura de Hangul (`dalbit`) quedó archivado; su entrenador de escritura vive ahora en la sección Teclear de esta aplicación.

## Biblioteca de voz

El sitio reproduce grabaciones propias (`audio/<id>.mp3` por palabra y `audio/<id>-ex.mp3` por frase de ejemplo) para no depender de que el navegador tenga una voz coreana. Orden de uso: grabación incluida, voz del navegador y, por último, el enlace a Forvo. `audio/manifest.json` indica qué archivos existen; sin archivos, todo sigue funcionando con la voz del navegador.

Para generarla (una sola vez, con Python y Node instalados):

```
pip install edge-tts
python tools/generate_audio.py
```

Crea solo los archivos que faltan y actualiza el manifiesto; `--voice ko-KR-InJoonNeural` usa voz masculina y `--force` regenera todo. Si preferís otro origen de audio, nombrá los mp3 con los mismos IDs y corré `python tools/generate_audio.py --manifest-only`. Antes de publicar los archivos, revisá los términos de uso de la voz que elijas.
