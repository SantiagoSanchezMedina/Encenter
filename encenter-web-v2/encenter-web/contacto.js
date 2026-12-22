// Copia el correo, por si el dispositivo no tiene una aplicación de correo configurada
const botonCopiar = document.querySelector('.copiar');

if (navigator.clipboard) {
  document.querySelector('.copiar-grupo').hidden = false;

  botonCopiar.addEventListener('click', async () => {
    const texto = botonCopiar.textContent;
    try {
      await navigator.clipboard.writeText(botonCopiar.dataset.copiar);
      botonCopiar.textContent = 'dirección copiada';
    } catch {
      botonCopiar.textContent = 'no se pudo copiar';
    }
    setTimeout(() => { botonCopiar.textContent = texto; }, 2500);
  });
  botonCopiar.setAttribute('aria-live', 'polite');
}
