ASTERIA 2.2 — Conversación por voz

Instalación: reemplaza los archivos de la raíz del repositorio y el contenido de assets con los de este paquete. Luego confirma los cambios en GitHub Pages.

Uso: pulsa el micrófono y di «Asteria». ASTERIA responderá «Te escucho» e intentará abrir una segunda escucha para recibir tu mensaje. También puedes pulsar el micrófono y decir directamente el mensaje. El botón cambia a ⏹ mientras escucha.

Requisitos y límites: usa SpeechRecognition/webkitSpeechRecognition del navegador, que puede requerir conexión y permisos de micrófono. En Android/Chrome el soporte depende del navegador y del servicio de reconocimiento instalado. No es escucha permanente en segundo plano ni un asistente de IA conectado: las respuestas siguen siendo las reglas locales de demostración. La síntesis de voz usa SpeechSynthesis del dispositivo.
