import { initRouter } from './router.js';
import { clearElement } from './utils/dom.js';
import { Navbar, initLanguage } from './components/Navbar.js';
import { checkForMagicLinkToken } from './utils/VerificationHandler.js';

initLanguage();

/**
 * Entry point: waits for DOM, then initializes app.
 */
document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (!app) {
    console.error('❌ #app element not found');
    return;
  }
  clearElement(app);
  
  const navbar = Navbar();
  app.appendChild(navbar);
  
  // Añade espacio para el contenido (porque el navbar es fixed)
  const content = document.createElement('div');
  content.className = 'pt-16 p-4'; // pt-16 para que no quede bajo el navbar
  content.id = 'content';
  app.appendChild(content);
  initRouter(app);
  checkForMagicLinkToken();
  // Aquí cargarías tu contenido de SPA
  // navigateTo(window.location.pathname || '/');
});
