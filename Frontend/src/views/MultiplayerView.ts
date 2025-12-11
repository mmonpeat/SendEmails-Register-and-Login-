import { createElement } from '../utils/dom.js';
import { Navbar } from '../components/Navbar.js';

export function MultiplayerView(): HTMLElement {
  return viewTemplate(
    'Multijugador',
    'Partidas en línea con jugadores de todo el mundo. Modo rápido o personalizado.'
  );
}

function viewTemplate(title: string, subtitle: string): HTMLElement {
  return createElement(
    'div',
    { className: 'w-full max-w-3xl space-y-6' },
    null,
    Navbar(),
    createElement('h2', { className: 'text-3xl font-bold text-center' }, title),
    createElement('p', { className: 'text-gray-400 text-center' }, subtitle),
    gamePlaceholder()
  );
}

function gamePlaceholder(): HTMLElement {
  return createElement(
    'div',
    {
      className:
        'w-full h-96 bg-gray-800 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-700',
    },
    '🌐 Sala multijugador (conexión WebSocket pendiente)'
  );
}