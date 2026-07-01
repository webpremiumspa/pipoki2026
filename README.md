# Pipoki Store

Webapp mobile-first para catálogo, carro y gestión de pedidos de Pipoki.

## Requisitos locales

- Node.js 24.15.0
- npm compatible con Node 24

## Desarrollo

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

## Verificación

```powershell
npm run verify
```

El comando valida TypeScript, ejecuta pruebas y genera un paquete autocontenido en `dist/`.

## Despliegue cPanel

- Runtime: Node.js 24.15.0.
- Startup file: `dist/app.js`.
- No se ejecuta npm en el servidor.
- El directorio `dist/` se genera localmente y debe incluirse en el despliegue Git.
- En producción se configuran `NODE_ENV=production`, `APP_URL=https://dev.webpremium.cl`, `TRUST_PROXY_HOPS=1` y las demás variables mediante cPanel.
- Los secretos nunca se incorporan al repositorio ni al paquete compilado.

Los trabajadores cron y el almacenamiento persistente de imágenes se incorporarán en sus fases correspondientes.

## MariaDB

La aplicación utiliza variables separadas para evitar problemas de codificación en una URL de conexión:

```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=webpremi_pipoki
DB_USER=webpremi_pipoki
DB_PASSWORD=una-clave-larga-y-unica
DB_CONNECTION_LIMIT=5
DB_SSL_MODE=disabled
```

`DB_SSL_MODE=disabled` corresponde a MariaDB en el mismo servidor mediante loopback. Para una base remota se debe utilizar `required` con un certificado válido.

Comandos locales:

```powershell
npm run db:check
npm run db:migrate
```

Comandos sobre el paquete compilado:

```text
node dist/db-check.js
node dist/migrate.js
```

Las migraciones son explícitas: la aplicación web no modifica el esquema automáticamente al arrancar. El ejecutor utiliza un bloqueo exclusivo, registra checksum y rechaza migraciones aplicadas que hayan sido alteradas.

La guía paso a paso para cPanel está en [`docs/cpanel-mariadb.md`](docs/cpanel-mariadb.md).
