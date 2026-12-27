# Quadra: frontend

Aplicación web de Quadra: la portada pública y los paneles de empresa y de administración. Está hecha
con Angular 22 y Angular Material, y usa la API de
[quadra-backend](https://github.com/rdiegomg/quadra-backend).

## Empezar

```bash
npm install
npm start
```

Abre en `http://localhost:4200` y espera la API en `http://localhost:8000/api`. La portada y la guía
funcionan sin la API.

| Comando | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo |
| `npm run build` | Versión de producción en `dist/` |
| `npm test` | Pruebas |

Las direcciones de la API están en `src/environments/`. En producción hay dos: la real y la del modo
demo.

## Dónde está cada cosa

```
src/
  styles.css                 Tokens de diseño y clases compartidas
  material-theme.scss        Base de Angular Material
  app/
    app.*                    Encabezado, menú y barra de la demo
    core/                    API, sesión, demo, idioma, tema y formatos
      format.ts              Pipes de montos y fechas
      i18n.ts                Textos de la app en español e inglés
    shared/                  Logo, anillo de votos, montos animados y utilidades de movimiento
      ring-3d/               El logo en volumen (three.js, se descarga aparte)
    features/
      landing/               Portada
        circle.component     El círculo de deudas: dibujo, antes y después, y la cuenta
      demo/                  Entrada a la demo, siempre como empresa
      guide/                 Guía de uso
      auth/                  Ingreso y registro
      company/               Panel de empresa, cuentas, mapa y acta
        accounts.ts          Cuentas propias, neto y copia del acta
        balance, proposal-card, account-list  Piezas que comparten el panel y la portada
        account-map.component  Mapa: quién te debe, tu empresa y a quién le debés
      admin/                 Panel y red del administrador
```

## La demo

`/demo` entra sola como una empresa de muestra y abre su panel. Cada vez que alguien entra, el servidor
de demostración (`demoApiUrl`) le da una copia propia de los datos con `POST /api/demo/start`: lo que
acepta, rechaza o carga no lo ve nadie más, y la próxima visita empieza de cero. En desarrollo la demo
usa la API local.

Si ese servidor todavía no tiene `/demo/start`, se entra con la cuenta compartida de
`core/demo.service.ts`. Cuando esté publicado, esa cuenta y su `catchError` se pueden borrar.

## Quién entra como administrador

La web pública no muestra ni menciona la vista de administrador. Se entra por `/login`, como cualquier
cuenta: si el usuario tiene rol `ADMIN`, la app abre `/admin`. Una empresa que escribe `/admin` vuelve a
su panel, y la API responde 403.

Desde el registro solo se crean empresas. La cuenta de administrador la crea `scripts/seed_base.py` del
backend con las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD` del servidor: definilas antes de publicar, no
uses los valores de ejemplo.

## Cambios frecuentes

- **Textos de la portada:** `features/landing/landing.content.ts`.
- **Empresas y montos del ejemplo de la portada:** `features/landing/sample-circle.ts`. El
  círculo y el acta se calculan desde ahí.
- **Textos de la guía:** `features/guide/guide.content.ts`.
- **Textos del resto de la app:** `core/i18n.ts`. Cada clave va en español y en inglés.
- **Colores, tamaños y formas:** `src/styles.css`.

Antes de hacer una pantalla nueva, leé [DESIGN.md](DESIGN.md).

## Publicación

Vercel usa la configuración de `vercel.json`. La imagen para compartir en redes es
`public/assets/og.png`. Si cambia el dominio, actualizá las direcciones `og:` de `src/index.html`.
