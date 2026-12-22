// Avisa al CSS que hay JavaScript: solo entonces se oculta el menú en el celular
document.documentElement.classList.add('js');

const boton = document.querySelector('.menu-boton');
const menu = document.querySelector('#menu');
const enlaces = [...menu.querySelectorAll('a')];

function mostrarMenu(abrir) {
  menu.classList.toggle('abierto', abrir);
  boton.setAttribute('aria-expanded', String(abrir));
  boton.querySelector('span').textContent = abrir ? 'Cerrar' : 'Menú';
}

boton.addEventListener('click', () => mostrarMenu(!menu.classList.contains('abierto')));

// Al elegir una sección, el menú se cierra
menu.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) mostrarMenu(false);
});

// La tecla Escape también lo cierra
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && menu.classList.contains('abierto')) {
    mostrarMenu(false);
    boton.focus();
  }
});

// Marca en el menú la sección que se está viendo
const observador = new IntersectionObserver((entradas) => {
  for (const entrada of entradas) {
    const enlace = enlaces.find((a) => a.hash === '#' + entrada.target.id);
    if (entrada.isIntersecting) enlace.setAttribute('aria-current', 'true');
    else enlace.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -54% 0px' });

enlaces.forEach((a) => observador.observe(document.querySelector(a.hash)));
