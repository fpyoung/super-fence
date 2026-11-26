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
- `src/main.js`: modelos 3D de cada pieza, escena, arrastre de piezas y presupuesto.
- `src/style.css`: estilos.
- `index.html`: la página.
- `public/bluefence-logo.png`: logo de la barra superior.

## Vista cliente y modo interno

Por defecto la página muestra la vista para el cliente: catálogo, maqueta 3D, ficha de cada pieza y presupuesto.

Agregando `#interno` al final de la dirección (por ejemplo `http://localhost:5173/#interno`) aparecen además el historial de pedidos de cada pieza, los proveedores y la sección "Piezas a revisar".

## Notas

- Los precios son costo FOB Tianjin (últimas cotizaciones jul–nov 2026). El presupuesto es la suma de todas las piezas del armado.
- El armado se guarda en el navegador de cada usuario (localStorage). No hay servidor.
- Los modelos 3D son representativos, no planos de fabricación.
