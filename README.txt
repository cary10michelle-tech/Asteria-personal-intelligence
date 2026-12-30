ASTERIA 2.6.0 — Memoria local cifrada (revisión de seguridad r1)

BASE
- Conserva la interfaz y recursos de ASTERIA 2.5.2.
- Añade una bóveda local en IndexedDB.
- Cifra el conjunto de historial y tareas con AES-256-GCM.
- Deriva la clave de sesión con PBKDF2-HMAC-SHA-256 (600,000 iteraciones).
- La frase de acceso no se almacena. La clave derivada vive solo en memoria mientras la página está abierta.
- Al primer inicio se solicita crear una frase de al menos 14 caracteres.
- En la primera inicialización intenta migrar el historial y las tareas heredadas de localStorage; solo elimina las claves antiguas después de guardar la copia cifrada y validar que ambas sean arrays. Si alguna no se puede validar, conserva los datos originales y muestra una advertencia.

INSTALACIÓN / PRUEBA
1. No reemplazar todavía el sitio publicado sin respaldo.
2. Revisar y probar primero en una copia de GitHub Pages / entorno de prueba con HTTPS.
3. Subir todos los archivos de raíz y la carpeta assets completa. Incluir secure-vault.js.
4. Abrir la página en HTTPS. En el primer inicio crear y guardar la frase de acceso fuera del teléfono en un gestor seguro.
5. Cerrar y volver a abrir para verificar que pide la frase y recupera historial/tareas.
6. Probar frase incorrecta, recarga, modo sin conexión y migración de datos anteriores antes de usarla como versión principal.

LIMITACIONES IMPORTANTES
- Esta versión cifra localmente historial y tareas; el array de memorias está reservado, pero aún no existe una interfaz de memoria personal ni un motor de conocimiento integrado.
- Todavía no implementa sincronización entre HONOR 90 y Victus 15.
- Todavía no integra Android Keystore/biometría, bloqueo remoto ni autenticación de dispositivo.
- PBKDF2 se utiliza por compatibilidad con Web Crypto; no es Argon2id.
- Si se pierde la frase de acceso, los datos cifrados no se pueden recuperar. No hay recuperación de cuenta ni copia sincronizada.
- La interfaz y el código no han sido probados físicamente en el HONOR 90. Es una compilación de desarrollo que requiere pruebas.
- Esta revisión agrega protección para conservar datos heredados no válidos y fuerza el bloqueo al restaurar una página desde la caché de navegación del navegador.
- No almacenar información altamente sensible hasta completar auditoría y pruebas.
