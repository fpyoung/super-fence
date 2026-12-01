// Entrada: "/" muestra la landing; "/armar" el armador para clientes; "/admin" el armador interno.
// El armador (y three.js) se carga solo cuando hace falta, así la landing abre rápido.
import './style.css';
import './landing.css';
const path=location.pathname.replace(/\/+$/,'')||'/';
if(path==='/'||path==='/index.html'){document.body.classList.add('is-landing');import('./landing.js')}
else import('./main.js');
