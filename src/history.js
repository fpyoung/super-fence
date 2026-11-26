// Historial de cada pieza en los pedidos, ofertas y cotizaciones de Super Fence.
// t: 'pedido' (contrato o proforma confirmada), 'lista' (pedido en armado, sin precios), 'cotizacion' (oferta o RFQ).
// q: cantidad; qn: texto si la cantidad no es de un pedido (ej. "24 por 40'HQ"). p: precio FOB Tianjin USD por unidad (null si no figura).
// Fuente: los archivos de pedidos y cotizaciones (xlsx/pdf) de 2025–2026.

const D = {
  p18:   { doc: 'Pedido 18', ref: 'Planilla #18 (archivo Order CTR 18.2)', f: '—', t: 'pedido', prov: 'Supper Host' },
  pf18:  { doc: 'Proforma 20251209-4', ref: 'Archivo Order CTR 18.2', f: '09/12/2025', t: 'pedido', prov: 'Supper Host' },
  p20:   { doc: 'Pedido 20', ref: 'Panel and gate', f: '07/05/2026', t: 'pedido', prov: 'Supper Host' },
  c21:   { doc: 'Complemento 21', ref: 'Contrato 1x40HQ (fecha en el documento: 14/05/2025)', f: '14/05/2025', t: 'pedido', prov: 'Anping Aobiao' },
  c21f:  { doc: 'Complemento 21 · 1st final', ref: 'Hoja "1st final", cantidades finales sin precio', f: '—', t: 'pedido', prov: 'Anping Aobiao' },
  p21:   { doc: 'Pedido 21', ref: 'Contrato FSL-26-0718 (loading list)', f: '18/07/2026', t: 'pedido', prov: 'Anping Aobiao' },
  p21b:  { doc: 'Pedido 21 · estado de carga', ref: 'Planilla 21-2-1, mismo contrato FSL-26-0718', f: '18/07/2026', t: 'pedido', prov: 'Anping Aobiao' },
  o22:   { doc: 'Oferta pedido 22', ref: 'Contrato FSL-26-0831', f: '31/08/2026', t: 'pedido', prov: 'Anping Aobiao' },
  l23:   { doc: 'Pedido 23 (en armado)', ref: 'Lista Bluefence Nº 23, sin precios', f: '—', t: 'lista', prov: '—' },
  qdraft:{ doc: 'Cotización aparte 3 vías', ref: 'Válida hasta 30/10/2026', f: '24/09/2026', t: 'cotizacion', prov: 'Anping Fansi' },
  qman:  { doc: 'Cotización manway gate panel', ref: 'Oferta 14/10/2026', f: '14/10/2026', t: 'cotizacion', prov: 'Anping Aobiao' },
  qramp: { doc: 'Cotización embarcadero JM108', ref: 'Válida hasta 30/11/2026', f: '04/11/2026', t: 'cotizacion', prov: 'Anping Aobiao' },
  rfq:   { doc: "RFQ 40'HQ FOB", ref: 'Pedido de cotización por contenedor completo', f: '05/11/2026', t: 'cotizacion', prov: 'Supper Host' },
  rfqb:  { doc: "RFQ 40'HQ · planilla mas-info", ref: 'Otra versión del mismo RFQ, con precios más altos', f: '05/11/2026', t: 'cotizacion', prov: 'Supper Host' },
  qfy:   { doc: 'Cotización force yard', ref: 'Válida hasta 20/11/2026', f: '20/11/2026', t: 'cotizacion', prov: 'Anping Aobiao' },
};

const h = (d, q, p, nota = '') => ({ ...D[d], q: typeof q === 'number' ? q : null, qn: typeof q === 'string' ? q : '', p, nota });

export const HIST = {
  crush: [
    h('p21', 3, 1204.48, 'Con cepo nuevo'),
    h('p21b', 1, 1204.48, 'Listo para cargar'),
    h('l23', 4, null),
    h('rfq', "24 por 40'HQ", 1246.21),
    h('rfqb', "24 por 40'HQ", 1518.94),
  ],
  head: [
    h('p18', 5, 422.39),
    h('p21b', 10, 424.24, 'Cepo nuevo, mismo sistema de traba. Listo 20/08'),
    h('o22', 10, 424.24),
    h('l23', 5, null),
    h('rfq', "64 por 40'HQ", 438.94),
    h('rfqb', "64 por 40'HQ", 666.21),
  ],
  draft: [h('qdraft', 1, 780.30, 'Desmontable')],
  fy: [
    h('qfy', 1, 3651.82, 'Opción 1'),
    h('qfy', 1, 4588.18, 'Opción 2'),
  ],
  racep: [
    h('c21', 20, 360.22, 'Figura como JM085, panel con chapa y pasarela'),
    h('c21f', 10, null),
    h('o22', 10, 389.69),
    h('l23', 6, null),
    h('rfq', "90 por 40'HQ", 394.63),
    h('rfqb', "90 por 40'HQ", 566.70),
  ],
  race: [
    h('c21', 20, 118.21, 'Panel con chapa sin pasarela, 1,85 m'),
    h('c21f', 10, null),
    h('o22', 10, 166.12),
    h('l23', 6, null),
    h('rfq', "144 por 40'HQ", 134.90),
    h('rfqb', "144 por 40'HQ", 222.99),
  ],
  vframe: [
    h('c21', 10, 54.29),
    h('c21f', 20, null),
    h('p21b', 20, 55.93, 'Listo 20/08'),
    h('o22', 20, 55.93),
    h('l23', 12, null),
    h('rfq', "250 por 40'HQ", 52.23),
    h('rfqb', "250 por 40'HQ", 73.63),
  ],
  slide: [
    h('p18', 10, 119.17, 'Pedida de 2 m de alto'),
    h('c21', 20, 113.30, 'Puerta deslizante 2 m'),
    h('c21f', 10, null),
    h('o22', 10, 119.06, 'Pedida más corta que la vez anterior'),
    h('l23', 16, null, '10 + 6 en dos renglones'),
    h('rfq', "114 por 40'HQ", 99.80),
    h('rfqb', "114 por 40'HQ", 179.31),
  ],
  ramp: [
    h('p18', 3, 633.92, 'Embarcadero desarmable 3,23 m'),
    h('p20', 3, 624.20),
    h('qramp', 3, 642.57),
  ],
  panel: [
    h('pf18', 112, 57.74),
    h('p18', 50, 63.15),
    h('c21', 60, 58.54),
    h('l23', 100, null),
    h('rfq', "150 por 40'HQ", 61.98),
    h('rfqb', "150 por 40'HQ", 110.81),
  ],
  blindp: [
    h('p18', 50, null, 'Panel ciego nuevo: 25 con chapa a la derecha y 25 a la izquierda, sin precio aún'),
    h('l23', 30, null),
    h('rfq', "150 por 40'HQ", 108.32),
    h('rfqb', "150 por 40'HQ", 178.66),
  ],
  horse: [
    h('p21', 34, 49.18, 'Figura como "Cattle panel" sin código; por el peso (38,5 kg) sería este'),
    h('p21b', 27, 49.18, 'Mismo renglón, en el estado de carga'),
    h('l23', 50, null),
    h('rfq', "204 por 40'HQ", 61.71),
    h('rfqb', "204 por 40'HQ", 94.52),
  ],
  manway: [
    h('qman', 20, 157.68),
    h('rfq', "120 por 40'HQ", 144.00, 'Sin código asignado todavía'),
    h('rfqb', "120 por 40'HQ", 210.14),
  ],
  gate3: [
    h('pf18', 22, 32.94),
    h('c21', 30, 33.42, 'Figura como JMM101'),
    h('o22', 30, 34.43),
    h('l23', 50, null),
  ],
  gate4: [
    h('pf18', 20, 64.22),
    h('p21', 10, 68.73),
    h('l23', 10, null),
  ],
};
