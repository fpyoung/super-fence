// Entrada: "/" muestra la landing ("/producto/<slug>" la ficha de un producto, con la misma barra); "/armar" el armador para clientes; "/admin" el armador interno.
// El armador (y three.js) se carga solo cuando hace falta, así la landing abre rápido.
import './style.css';
import './landing.css';
import './armar.css';
const path=location.pathname.replace(/\/+$/,'')||'/';
if(path==='/'||path==='/index.html'||path.startsWith('/producto/')){document.body.classList.add('is-landing');import('./landing.js')}
else import('./main.js');
