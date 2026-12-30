ASTERIA 2.3 — Presencia permanente

Instalación: reemplaza los archivos de la raíz del repositorio y el contenido de assets con los de este paquete. Luego confirma los cambios en GitHub Pages.

Cambios: el escenario visual de ASTERIA mantiene una posición estable en la parte superior; el panel de conversación y sus mensajes disponen de desplazamiento propio para reducir los saltos de página al escribir o conversar. Se conserva el diseño, los tres modos de presencia, los controles y la conversación por voz de la versión 2.2.

Nota: el comportamiento del teclado depende de Chrome/Android y del espacio disponible en pantalla. La figura usa ajuste contain para evitar recortes; en pantallas muy pequeñas puede reducirse para mantener el encuadre completo.


ASTERIA 2.4.0 — INTERFAZ DE PRESENCIA PERMANENTE
- ASTERIA conserva el encuadre completo en el panel visual.
- La conversación y los controles están en un panel independiente.
- Al abrir el teclado, el panel visual se reduce de forma proporcional y la figura usa object-fit: contain para evitar recortes.
- El chat mantiene su propio desplazamiento.
- Los movimientos ambientales siguen siendo lentos y sutiles.

Actualización:
1. Sustituye los archivos de la raíz por los de este paquete.
2. Sustituye también el contenido de la carpeta assets por el contenido de assets de este paquete.
3. Confirma los cambios en GitHub.
4. Abre la página publicada y recarga completamente. Si ves la versión anterior, cierra la pestaña y vuelve a abrirla para que se actualice el service worker.


ASTERIA 2.5.0 — INTERFAZ REESTRUCTURADA
- Composición de dos zonas: presencia visual arriba y conversación/controles abajo.
- La imagen completa se muestra con object-fit: contain sobre un fondo cósmico ampliado, para que no se corte la cabeza ni el vestido.
- Los modos Completa, Media y Rostro cambian la imagen visible de forma explícita.
- La conversación mantiene desplazamiento independiente.
- Al abrir el teclado, se reorganiza el panel de conversación y se mantiene la zona visual.

Instalación: reemplazar todos los archivos de raíz y el contenido completo de assets. Confirmar cambios en GitHub Pages. Cerrar la pestaña anterior y volver a abrir la URL publicada para actualizar la caché.

ASTERIA 2.5.1 — Corrección del encuadre Completa: se fuerza object-fit:contain con selector de mayor especificidad para que la imagen vertical no se recorte. Reemplazar raíz y assets completos.


ASTERIA 2.5.2 — AISLAMIENTO VISUAL DE MODOS
- Se elimina el arte de identidad/logotipo como fondo de la presencia.
- Completa, Media y Rostro muestran únicamente su imagen asignada.
- Se fuerza object-fit: contain en los tres modos para evitar recortes.
- El fondo del escenario es cósmico abstracto y no duplica imágenes.
- Se conservan los archivos originales de assets sin alterarlos.

Instalación: reemplazar todos los archivos de raíz y todo el contenido de assets por los incluidos. Confirmar el commit en GitHub. Luego cerrar la pestaña de ASTERIA, abrir de nuevo la URL y recargar. Verificar Completa, Media y Rostro.
