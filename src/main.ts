import { JuegoController } from './controlador/JuegoController';

/** Punto de entrada: arranca el controlador principal (Singleton). */
function arrancar(): void {
  const lienzo = document.getElementById('lienzo') as HTMLCanvasElement | null;
  const ui = document.getElementById('ui');
  if (!lienzo || !ui) return;
  try {
    JuegoController.obtenerInstancia().iniciar(lienzo, ui);
  } catch (error) {
    const aviso = document.createElement('div');
    aviso.className = 'aviso-error';
    aviso.textContent = 'No se pudo iniciar el juego: ' + (error instanceof Error ? error.message : String(error));
    ui.appendChild(aviso);
    console.error(error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', arrancar);
} else {
  arrancar();
}
