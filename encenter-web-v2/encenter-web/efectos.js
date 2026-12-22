// Si la persona pidió menos movimiento en su dispositivo, se respeta
const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- 1. Las piezas aparecen al bajar ---------- */
const piezas = document.querySelectorAll(
  '.seccion h2, .titulo-con-texto p, .curso, .turno, .pasos li, .galeria, .opinion, .preguntas details, .vias li, .contacto-horario'
);

const alAparecer = new IntersectionObserver((entradas) => {
  // Las que entran juntas aparecen una tras otra, con 70 ms de diferencia
  entradas.filter((e) => e.isIntersecting).forEach((e, orden) => {
    const pieza = e.target;
    alAparecer.unobserve(pieza);
    pieza.style.transitionDelay = Math.min(orden, 5) * 70 + 'ms';
    pieza.classList.add('ya');
    // Al terminar se quitan las clases, para no estorbar a otros estilos
    setTimeout(() => {
      pieza.classList.remove('aparece', 'ya');
      pieza.style.transitionDelay = '';
    }, 1100);
  });
}, { rootMargin: '0px 0px -8% 0px' });

piezas.forEach((pieza) => {
  // Lo que ya se ve al abrir la página no se esconde
  if (pieza.getBoundingClientRect().top < innerHeight) return;
  pieza.classList.add('aparece');
  alAparecer.observe(pieza);
});

// Si alguien llega con el teclado a algo que aún no aparece, se muestra de inmediato
document.addEventListener('focusin', (e) => {
  e.target.closest('.aparece')?.classList.add('ya');
});

/* ---------- 2. Línea de avance y rombos que se abren ---------- */
const linea = document.querySelector('.progreso');
const portada = document.querySelector('.portada');
const rombos = document.querySelectorAll('.rombo');
let pendiente = false;

function alDesplazar() {
  pendiente = false;
  const total = document.documentElement.scrollHeight - innerHeight;
  linea.style.transform = `scaleX(${total > 0 ? Math.min(scrollY / total, 1) : 0})`;

  if (menosMovimiento.matches) return;
  const avance = Math.min(Math.max(scrollY / portada.offsetHeight, 0), 1);
  if (avance === 1) return;   // la portada ya no se ve
  rombos.forEach((r) => {
    const { x, y } = r.dataset;
    r.setAttribute('transform', `translate(${x * avance * 70} ${y * avance * 70})`);
  });
}

function pedirCuadro() {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(alDesplazar);
}
addEventListener('scroll', pedirCuadro, { passive: true });
addEventListener('resize', pedirCuadro);
alDesplazar();

/* ---------- 3. Galería: las fotos cambian poco a poco ---------- */
const SEGUNDOS = 5;   // tiempo que se queda cada foto

document.querySelectorAll('.galeria').forEach((galeria) => {
  const fotos = [...galeria.querySelectorAll('.galeria-foto')];
  const cuenta = galeria.querySelector('.galeria-cuenta');
  const botonPausa = galeria.querySelector('.galeria-pausa');
  const marco = galeria.querySelector('.galeria-fotos');
  let actual = 0;
  let enPausa = menosMovimiento.matches;
  let aLaVista = false;
  let encima = false;
  let reloj;

  function mostrar(n) {
    actual = (n + fotos.length) % fotos.length;
    fotos.forEach((foto, i) => foto.classList.toggle('visible', i === actual));
    // La siguiente se descarga antes, para que el cambio no se vea vacío
    fotos[(actual + 1) % fotos.length].querySelector('img').loading = 'eager';
    cuenta.textContent = `${actual + 1} de ${fotos.length}`;
    programar();
  }

  function programar() {
    clearTimeout(reloj);
    if (enPausa || !aLaVista || encima || document.hidden) return;
    reloj = setTimeout(() => mostrar(actual + 1), SEGUNDOS * 1000);
  }

  function pausar(valor) {
    enPausa = valor;
    botonPausa.textContent = enPausa ? 'Reproducir' : 'Pausar';
    // Solo se anuncian los cambios cuando los hace la persona
    cuenta.setAttribute('aria-live', enPausa ? 'polite' : 'off');
    programar();
  }

  galeria.querySelector('.galeria-anterior').addEventListener('click', () => { pausar(true); mostrar(actual - 1); });
  galeria.querySelector('.galeria-siguiente').addEventListener('click', () => { pausar(true); mostrar(actual + 1); });
  botonPausa.addEventListener('click', () => pausar(!enPausa));

  // Con el mouse encima se detiene, para ver la foto con calma
  marco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { encima = true; programar(); } });
  marco.addEventListener('pointerleave', () => { encima = false; programar(); });

  // En celular y tableta se cambia deslizando el dedo
  let inicio = null;
  marco.addEventListener('touchstart', (e) => { inicio = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  marco.addEventListener('touchend', (e) => {
    if (!inicio) return;
    const dx = e.changedTouches[0].clientX - inicio.clientX;
    const dy = e.changedTouches[0].clientY - inicio.clientY;
    inicio = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { pausar(true); mostrar(actual + (dx < 0 ? 1 : -1)); }
  });

  // Solo avanza cuando la galería está en pantalla
  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; programar(); }, { threshold: 0.3 }).observe(galeria);
  document.addEventListener('visibilitychange', programar);
  menosMovimiento.addEventListener('change', (e) => { if (e.matches) pausar(true); });

  pausar(enPausa);
});
