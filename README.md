# Super Fence · Armador de mangas y bretes 3D

Armador 3D con la marca BlueFence Alambrados para armar instalaciones de manejo de hacienda (corrales, embudo, manga, brete, cepo, aparte y embarcadero) y sacar el presupuesto al instante.

## Correr en local

Necesitás Node 18 o más nuevo.

```bash
npm install
npm run dev
```

Abrí http://localhost:5173

## Generar la versión para subir a un hosting

```bash
npm run build
```

Queda todo en la carpeta `dist/`. Se puede subir tal cual a Netlify, Vercel, GitHub Pages o al hosting de la web.

## Estructura

- `src/catalog.js`: piezas, ficha corta, precios FOB, volumen y peso. **Los precios se cambian acá.**
- `src/history.js`: en qué pedidos y cotizaciones aparece cada pieza (solo en modo interno).
- `src/pending.js`: piezas que aparecen en los pedidos pero todavía no están en el armador, con las dudas a resolver (sección "Piezas a revisar", solo en modo interno).
- `src/wizard.js`: pasos del asistente, opciones, recomendaciones y cómo se ubica cada pieza en 3D.
- `src/main.js`: modelos 3D de cada pieza, escena, arrastre de piezas y presupuesto.
- `src/style.css`: estilos.
- `index.html`: la página.
- `public/logo-dark.png` / `public/logo-light.png`: logo para fondo oscuro y para fondo claro. `public/icon.png`: ícono de la pestaña (el canguro).

## Vista cliente y modo admin

- **Landing** (`/`): portada, capítulos de foto (`public/hero.jpg`, `cap-hacienda.jpg`, `cap-arreo.jpg`, `cap-embarque.jpg`), el recorrido 3D que avanza al bajar (`src/tour.js`, textos en `TOUR` de `src/wizard.js`) y la vitrina de productos (`src/landing.js`). Estilos en `src/landing.css`.
- **Armador para clientes** (`/armar`): escena 3D de atardecer a pantalla completa (el cielo es `public/cielo-armador.jpg`) y un solo panel a la derecha con el paso, las opciones, el resumen y los botones. El panel: se arranca con el campo vacío y un asistente paso a paso (tu campo → corral → embudo → manga → brete → aparte → corrales → embarcadero → resumen) va armando la instalación en 3D, sin precios. Las opciones, recomendaciones y medidas están en `src/wizard.js`. En el resumen se puede pasar a "ajuste fino" para mover piezas a mano, y se toca **Pedir cotización**. Se abre un formulario (nombre, establecimiento, país, provincia, WhatsApp con código de país, email, cabezas, plazo y comentarios). Por ahora el pedido **no se envía**: se muestra "Pedido en proceso" y los datos quedan en la consola del navegador. El envío por mail está marcado con un `TODO` en `src/main.js`.
- **Modo admin** (`/admin`): precios FOB, presupuesto, copiar presupuesto, historial de pedidos, proveedores y "Piezas a revisar".

Al subirlo a un hosting, `/armar` y `/admin` tienen que devolver `index.html`. Ya está configurado para Netlify (`public/_redirects`) y Vercel (`vercel.json`).

## Notas

- Los precios son costo FOB Tianjin (últimas cotizaciones jul–nov 2026). El presupuesto es la suma de todas las piezas del armado.
- El armado se guarda en el navegador de cada usuario (localStorage). No hay servidor.
- Los modelos 3D son representativos, no planos de fabricación.

## Accesibilidad del armador

El armado paso a paso se puede usar completo con teclado. En el ajuste fino, elegir una pieza requiere mouse o dedo; una vez elegida, las flechas la mueven (Shift para pasos de 0,1 m), R la gira y Supr la borra.
