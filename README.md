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

Las migraciones, trabajadores cron y almacenamiento persistente se incorporarán en sus fases correspondientes.

