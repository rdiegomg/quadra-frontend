# Diseño de Quadra

Reglas para que cualquier pantalla nueva se vea parte del mismo producto. Los valores viven en
[`src/styles.css`](src/styles.css); este archivo explica cómo usarlos.

## La idea

El logo de Quadra son cuatro arcos que forman un círculo. En el producto ese círculo es real: cuatro
empresas que se deben entre sí. La portada abre en negro con el logo en volumen; donde se trabaja, el fondo es
blanco para que se lean los números, con un solo bloque negro para lo que hay que decidir.

El arco aparece de tres formas:

- **En volumen:** `app-ring-3d`, solo en la portada y sobre negro. Colores lisos, los mismos del logo: nada
  de metal ni reflejos, que los ensucian. Dibuja mientras algo cambia y después se detiene.
- **Como dato:** cada segmento de `app-votes-ring` es una empresa que ya aceptó.
- **Como fondo:** `app-ring-field`, enorme y casi del color del negro. Uno por pantalla.

## Color

Los del logo: cobre, grafito y blanco.

| Token | Claro | Sobre negro | Uso |
| --- | --- | --- | --- |
| `--q-orange` | `#a95a39` | `#d58d67` | Botón principal, final del título, lo que se cancela |
| `--q-on-orange` | `#ffffff` | `#17181c` | Texto sobre cobre |
| `--q-orange-soft` | `#d58d67` | `#b26a48` | Rellenos repetidos, como las barras de una lista |
| `--q-accent-text` | `#9b5031` | `#e0a07c` | Texto cobre: enlaces, montos |
| `--q-tint` | `#f8ede7` | `#3b2a22` | Fondo suave: barra de la demo, columna destacada |
| `--q-text` | `#17181c` | `#f6f5f4` | Texto |
| `--q-muted` | `#58575c` | `#b7b6b9` | Texto secundario |
| `--q-ground` | `#ffffff` | `#17181c` | Fondo de página |
| `--q-panel` | `#ffffff` | `#222329` | Paneles y tarjetas |
| `--q-mist` | `#f6f5f4` | `#1c1d22` | Fondo de secciones secundarias |
| `--q-rest` | `#dcd8d5` | `#4a4d56` | En los dibujos, lo que queda por pagar |
| `--q-line` | `#e6e3e1` | `#373941` | Bordes y divisiones |

**Bloques negros:** la clase `.night` pone el fondo y cambia todos los tokens de adentro. Los
componentes no necesitan una versión para negro: usan los mismos tokens. El modo oscuro
(`html.dark-theme`) usa los mismos valores.

La web abre siempre en claro; el modo oscuro se elige en el encabezado y queda guardado.

Código de color dentro de la app, igual en todas las pantallas:

- **Cobre:** lo que se cancela y lo que hay que hacer.
- **Gris:** lo que sigue vigente.
- **Verde:** compensado. **Rojo:** vencido.

La red del administrador (`network.component.ts`) y el logo en volumen (`ring-scene.ts`) tienen los
colores escritos en TypeScript porque no leen variables CSS. Si cambiás un color, actualizalo también ahí.

## Qué ve cada empresa

Una empresa ve solo sus cuentas: quién le debe, a quién le debe, cuánto se cancela en cada una y cómo
queda su saldo. De las demás empresas de una propuesta ve cuántas son y cuántas aceptaron, sin nombres
ni montos. Vale para el panel, el mapa y el acta. La vista de administrador no se menciona en la web
pública ni en la demo.

El panel responde tres preguntas, en este orden: cómo estoy (te deben − debés = saldo), qué puedo hacer
hoy (la propuesta, con sus botones ahí mismo) y con quién (las cuentas en dos listas). La propuesta dice
qué deuda se cancela y con qué cuenta, y en cada cuenta va hoy, se cancela y te queda. Se habla de
"te deben", "debés" y "cuentas"; nada de "obligaciones", "neto" ni "acreedor".

La regla está en `features/company/accounts.ts`: `buildAccounts()` arma las cuentas y los totales, y
`ownActa()` deja en el acta los renglones propios. Usalas en cualquier pantalla nueva de empresa.

## Tipografía

Una sola familia: **Mona Sans Variable** (incluida en el proyecto, no se pide a Google).

- Títulos: peso 520 a 560 e interletra negativa. Cuanto más grande el texto, más cerrada: -0.03em a 24 px,
  -0.045em a 64 px, -0.055em en las cifras más grandes.
- Texto: peso 400 a 450, 16 px o más, líneas de hasta 65 caracteres.
- Montos: en tablas van alineados a la derecha. No actives `tabular-nums`: en esta fuente los ceros
  salen tachados.

## Montos y fechas

Usá siempre los pipes de [`src/app/core/format.ts`](src/app/core/format.ts):

```html
{{ o.balance | money: o.currency : 2 }}   <!-- Bs 26.112,00 -->
{{ ch.first_due_date | day }}             <!-- 4 sept 2026 -->
```

Siguen el idioma activo y ponen un espacio que no se corta entre la moneda y el número.

## Clases compartidas

| Clase | Para qué |
| --- | --- |
| `.page` | Contenedor de cada pantalla interna, alineado con el encabezado |
| `.section-title`, `.section-text` | Título y bajada de sección |
| `.panel` | Superficie con borde |
| `.night` | Bloque negro: fondo y tokens |
| `.lead-panel`, `.lead-label`, `.lead-amount`, `.lead-note` | El dato más importante del tablero. Va junto con `.night` |
| `.figures` | Fila de cifras con su etiqueta |
| `.status-chip.status-*` | Estado de una obligación o propuesta |
| `.empty` | Estado vacío: dice qué hacer, no solo que no hay datos |
| `.table-scroll`, `.full-width-table` | Tablas |
| `.stack-table` | Tabla que en el celular pasa a filas apiladas. Cada celda lleva `data-label` |
| `.q-btn`, `.q-btn--ghost` | Botones de la portada y la acción principal de un tablero |
| `.segmented` | Elegir entre dos vistas de lo mismo. Cada botón lleva `aria-pressed` |

Dentro de la app los botones son los de Angular Material, en negro. El cobre queda para la acción
principal.

## Movimiento

Cada animación explica algo: qué cambió, de dónde a dónde o en qué orden. Si no explica nada, no va.

- **Entradas:** una por sección y distinta según el contenido (filas que llegan, líneas que se trazan,
  barras que crecen). No repitas el mismo fundido en todas.
- **Montos que cambian:** `<app-count>` los hace correr del valor anterior al nuevo.
- **Primera vez en pantalla:** la directiva `appSeen` agrega la clase `seen`. El movimiento se escribe
  en el CSS de cada componente.
- **Barras:** la clase `.grow` las hace crecer desde la izquierda.
- **Entre pantallas:** la transición está en `app.config.ts` y al final de `styles.css`.
- Curva `--q-ease-out` para lo que entra o responde, `--q-ease-in-out` para lo que se mueve de lugar.
- Botones y controles responden en menos de 200 ms. Animá `transform` y `opacity`; evitá animar tamaños.
- Nada se repite sin fin.
- Con `prefers-reduced-motion` todo queda en su estado final. `prefersReducedMotion()` está en `shared/motion.ts`.

## Textos

- Voseo en español: "Registrá", "Podés". Todo texto tiene versión en inglés.
- "Quadra" en minúsculas dentro de una oración. En mayúsculas solo el logo.
- Un botón dice qué va a pasar: "Registrar mi empresa", no "Continuar".
- Sin promesas que el producto no cumple.

## Qué evitar

- Grillas de tarjetas iguales con un ícono arriba.
- Etiquetas chicas en mayúsculas sobre los títulos y numeración decorativa (01, 02, 03).
- Texto con degradado, efecto vidrio y bordes de color al costado de una tarjeta.
- Cifras o testimonios inventados.

## Antes de publicar un cambio

- Probá en 390, 640, 1024 y 1440 px, en claro y en oscuro, en español y en inglés.
- Recorré la pantalla con la tecla Tab: el foco siempre tiene que verse.
- Contraste mínimo 4,5:1 en texto y 3:1 en texto grande.
