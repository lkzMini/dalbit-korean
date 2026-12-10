# Dalbit — coreano para directos y música

Práctica diaria y gratuita de vocabulario coreano, pensada para quien ya conoce el Hangul básico y quiere entender transmisiones en vivo, canciones y redes. Sin cuenta, sin instalación y sin servidor: el progreso queda en tu navegador.

Producción: <https://lkzmini.github.io/dalbit-korean/>

## Qué incluye

- **60 palabras en seis unidades:** saludos y cortesía, directos y redes, música y escenario, sentimientos y gustos, tiempo y frecuencia, y conversación.
- **Sesiones cortas:** hasta 8 ejercicios con un máximo de dos palabras nuevas; repaso espaciado (niveles 0–5, intervalos de 1, 3, 7, 14 y 30 días).
- **Lectura:** modo libre para leer en voz alta una palabra y revisar después su romanización, significado y pronunciación. No cuenta para el repaso.
- **Pronunciación:** voz coreana del navegador (`speechSynthesis`, si existe) y un enlace a [Forvo](https://forvo.com/) en cada palabra para escuchar a hablantes nativos.
- **Progreso local:** racha, precisión, actividad semanal y avance por unidad; exportación e importación en JSON y reinicio confirmado.

## Probarla en local

1. `python -m http.server 8000` en la raíz del repositorio.
2. Abrí `http://localhost:8000/`.
3. `npm test` ejecuta la lógica automatizada y `npm run check` valida la sintaxis.

## Decisiones

| Área | Decisión |
|---|---|
| Arquitectura | Módulos ES nativos: currículo, repaso, sesiones, almacenamiento, métricas e interfaz. Sin dependencias de ejecución. |
| Contenido | Vocabulario general de directos y música; no se nombran personas ni grupos concretos. Romanización orientativa. |
| Repaso | Un error baja un nivel y vence el repaso hoy. Una palabra aparece una sola vez por sesión. |
| Audio | La voz del navegador depende del dispositivo; si falta, el ejercicio pasa a reconocimiento visual. Forvo cubre la pronunciación nativa. |
| Datos | Persistencia local versionada. Un dato ilegible se respalda antes de empezar un estado nuevo. |
| Despliegue | GitHub Pages con rutas relativas (`/dalbit-korean/`). |

## Alcance

Es una herramienta de práctica, no un curso completo. Las palabras están en forma cortés (`-요`) o de diccionario según corresponda, y la gramática todavía no se enseña de forma explícita.

El proyecto anterior de escritura de Hangul (`dalbit`) quedó archivado; el ejercicio de escritura con teclado vive ahora dentro de las sesiones de esta aplicación.
