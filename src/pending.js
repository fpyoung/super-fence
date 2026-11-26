// Piezas que aparecen en los pedidos y cotizaciones pero todavía NO están en el armador 3D.
// Sale de cruzar todos los archivos de la carpeta de pedidos (18, 20, 21, 22, 23, RFQ y cotizaciones sueltas) contra catalog.js.
// d: dónde aparece y a qué precio FOB. q: la duda a resolver (vacío si solo falta dibujarla).

export const PEND = [
  {
    g: 'Falta dibujar (sabemos qué es)',
    items: [
      { code: 'JM123', name: 'Marco de unión manga–puerta (V + recto)', d: 'Complemento 21: 10 a US$ 97,75 · Oferta 22: 20 a US$ 79,50 · Pedido 23: 6 · RFQ: US$ 85,01' },
      { code: 'JM120', name: 'Marco recto de inicio de manga', d: 'Complemento 21: 10 a US$ 100,98 · Pedido 20: 10 a US$ 105,50' },
      { code: 'JM121', name: 'Marco recto intermedio de manga', d: 'Complemento 21: 10 a US$ 61,61 · Pedido 18: 20 sin precio' },
      { code: 'JM122', name: 'Marco en V de inicio (con enganche para brete o cepo)', d: 'Complemento 21: 10 a US$ 54,29' },
      { code: 'JM080', name: 'Puerta de corral con marco 3 m × 2,5 m alto', d: 'Pedido 18: 5 a US$ 140,83 · Pedido 20: 10 a US$ 140,83' },
      { code: 'JM060', name: 'Puerta de corral con marco 2 m × 2,5 m alto', d: 'Pedido 18: 5 a US$ 104,21 · Complemento 21: 4 a US$ 135,67', q: 'En el pedido 18 dice 2 m de ancho y en el complemento 21 dice 3 m. ¿Cuál es la medida?' },
      { code: 'JM110', name: 'Portera liviana 1,5 m', d: 'Complemento 21: 20 a US$ 26,21 · Pedido 21: 10 a US$ 29,39' },
      { code: 'JM081', name: 'Portera liviana 2 m', d: 'Pedido 20: 30 a US$ 30,45' },
      { code: 'JM107', name: 'Portera liviana 2,5 m', d: 'Pedido 18: 15 a US$ 34,23' },
      { code: 'JM102', name: 'Portera liviana 3,5 m', d: 'Proforma 18: 20 a US$ 42,57 · Pedido 18: 10 a US$ 48,53 · Pedido 20: 30 a US$ 45,46' },
      { code: 'JM103', name: 'Portera liviana 4 m', d: 'Proforma 18: 20 a US$ 43,61 · Pedido 20: 10 a US$ 47,79' },
      { code: 'JM104', name: 'Portera reforzada 3 m', d: 'Proforma 18: 20 a US$ 47,29 · Pedido 18: 30 a US$ 51,97 · Complemento 21: 30 a US$ 46,61 (figura JMM104)' },
      { code: 'JM105', name: 'Portera reforzada 3,5 m', d: 'Pedido 18: 10 a US$ 79,23 · Pedido 21: 20 a US$ 71,60' },
      { code: 'sin código', name: 'Portera reforzada 2,5 m', d: 'Pedido 20: 10 a US$ 34,86 (figura "S/C NEW")', q: 'Falta asignarle código.' },
      { code: 'JM097', name: 'Brete tipo H reforzado, sin balanza', d: "RFQ 40'HQ: 3 por contenedor a US$ 3.787,88" },
      { code: 'sin código', name: 'Brete con balanza (nuevo), 3,5 × 1,4 × 2,4 m', d: 'Pedido 18: 1 a US$ 3.202,90', q: 'Falta asignarle código. ¿Es el mismo que el JM097 con balanza?' },
      { code: 'JM065 / JM053', name: 'Comedero redondo para rollos (2,4 m y 1,8 m)', d: 'Complemento 21: 12 a US$ 99,42 · Pedido 20: 10 a US$ 81,40 · Pedido 21: 29 a US$ 102,63 y 10 a US$ 81,40 · Oferta 22: 21 a US$ 102,63', q: '¿Lo sumamos al armador o queda afuera por no ser de manejo?' },
    ],
  },
  {
    g: 'Ovinos (no hay sección de ovinos en el armador)',
    items: [
      { code: 'JM111', name: 'Panel ovino 6 caños 2,9 m', d: 'Pedido 23: 30 (sin precio)' },
      { code: 'JM114', name: 'Puerta de corral ovino 2,1 m', d: 'Pedido 23: 5 (sin precio)' },
      { code: 'sin código', name: 'Aparte ovino de 3 vías (cabezal con arco, 2 puertas de 1 m y 1 de 0,5 m)', d: 'Cotización Anping Aobiao 29/07/2026: 10 a US$ 150,76' },
      { code: 'sin código', name: 'Puerta corrediza ovina 1,35 × 1,1 m', d: 'Cotización Anping Aobiao 29/07/2026: 10 a US$ 86,29' },
    ],
  },
  {
    g: 'No sé qué es o hay datos que no cierran',
    items: [
      { code: 'JM078', name: 'Estribo para tubo abierto ("Base/leg for platform")', d: 'Pedido 18: 30 a US$ 29,78 · Complemento 21: 15 a US$ 28,08 · Pedido 23: 30', q: '¿Es la pata o soporte de la pasarela de la manga? ¿Va dibujado aparte o viene con el panel?' },
      { code: 'JM108 (2º renglón)', name: 'Pieza 2,5 × 2,5 m, altura media 30 cm, caño 60×60×3', d: 'Pedido 20: 3 a US$ 610,62', q: 'Tiene el mismo código que el embarcadero pero otras medidas. ¿Qué es?' },
      { code: 'JM077', name: 'Código usado para dos piezas distintas', d: 'Complemento 21: panel ciego de manga sin pasarela 1,85 m a US$ 118,21 · RFQ y Pedido 23: panel ciego de corral 1,6 × 3 m', q: 'En el armador quedó como panel ciego de corral. ¿El de manga es JM095?' },
      { code: 'JM085 / JM095-P', name: 'Panel ciego de manga con pasarela', d: 'Complemento 21 lo llama JM085, la oferta 22 y el RFQ JM095-P', q: '¿Son la misma pieza? En el armador se usa JM095-P.' },
      { code: 'JM0??', name: 'Paneles ciegos nuevos con chapa a la derecha / a la izquierda', d: 'Pedido 18: 25 + 25, sin precio', q: '¿Terminaron siendo el JM077? ¿Hay que dibujar de qué lado va la chapa?' },
      { code: 'sin código', name: 'Panel verde ("Cattle panel") del pedido 21', d: 'Pedido 21: 34 a US$ 49,18', q: 'Lo asumí como JM125 por el peso (38,5 kg). ¿Es correcto?' },
      { code: 'MANWAY', name: 'Panel alto con paso hombre', d: "Cotización 14/10/2026 y RFQ 40'HQ", q: 'Está en el armador pero falta asignarle código.' },
    ],
  },
  {
    g: 'Fuera del armador (alambrado eléctrico, no se dibuja)',
    items: [
      { code: 'JM001 / JM003', name: 'Piques Y 1,80 m (1,58 y 3 kg/m)', d: 'Pedidos 20, 21 y 22' },
      { code: 'JM009 / JM024', name: 'Aisladores para pique y aislador W', d: 'Pedido 23' },
      { code: 'JM037', name: 'Hincadora manual', d: 'Pedido 23' },
      { code: 'JM068 – JM071', name: 'Polywire y polytape', d: 'Proforma 18' },
      { code: 'JM074', name: 'Carretel ABS 3:1', d: 'Proforma 18' },
    ],
  },
];
