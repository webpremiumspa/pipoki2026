# Configuración de MariaDB en cPanel

## 1. Crear una base exclusiva

En **cPanel → Bases de datos MySQL**, crear:

- Base sugerida: `pipoki`
- Usuario sugerido: `pipokiapp`
- Contraseña: generada por cPanel, larga y exclusiva

cPanel agregará automáticamente el prefijo de la cuenta. Confirmar los nombres finales antes de configurar la aplicación; por ejemplo:

```text
webpremi_pipoki
webpremi_pipoki
```

Asociar el usuario únicamente a la base de Pipoki. Durante las migraciones iniciales necesitará privilegios para crear tablas, índices y claves foráneas. No debe tener permisos sobre otras bases.

## 2. Variables de la aplicación Node.js

Añadir mediante la interfaz de Node.js:

```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=nombre_final_de_cpanel
DB_USER=usuario_final_de_cpanel
DB_PASSWORD=contraseña_generada
DB_CONNECTION_LIMIT=5
DB_SSL_MODE=disabled
```

No guardar `DB_PASSWORD` en Git, `.env.example`, capturas públicas ni conversaciones.

## 3. Validar y migrar

Entrar al entorno virtual usando el comando mostrado por cPanel y situarse en el directorio `dist`. Ejecutar en este orden:

```text
node db-check.js
node migrate.js
```

El primer comando debe informar `database_connection_ok`. El segundo debe informar `database_migrations_complete` con `applied:["001","002"]` la primera vez. En ejecuciones posteriores ambas aparecerán en `skipped`.

## 4. Reiniciar

Las migraciones no requieren reiniciar porque la aplicación web todavía no consume la base. Cuando se incorpore el catálogo, reiniciar desde la interfaz Node.js después de desplegar.
