# MicroDuck BlackBox 0.3.0

**Offline 3D replay and video sync for MicroDuck. Extract the entire ZIP before opening BlackBox.html.** Open BlackBox.html in a browser, load a robotctl JSONL log, select a fall and click a joint to inspect its largest tracking error. Export a small clip for a bug report. Spanish interface. Synthetic demo included. Hardware validation pending.

**¿Qué pasó justo antes de que se cayera el pato?** Abre [BlackBox.html](BlackBox.html) desde tu ordenador. Todo funciona dentro del navegador, sin instalación ni servidor. Mantén juntos el HTML, replay.js y la carpeta assets. Usa Chrome o Edge con WebGL activado. La aplicación no envía órdenes al robot.

![Ejemplo sintético con una desviación en la rodilla derecha](demo.png)

## Pruébalo en un minuto

1. Descomprime el ZIP y abre BlackBox.html. La demo genera 12 segundos de datos ficticios.
2. Pulsa right_knee. A los 7,64 s la diferencia alcanza 21,1°. El estado de caída aparece a los 8 s.
3. Selecciona 0.25× y pulsa Reproducir. Cambia de articulación para comparar el mismo instante. Para revisar otro momento usa Explorar toda la sesión.
4. Descarga el recorte y ábrelo de nuevo. El tiempo empieza en cero y se conserva la marca de datos sintéticos.

## Sincronizar la cámara del móvil

1. Graba al pato entero con una cámara fija. Inicia primero el vídeo y luego el registro. Elige un movimiento visible y reconocible de una prueba normal, por ejemplo un giro de cabeza. Evita gestos repetitivos como referencia.
2. En BlackBox abre **primero el registro y después el vídeo**. Al cambiar de registro se retira la película anterior para evitar mezclar sesiones. Prueba MP4 con vídeo H.264 si el navegador no reconoce el códec del móvil.
3. Marca **Toda la sesión**, localiza el gesto en el modelo medido y pausa. Afina con los botones de una muestra. Para girar la cámara 3D arrastra sobre el pato. La rueda cambia el zoom.
4. Pulsa **Alinear vídeo**. Mueve la barra independiente hasta el mismo gesto. Los botones de 40 ms ajustan tiempo, equivalen a un fotograma solo a 25 fps. Pulsa **Vincular**. Si cambias la muestra durante la alineación se cancela el ajuste.
5. Comprueba otro gesto al final. El desfase es constante, en segundos, y se calcula como tiempo del vídeo menos tiempo relativo del registro. Si el primer gesto ocurre a 4,2 s del vídeo y a 2 s del registro, usa +2,2. Para corregir deriva en grabaciones largas, alinea de nuevo cerca del evento. Anota el valor antes de cerrar.
6. Desmarca **Toda la sesión** para volver a la ventana del evento. El gráfico y el ranking siempre describen esa ventana. Selecciona **Medición** u **Objetivo** para contrastar la pose. El vídeo se reproduce silenciado. En pausas se busca el tiempo de la muestra. El visor busca en el vídeo el tiempo de cada muestra mostrada. La reproducción puede ralentizarse si el equipo tarda en decodificar el vídeo.

La posición del tronco es fija. La gravedad proyectada estima la inclinación, sin reconstruir el rumbo, el recorrido ni el contacto con el suelo. Sin gravedad válida el tronco queda vertical. Los huecos en la telemetría mantienen la última postura. Si no hay solapamiento temporal el vídeo se oculta. La demo es una secuencia cinemática sintética renderizada en MuJoCo. No representa una caída física validada.

## Primera prueba física

Comprueba la versión y el estado del robot en su terminal. Si informa de problemas, consulta primero la [guía de Pollen Robotics](https://github.com/pollen-robotics/microduck/blob/main/docs/robot/cheatsheet.md).

```sh
robotctl version
robotctl health
robotctl monitor --json --hz 50 > marcha.jsonl
```

Empieza con 10 segundos en reposo. Detén el registro con Ctrl+C y copia marcha.jsonl al ordenador. Ábrelo en BlackBox. Comprueba la duración, las líneas descartadas y que los ángulos coincidan con el monitor oficial. Después registra una marcha normal en una zona despejada con el procedimiento del fabricante. No hace falta provocar caídas.

Para pedir ayuda, revisa el recorte y adjúntalo junto con la versión, el suelo, el movimiento que intentabas y lo que observaste. Conserva el original en privado. El recorte no incluye el vídeo ni el desfase. Si lo vuelves a abrir con la película original, suma al desfase el tiempo inicial del recorte. Contiene tiempo relativo, posiciones, objetivos, gravedad válida, banderas de seguridad, frecuencia y contador de control cuando existen y la marca sintética si procede. Sigue revelando el movimiento. Es un formato reducido para BlackBox, no un registro completo de robotctl.

## Cómo interpretar las cifras

- Lee notificaciones JSON-RPC robot.state con params o estados directos. Requiere t en segundos y dos vectores de 15 radianes en el orden de [JOINT_NAMES y RobotState](https://github.com/pollen-robotics/microduck/blob/40f02ee9a4d21d5dd97a4194ff83a688341cf137/duck-ipc-proto/src/lib.rs). El [monitor](https://github.com/pollen-robotics/microduck/blob/main/robotctl/src/monitor.rs) imprime una notificación por línea.
- La lista muestra los siete mayores máximos de |medición − objetivo| en los tres segundos anteriores al instante elegido. Se pueden consultar las 15 articulaciones en el desplegable. La ventana incluye hasta dos segundos posteriores. Las muestras ausentes no se interpolan para calcular máximos.
- Una caída corresponde a la entrada en safety.fallen, incluida una sesión que comienza con ese indicador activo. En brazos y relajado usan picked_up y limp. Los retrasos se calculan por incremento de loop.missed. Un hueco supera tres veces la mediana de intervalos positivos. No implica necesariamente un fallo del robot.
- El error instantáneo incluye el retardo normal del servo. Un máximo aislado no identifica la causa de la caída. Contrasta varias pasadas similares antes de sacar conclusiones.
- Máximo 64 MiB por archivo. Se omiten líneas incompatibles y se rechazan retrocesos de tiempo. Usa una captura por arranque. Validación con datos sintéticos y Chrome, pendiente de registros físicos. Proyecto independiente de Pollen Robotics.

## Desarrollo

BlackBox.html contiene el análisis y replay.js contiene la reproducción. Ejecuta `node --test test.cjs` con Node 22 o superior para probar el análisis sin dependencias. Con playwright-core disponible y Chrome instalado, ejecuta `node tools/browser.cjs` para comprobar la pose 3D contra MuJoCo, la alineación, los límites del vídeo y la reimportación. La variable CHROME permite indicar otro ejecutable. Se agradecen incidencias con recortes mínimos revisados y versión de robotctl.

## Modelo y atribución

Modelo © Pollen Robotics, [microduck_rl](https://github.com/pollen-robotics/microduck_rl). Las mallas simplificadas y convertidas de assets/model.js y la representación del modelo en la demo se distribuyen bajo [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), para uso no comercial y con atribución y licencia compartida. Véase LICENSE-MODELS.md. La jerarquía se extrajo del MJCF bajo Apache 2.0 (APACHE-2.0.txt). Three.js r160 se incluye bajo MIT (THREE-LICENSE.txt).

Para regenerar los recursos desde una copia compatible de microduck_rl, ejecuta `python tools/build.py /ruta/al/scene_walk.xml` desde la raíz con MuJoCo 3.10, NumPy, fast-simplification 0.2.0, Node, FFmpeg con libx264 y EGL disponibles. No se requieren estas herramientas para usar el visor.
